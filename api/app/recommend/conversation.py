"""Tuc's scripted conversation. Pure: no I/O; nothing the traveller types is kept.

A port of the web's former `lib/immersive/conversation.ts`;
`tests/data/conversation_golden.json` was written by that code and the replies must match.
"""

import re
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field

from app.recommend.destinations import (
    MONTHS,
    PROFILES,
    brl,
    distance_km,
    group_cost,
    group_weight,
    is_home,
    js_round,
    profile_of,
    thousands,
)
from app.recommend.interpret import has, interpret, strip
from app.schemas.conversation import (
    Block,
    Chip,
    Choices,
    Compare,
    Context,
    Interest,
    Item,
    Message,
    Months,
    Mood,
    Open,
    Photos,
    ReplyOut,
    Reveal,
    World,
)
from app.schemas.destination import DestinationOut, OriginOut
from app.schemas.ranking import PrefsIn

INTERESTS: list[tuple[str, Interest]] = [
    (r"cristalin|flutua|mergulh|peixe|nascente|agua", "agua"),
    (r"cachoeira|queda|catarata", "cachoeira"),
    (r"trilha|caminhad|aventura", "trilha"),
    (r"praia|\bmar\b|surf", "praia"),
    (r"frio|serra|inverno|lareira|aconcheg|neve", "frio"),
    (r"comer|comida|gastronom|restaurante|vinho|fondue", "comida"),
    (r"histori|cultura|museu", "cultura"),
    (r"bicho|animais|\baves?\b|arara|tucano", "bichos"),
]
WANTS: dict[Interest, str] = {
    "agua": "águas cristalinas",
    "cachoeira": "cachoeiras",
    "trilha": "trilhas",
    "praia": "praia",
    "frio": "friozinho",
    "comida": "boa mesa",
    "cultura": "história e cultura",
    "bichos": "bichos de perto",
}
# The place that delivers an interest like no other.
SIGNATURE: dict[Interest, str] = {
    "agua": "bonito",
    "cachoeira": "foz",
    "trilha": "veadeiros",
    "praia": "florianopolis",
    "frio": "gramado",
    "bichos": "foz",
}
# "Bonito" is also an everyday adjective: it only names the town after these words,
# alone or in a comparison.
BONITO = r"^\W*bonito\W*$|\b(em|pra|para|a|ate|ver|conhecer|sobre) bonito\b|compar.*\bbonito\b"
START = [
    "Quero um passeio na natureza",
    "Praia e mar",
    "Frio e aconchego",
    "Viajar gastando pouco",
    "Me surpreenda",
]


@dataclass
class Answer:
    messages: list[Message]
    chips: list[Chip]
    mood: Mood
    current: str | None = None
    seen: list[str] | None = None


@dataclass
class Heard:
    interests: list[Interest] = field(default_factory=list)
    changed: bool = False
    only_days: bool = False


def tuc(text: str, block: Block | None = None) -> Message:
    return Message(text=text, block=block)


def wanted(interests: Sequence[Interest]) -> str:
    return " e ".join(WANTS[i] for i in interests)


