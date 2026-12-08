import json
from pathlib import Path

from app.recommend.interpret import interpret

GOLDEN = json.loads(
    (Path(__file__).parent / "data" / "conversation_golden.json").read_text(encoding="utf-8")
)


def test_same_reading_as_the_web_code_it_replaced() -> None:
    for case in GOLDEN["phrases"]:
        patch, filters = interpret(case["text"])
        assert (patch, filters) == (case["patch"], case["filters"]), case["text"]
