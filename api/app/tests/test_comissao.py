"""The expected numbers are the official examples of the spec."""

from datetime import date, timedelta
from decimal import Decimal
from typing import Any

import pytest

from app.services.comissao import Canal, Divisao, TaxaNaoDefinida, calcular_dia

pytestmark = pytest.mark.unit

MONDAY = date(2027, 1, 4)
LATER = timedelta(days=10)
PACKAGE = [(35000, True), (30000, False), (24000, False), (10000, False)]  # host day first


def day(liquido: int = 35000, **kwargs: Any) -> Divisao:
    args: dict[str, Any] = {
        "canal": "portal",
        "passeios_no_roteiro": 4,
        "dia": MONDAY,
        "antecedencia": LATER,
    }
    return calcular_dia(liquido, **{**args, **kwargs})


def package(canal: Canal) -> list[Divisao]:
    return [day(net, canal=canal, do_anfitriao=host) for net, host in PACKAGE]


def test_official_four_day_package_on_the_portal() -> None:
    days = package("portal")
    assert sum(d.taxa_canal for d in days) == 21780
    assert sum(d.total_turista for d in days) == 120780
    assert sum(d.comissao_anfitriao for d in days) == 0


def test_official_four_day_package_on_the_bio_link() -> None:
    days = package("link_bio")
    assert sum(d.taxa_canal for d in days) == 18280
    assert sum(d.total_turista for d in days) == 117280
    assert sum(d.comissao_anfitriao for d in days) == 5120
    assert days[0].taxa_plataforma == 4200
    assert sum(d.taxa_plataforma for d in days[1:]) == 8960
    assert [d.liquido_guia for d in days] == [net for net, _ in PACKAGE]


@pytest.mark.parametrize(
    ("offset", "fee"), [(0, 4200), (1, 4200), (2, 4200), (3, 4375), (4, 4725), (5, 5075), (6, 5075)]
)
def test_single_tour_on_the_bio_link_follows_the_weekday(offset: int, fee: int) -> None:
    got = day(
        canal="link_bio",
        passeios_no_roteiro=1,
        do_anfitriao=True,
        dia=MONDAY + timedelta(days=offset),
    )
    assert got.taxa_canal == fee


def test_holiday_is_charged_as_peak() -> None:
    got = day(canal="link_bio", passeios_no_roteiro=1, do_anfitriao=True, feriado=True)
    assert got.taxa_canal == 5075


@pytest.mark.parametrize("canal", ["portal", "link_bio"])
def test_express_booking_official_example(canal: Canal) -> None:
    normal = day(canal=canal)
    express = day(canal=canal, antecedencia=timedelta(hours=23, minutes=59))
    assert (express.premio_prontidao_guia, express.margem_expressa) == (1792, 1008)
    assert express.total_turista - normal.total_turista == 2800
    assert express.liquido_guia == normal.liquido_guia


def test_exactly_24_hours_is_not_express() -> None:
    assert day(antecedencia=timedelta(hours=24)).premio_prontidao_guia == 0


@pytest.mark.parametrize(
    "case",
    [
        {"passeios_no_roteiro": 1},
        {"passeios_no_roteiro": 3},
        {"passeios_no_roteiro": 2, "canal": "link_bio", "do_anfitriao": True},
        {"passeios_no_roteiro": 1, "canal": "link_bio", "do_anfitriao": False},
    ],
)
def test_cases_without_a_rate_in_the_spec_are_never_guessed(case: dict[str, Any]) -> None:
    with pytest.raises(TaxaNaoDefinida):
        day(**case)
    assert day(**case, taxa_informada=Decimal("0.30")).taxa_canal == 10500


def test_invalid_input() -> None:
    with pytest.raises(ValueError):
        day(-1)
    with pytest.raises(ValueError):
        day(passeios_no_roteiro=0)
