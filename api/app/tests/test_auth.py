import secrets
import time
import uuid
from typing import Any

import jwt
import psycopg
import pytest
from cryptography.hazmat.primitives.asymmetric import ec
from fastapi.testclient import TestClient

from app.core import auth
from app.core.config import settings
from app.main import app
from app.routes import guides

SECRET = secrets.token_hex(32)  # throwaway, new on every run
OWNER, STRANGER, GUIDE = uuid.uuid4(), uuid.uuid4(), uuid.uuid4()
PATH = f"/v1/guias/{GUIDE}"


def token(user: uuid.UUID = OWNER, role: str | None = "guia", **overrides: Any) -> str:
    claims = {
        "sub": str(user),
        "aud": "authenticated",
        "exp": int(time.time()) + 300,
        "app_metadata": {"role": role} if role else {},
        "user_metadata": {"role": "admin"},  # editable by the user: must be ignored
        **overrides,
    }
    return jwt.encode(claims, SECRET, algorithm="HS256")


def bearer(value: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {value}"}


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(settings, "supabase_jwt_secret", SECRET)
    monkeypatch.setattr(settings, "supabase_url", "")
    return TestClient(app)


@pytest.mark.unit
@pytest.mark.parametrize(
    "headers",
    [
        {},
        bearer("garbage"),
        bearer(token(exp=int(time.time()) - 1)),
        bearer(token(aud="anon")),
        bearer(token(sub="not-a-uuid")),
        bearer(jwt.encode({"sub": str(OWNER)}, secrets.token_hex(32), "HS256")),
        bearer(jwt.encode({"sub": str(OWNER), "aud": "authenticated"}, "", algorithm="none")),
    ],
)
def test_without_a_valid_token_is_401(client: TestClient, headers: dict[str, str]) -> None:
    assert client.get(PATH, headers=headers).status_code == 401


@pytest.mark.unit
def test_signed_in_without_role_is_403(client: TestClient) -> None:
    assert client.get(PATH, headers=bearer(token(role=None))).status_code == 403


@pytest.mark.unit
def test_asymmetric_token_is_checked_against_the_project_keys(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "supabase_url", "https://x.supabase.co")
    private = ec.generate_private_key(ec.SECP256R1())

    class Keys:
        def get_signing_key_from_jwt(self, value: str) -> object:
            return private.public_key()

    monkeypatch.setattr(auth, "_jwks", lambda url: Keys())
    claims = {
        "sub": str(OWNER),
        "aud": "authenticated",
        "iss": "https://x.supabase.co/auth/v1",
        "exp": int(time.time()) + 300,
        "app_metadata": {"role": "guia"},
    }
    assert auth.decode(jwt.encode(claims, private, algorithm="ES256")).role == "guia"
    with pytest.raises(jwt.InvalidIssuerError):
        auth.decode(jwt.encode({**claims, "iss": "evil"}, private, algorithm="ES256"))


@pytest.mark.unit
def test_jwks_or_database_down_is_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def no_database(guide_id: uuid.UUID, user: auth.User) -> None:
        raise psycopg.OperationalError("down")

    monkeypatch.setattr(guides, "load_guide", no_database)
    assert client.get(PATH, headers=bearer(token())).status_code == 503

    def no_jwks(value: str) -> auth.User:
        raise jwt.PyJWKClientConnectionError("down")

    monkeypatch.setattr(auth, "decode", no_jwks)
    assert client.get(PATH, headers=bearer(token())).status_code == 503


@pytest.mark.integration
def test_guide_reads_only_their_own_profile(
    client: TestClient, db_url: str, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(settings, "database_url", db_url)
    with psycopg.connect(db_url) as conn:
        conn.execute(
            "INSERT INTO guias (id, user_id, handle, nome, whatsapp, publicado) "
            "VALUES (%s, %s, 'auth-owner', 'Dona', '5583999999999', true)",
            (GUIDE, OWNER),
        )
    own = client.get(PATH, headers=bearer(token()))
    assert (own.status_code, own.json()["whatsapp"]) == (200, "5583999999999")
    # Published or not, another guide never gets the private profile.
    assert client.get(PATH, headers=bearer(token(STRANGER))).status_code == 403
    assert client.get(PATH, headers=bearer(token(STRANGER, "admin"))).status_code == 200
    with psycopg.connect(db_url) as conn:  # the database is shared with the other tests
        conn.execute("DELETE FROM guias WHERE id = %s", (GUIDE,))
