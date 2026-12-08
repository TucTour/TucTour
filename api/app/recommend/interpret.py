"""Word rules that read what a traveller wrote in Portuguese. Pure: no I/O, no model.

Only what was said comes out. `tests/data/conversation_golden.json` was written by the web
code this replaced; re.ASCII keeps `\\b` and `\\d` meaning what they meant there.
"""

import re
import unicodedata
from typing import Any

from app.recommend.destinations import MONTHS, js_round


def strip(text: str) -> str:
    decomposed = unicodedata.normalize("NFD", text.lower())
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def has(pattern: str, text: str) -> bool:
    return re.search(pattern, text, re.ASCII) is not None


OUTDOORS = ["waterfall", "beach", "trail", "park", "square", "viewpoint", "nature_reserve"]
PLACE_WORDS: list[tuple[str, list[str]]] = [
    (r"cachoeira", ["waterfall"]),
    (r"\bpraias?\b", ["beach"]),
    (r"trilha", ["trail"]),
    (r"\bparques?\b", ["park"]),
    (r"\bpracas?\b", ["square"]),
    (r"mirante", ["viewpoint"]),
    (r"\bmuseus?\b", ["museum"]),
    (r"histori|monumento|patrimonio", ["heritage", "museum"]),
    (r"restaurante|\bcomer\b|almocar|jantar", ["restaurant"]),
    (r"reserva (natural|ecologica)", ["nature_reserve"]),
    (r"ar livre", OUTDOORS),
]

VIBE_WORDS = [
    (r"descans|relax|sosseg|desligar", "descanso"),
    (r"praia|\bmar\b", "praia"),
    (r"frio|serra|inverno|lareira", "serra"),
    (r"natureza|cachoeira|trilha", "natureza"),
    (r"aventura(?!\?)|radical|mergulh", "aventura"),
    (r"cultur|histori|museu", "cultura"),
    (r"comer|gastronom|vinho|comida", "gastronomia"),
]


def _filters(text: str) -> dict[str, Any]:
    found: dict[str, Any] = {}
    categories = [c for pattern, kinds in PLACE_WORDS if has(pattern, text) for c in kinds]
    if categories:
        found["categories"] = list(dict.fromkeys(categories))

    if has(r"\bhoje\b", text):
        found["when"] = "today"
    elif has(r"fim de semana|\bfds\b|\bsabado\b|\bdomingo\b", text):
        found["when"] = "weekend"

    km = re.search(r"(\d+)\s*(?:km\b|quilometros?)", text, re.ASCII)
    if km and 1 <= int(km[1]) <= 300:
        found["radius_km"] = int(km[1])
    hours = re.search(r"(\d+)\s*horas?\b", text, re.ASCII)
    if hours and 1 <= int(hours[1]) <= 12:
        found["hours"] = int(hours[1])

    if has(r"gratis|gratuit|de graca", text):
        found["price"] = "free"
    elif has(r"barat|econom|em conta|gast\w* pouco", text):
        found["price"] = "cheap"

    if has(r"crianc|\bfilh[oa]s?\b|\bbebe\b", text):
        found["children"] = True
    # "preço acessível" is about money, not about access.
    access = r"cadeirante|cadeira de rodas|acessibilidade|(?<!preco )acessive|mobilidade reduzida"
    if has(access, text):
        found["accessible"] = True
    return found


def _budget(text: str) -> int | None:
    # "2027" is the year of the trip, not what the traveller wants to spend.
    money = (
        re.search(r"(\d+(?:[.,]\d+)?)\s*mil\b", text, re.ASCII)
        or re.search(r"r\$\s*(\d[\d.]*)", text, re.ASCII)
        or re.search(r"\b(?!20[2-3]\d\b)(\d{1,2}\.\d{3}|\d{4,5})\b", text, re.ASCII)
    )
    if not money:
        return None
    if "mil" in money[0]:
        return js_round(float(money[1].replace(",", ".")) * 1000)
    return int(money[1].replace(".", ""))


def interpret(sentence: str) -> tuple[dict[str, Any], dict[str, Any]]:
    """(preferences of the trip, filters of an outing), both holding only what was said."""
    text = strip(sentence)
    patch: dict[str, Any] = {}
    vibes: list[str] = []

    if has(r"proxim|perto|pertinho", text):
        patch["nearby"] = True
    if has(r"pouco|barat|econom|em conta", text):
        patch["budget"] = 1800
    budget = _budget(text)
    if budget is not None:
        patch["budget"] = budget
    if has(r"romant|namor|lua de mel|casal|a dois", text):
        patch["profile"] = "casal"
        vibes.append("romance")
    if has(r"famil|crianc|filh", text):
        patch["profile"] = "familia"
    if has(r"amig|galera|turma", text):
        patch["profile"] = "amigos"
    if has(r"sozinh|so eu", text):
        patch["profile"] = "solo"
    vibes += [vibe for pattern, vibe in VIBE_WORDS if has(pattern, text)]
    if has(r"diferente|desconhec|fora do obvio|novo|nunca", text):
        patch["novelty"] = True
    month = next((i for i, name in enumerate(MONTHS) if strip(name) in text), None)
    if month is not None:
        patch["month"] = month
    days = re.search(r"(\d+)\s*(?:dias|noites)", text, re.ASCII)
    if days:
        patch["days"] = min(14, max(2, int(days[1])))
    elif has(r"alguns dias", text):
        patch["days"] = 5
    if vibes:
        patch["vibes"] = list(dict.fromkeys(vibes))
    return patch, _filters(text)