class Talk:
    """One turn over the catalogue; `context` is what the traveller said so far."""

    def __init__(
        self,
        context: Context,
        destinations: Mapping[str, DestinationOut],
        origins: Mapping[str, OriginOut],
        worlds: Sequence[World],
    ) -> None:
        self.destinations = destinations
        self.origin = origins[context.prefs.origin]
        self.worlds = {w.id: w for w in worlds if w.id in destinations}
        current = context.current if context.current in self.worlds else None
        seen = [i for i in context.seen if i in self.worlds]
        self.context = context.model_copy(update={"current": current, "seen": seen})

    @property
    def prefs(self) -> PrefsIn:
        return self.context.prefs

    def name(self, destination_id: str) -> str:
        return self.destinations[destination_id].name

    def cost(self, destination_id: str, days: int | None = None) -> int:
        p = self.prefs if days is None else self.prefs.model_copy(update={"days": days})
        return group_cost(self.destinations[destination_id], self.origin, p)

    @property
    def per(self) -> str:
        """What a cost is for: one person, or the whole group when the traveller gave one."""
        return "por pessoa" if self.prefs.group is None else "no total"

    def scene_title(self, destination_id: str, interest: Interest) -> str | None:
        scenes = self.worlds[destination_id].scenes
        return next((s.title for s in scenes if interest in s.interests), None)

    def suggest(self, interests: Sequence[Interest], exclude: Sequence[str] = ()) -> list[str]:
        """Interests first; budget, season and profile break ties."""
        p = self.prefs

        def value(i: str) -> float:
            d = self.destinations[i]
            strength = sum(
                sum(1 for s in self.worlds[i].scenes if interest in s.interests)
                + (10 if SIGNATURE.get(interest) == i else 0)
                for interest in interests
            )
            return (
                strength * 10
                + (6 if self.cost(i) <= p.budget else 0)
                + (4 if p.month in d.best_months else 0)
                + d.fit[profile_of(p)]
                - (distance_km(d, self.origin) / 100 if p.nearby else 0)
            )

        found = (
            i
            for i in self.worlds
            if i not in exclude and not is_home(self.destinations[i], self.origin)
        )
        return sorted(found, key=value, reverse=True)

    def reasons(self, destination_id: str) -> list[str]:
        """Grounds for a recommendation, only from data we have."""
        d, p = self.destinations[destination_id], self.prefs
        found: list[str] = []
        for interest in self.context.interests:
            title = self.scene_title(destination_id, interest)
            if title:
                found.append(f"Para {WANTS[interest]}: {title.lower()}.")
                break
        month, temp = MONTHS[p.month], d.temps[p.month]
        found.append(
            f"Em {month} está numa das melhores épocas, com média de {temp} °C."
            if p.month in d.best_months
            else f"Em {month} não é a melhor época: média de {temp} °C e "
            f"{d.rain[p.month]} mm de chuva."
        )
        total = self.cost(destination_id)
        found.append(
            f"Estimo {brl(total)} {self.per} em {p.days} dias, dentro dos seus {brl(p.budget)}."
            if total <= p.budget
            else f"Estimo {brl(total)} {self.per} em {p.days} dias: "
            f"{brl(total - p.budget)} acima do que você quer gastar."
        )
        return found

    def enter(self, destination_id: str, scene: str | None = None, label: str = "") -> Chip:
        return Chip(
            label=label or f"Entrar em {self.name(destination_id)}",
            open=Open(id=destination_id, scene=scene),
        )

    def about(self, destination_id: str) -> list[Chip]:
        labels = [
            "Parece caro. Tem alternativa?",
            "O que tem para fazer?",
            "Quando é melhor ir?",
            "Onde comer?",
            "Quero ver outro lugar",
        ]
        return [self.enter(destination_id), *(Chip(label=label) for label in labels)]

    def assumption(self) -> str:
        p = self.prefs
        return (
            f"Estou supondo {p.days} dias em {MONTHS[p.month]}, saindo de {self.origin.name}, "
            f"com {brl(p.budget)}. É só me corrigir."
        )

    def reveal(self, destination_id: str, opening: str) -> Answer:
        block = Reveal(id=destination_id, reasons=self.reasons(destination_id))
        seen = self.context.seen
        return Answer(
            messages=[tuc(opening, block), *([] if seen else [tuc(self.assumption())])],
            chips=self.about(destination_id),
            mood="reveal",
            current=destination_id,
            seen=seen if destination_id in seen else [*seen, destination_id],
        )

    def stay(self, destination_id: str, text: str, block: Block | None = None) -> Answer:
        """An answer about the place at hand."""
        return Answer(messages=[tuc(text, block)], chips=self.about(destination_id), mood="ask")

    def cheaper(self, destination_id: str) -> Answer:
        mine = self.cost(destination_id)
        interests = self.context.interests
        options = [i for i in self.suggest(interests, [destination_id]) if self.cost(i) < mine][:2]
        here = self.name(destination_id)
        if not options:
            days = max(2, self.prefs.days - 1)
            return Answer(
                messages=[
                    tuc(
                        f"Sendo sincero: {here} já é o mais em conta que eu conheço aqui. "
                        f"Com {days} dias, cairia para cerca de "
                        f"{brl(self.cost(destination_id, days))}."
                    )
                ],
                chips=[
                    Chip(label=f"Simular {days} dias", say=f"{days} dias"),
                    self.enter(destination_id),
                ],
                mood="ask",
            )
        items = []
        for i in options:
            match = next((x for x in interests if self.scene_title(i, x)), None)
            if match:
                tail = f"Tem {WANTS[match]}."
            elif interests:
                tail = f"Aviso: não é forte em {WANTS[interests[0]]}."
            else:
                tail = f"{self.destinations[i].tagline}."
            items.append(Item(id=i, note=f"Cerca de {brl(mine - self.cost(i))} a menos. {tail}"))
        memory = f", e continuo lembrando que você quer {wanted(interests)}" if interests else ""
        other = self.name(options[0])
        return Answer(
            messages=[
                tuc(
                    f"Entendo. {here} sai por cerca de {brl(mine)}{memory}. Olha estes:",
                    Choices(items=items),
                )
            ],
            chips=[
                Chip(label=f"Comparar com {other}", say=f"Comparar {here} com {other}"),
                self.enter(destination_id, label=f"Voltar para {here}"),
            ],
            mood="ask",
        )

    def named(self, text: str) -> list[str]:
        def mentions(i: str) -> bool:
            if i == "bonito":
                return has(BONITO, text)
            first = re.escape(strip(self.name(i)).split(" ")[0])
            if first == "chapada":  # "Chapada Diamantina" is another place
                first = r"chapada(?!\s+diamantina)"
            return has(rf"\b({first}|{re.escape(i)})\b", text)

        return [i for i in self.worlds if mentions(i)]

    def compare(self, mentioned: list[str]) -> Answer | None:
        current, seen = self.context.current, self.context.seen
        first = mentioned[0] if mentioned else current or (seen[0] if seen else None)
        if first is None:
            return None
        second = (
            mentioned[1] if len(mentioned) > 1 else self.suggest(self.context.interests, [first])[0]
        )
        if first == second:
            return None
        gap = self.cost(first) - self.cost(second)
        verdict = (
            "Custam quase o mesmo."
            if gap == 0
            else f"{self.name(second if gap > 0 else first)} sai {brl(abs(gap))} mais em conta."
        )
        return Answer(
            messages=[tuc(f"Lado a lado fica fácil. {verdict}", Compare(ids=[first, second]))],
            chips=[self.enter(first), self.enter(second)],
            mood="ask",
        )

    def about_current(self, i: str, text: str, heard: Heard) -> Answer | None:
        """Questions about the place at hand; None when it is none of them."""
        world, here = self.worlds[i], self.name(i)
        if has(r"caro|barat|alternativa|em conta|economi", text):
            return self.cheaper(i)
        if has(r"quanto|preco|custa|valor", text):
            total = self.cost(i)
            stay = js_round(self.destinations[i].daily * self.prefs.days * group_weight(self.prefs))
            return self.stay(
                i,
                f"Para {here}, estimo {brl(total)} {self.per}: {brl(total - stay)} de transporte "
                f"e {brl(stay)} de estadia por {self.prefs.days} dias. "
                "São valores estimados, não cotação.",
            )
        if has(r"quando|clima|epoca|chuva|chove|tempo", text):
            return self.stay(
                i,
                f"Em {here} os meses destacados são os que eu escolheria. "
                "São médias, não previsão do tempo.",
                Months(id=i),
            )
        if has(r"comer|comida|restaurante|gastronom", text):
            food = next((s for s in world.scenes if s.id == "mesa"), None)
            if food:
                return Answer(
                    messages=[tuc(food.tuc, Photos(id=i, scenes=[food.id]))],
                    chips=[self.enter(i, "mesa", "Ver isso de perto"), *self.about(i)[1:]],
                    mood="reveal",
                )
        if has(r"fazer|passeio|atrac|experiencia|conhecer ali", text) and not heard.interests:
            answer = self.stay(
                i,
                f"Em {here} eu não perderia estes. Toque numa foto para ir até lá.",
                Photos(id=i, scenes=[s.id for s in world.scenes]),
            )
            answer.mood = "reveal"
            return answer
        if has(r"reserv|vaga|disponi|hotel|hosped|voo|passagem", text):
            return Answer(
                messages=[
                    tuc(
                        "Essa eu não invento: não tenho vaga, voo nem preço em tempo real. "
                        "Posso mostrar a estimativa e a melhor época."
                    )
                ],
                chips=[
                    Chip(label="Quanto custa?"),
                    Chip(label="Quando é melhor ir?"),
                    self.enter(i),
                ],
                mood="ask",
            )
        if has(r"longe|distancia|chegar", text):
            km = thousands(distance_km(self.destinations[i], self.origin))
            return self.stay(
                i,
                f"{here} fica a cerca de {km} km de {self.origin.name}, em linha reta. "
                "Rotas e voos eu não tenho aqui.",
            )
        if has(r"voltar|continuar explorando", text):
            return Answer(
                messages=[tuc("Bora! Deixei você exatamente onde parou.")],
                chips=[self.enter(i)],
                mood="reveal",
            )
        return None

    def answer(self, raw: str, heard: Heard) -> Answer:
        text = strip(raw)
        current, seen = self.context.current, self.context.seen
        interests = self.context.interests
        mentioned = self.named(text)

        if has(r"compar", text):
            compared = self.compare(mentioned)
            if compared:
                return compared

        if mentioned:
            return self.reveal(
                mentioned[0],
                f"{self.name(mentioned[0])}! Boa escolha de curiosidade. Dá uma olhada:",
            )

        # "3 dias" about the place at hand is a simulation, not a request for another place.
        if current and heard.only_days and not heard.interests:
            return self.stay(
                current,
                f"Com {self.prefs.days} dias, estimo {brl(self.cost(current))} {self.per} em "
                f"{self.name(current)}. É estimativa, não cotação.",
            )

        if current:
            about_here = self.about_current(current, text, heard)
            if about_here:
                return about_here

        if has(r"outro|surpre|diferente|nao sei", text):
            unseen = self.suggest(interests, seen) or self.suggest(
                interests, [current] if current else []
            )
            return self.reveal(unseen[0], "Então segura essa:")

        if heard.interests:
            wants = wanted(heard.interests)
            return self.reveal(
                self.suggest(heard.interests)[0],
                f"{wants[0].upper()}{wants[1:]}! Então tenho um lugar para te mostrar…",
            )

        if has(r"natureza", text):
            return Answer(
                messages=[tuc("Adorei! Você prefere cachoeiras, trilhas ou águas cristalinas?")],
                chips=[Chip(label=x) for x in ("Cachoeiras", "Trilhas", "Águas cristalinas")],
                mood="ask",
            )

        if heard.changed:
            best = self.suggest(interests)[0]
            if current and best == current:
                answer = self.stay(
                    current,
                    f"Anotado. {self.name(current)} continua sendo minha aposta:",
                    Reveal(id=current, reasons=self.reasons(current)),
                )
                answer.mood = "reveal"
                return answer
            return self.reveal(best, "Anotado. Com isso, eu iria para cá:")

        unknown = (
            "Essa eu ainda não sei responder. Mas posso falar de lugar, preço, época e comida."
        )
        return Answer(
            messages=[tuc(unknown)],
            chips=self.about(current) if current else [Chip(label=x) for x in START],
            mood="ask",
        )

    def say(self, text: str) -> ReplyOut:
        """One turn: remember what was said, then reply."""
        patch, _ = interpret(text)
        # Chip-like phrases about the current place must not rewrite the preferences.
        question = text.strip().endswith("?")
        if question:
            patch = {}
        patch.pop("vibes", None)
        if "budget" in patch:
            patch["budget"] = max(1, min(1_000_000, patch["budget"]))
        found = [] if question else [i for pattern, i in INTERESTS if has(pattern, strip(text))]
        self.context = self.context.model_copy(
            update={
                "prefs": self.prefs.model_copy(update=patch),
                "interests": found or self.context.interests,
            }
        )
        reply = self.answer(
            text, Heard(interests=found, changed=bool(patch), only_days=list(patch) == ["days"])
        )
        profile = patch.get("profile")
        note = [tuc(f"Combinado: {PROFILES[profile].lower()}.")] if profile else []
        return self.finish([*note, *reply.messages], reply)

    def ask_about(self, destination_id: str, scene_id: str | None) -> ReplyOut:
        """The traveller tapped "ask about this" while exploring."""
        world = self.worlds[destination_id]
        scene = next((s for s in world.scenes if s.id == scene_id), None)
        if scene:
            price = f"Estimo {scene.price}" if scene.price else "Não tenho preço para isso"
            duration = f", {scene.duration}" if scene.duration else ""
            text = f'Gostou de "{scene.title}"? {price}{duration}. O que você quer saber?'
        else:
            name = self.name(destination_id)
            text = f"Estamos em {name}. {world.arrival_line} O que você quer saber?"
        seen = self.context.seen
        reply = Answer(
            messages=[tuc(text, Photos(id=destination_id, scenes=[scene.id]) if scene else None)],
            chips=[
                self.enter(destination_id, scene.id if scene else None, "Voltar de onde parei"),
                *self.about(destination_id)[1:],
            ],
            mood="ask",
            current=destination_id,
            seen=seen if destination_id in seen else [*seen, destination_id],
        )
        return self.finish(reply.messages, reply)

    def finish(self, messages: list[Message], reply: Answer) -> ReplyOut:
        context = self.context.model_copy(
            update={
                "current": reply.current or self.context.current,
                "seen": self.context.seen if reply.seen is None else reply.seen,
            }
        )
        return ReplyOut(context=context, messages=messages, chips=reply.chips, mood=reply.mood)
