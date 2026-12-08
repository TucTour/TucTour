"""What to bring, from the destination's own climate and style. Pure: no I/O.

It never feeds the score or the order. `tests/data/products_golden.json` was written by the
web code this replaced.
"""

import re
import unicodedata
from urllib.parse import quote

from app.schemas.destination import DestinationOut
from app.schemas.product import ProductOut, ProductsOut

MAX_PRODUCTS = 6


def mercado_livre_url(term: str, tool: str, word: str) -> str:
    """Search page of the product. Affiliate parameters only when both ids are configured."""
    plain = "".join(
        c for c in unicodedata.normalize("NFD", term.lower()) if not unicodedata.combining(c)
    )
    slug = re.sub(r"[^a-z0-9]+", "-", plain.strip())
    url = f"https://lista.mercadolivre.com.br/{slug}"
    if not (tool and word):
        return url
    return f"{url}?matt_tool={quote(tool, safe='')}&matt_word={quote(word, safe='')}"


def suggestions(d: DestinationOut, month: int) -> list[tuple[str, str]]:
    temp, rain = d.temps[month], d.rain[month]
    found: list[tuple[str, str]] = []
    if temp >= 26:
        found += [
            ("protetor solar fps 50", f"calor de {temp}° em média"),
            ("chapéu de aba larga", "sol forte"),
        ]
    if temp <= 16:
        found += [("casaco térmico", f"{temp}° em média"), ("touca e luvas", "manhãs frias")]
    if rain >= 150:
        found.append(("capa de chuva", f"{rain} mm de chuva no mês"))
    if d.vibes.get("praia", 0) >= 2:
        found.append(("canga de praia", "dia de praia"))
    if d.vibes.get("natureza", 0) >= 2 or d.vibes.get("aventura", 0) >= 2:
        found += [
            ("repelente de insetos", "natureza e trilhas"),
            ("tênis de trilha", "caminhos de terra e pedra"),
        ]
    found.append(("carregador portátil", "fotos e mapas gastam bateria"))
    return found[:MAX_PRODUCTS]


def products(d: DestinationOut, month: int, *, tool: str, word: str) -> ProductsOut:
    return ProductsOut(
        affiliate=bool(tool and word),
        products=[
            ProductOut(term=term, why=why, url=mercado_livre_url(term, tool, word))
            for term, why in suggestions(d, month)
        ],
    )
