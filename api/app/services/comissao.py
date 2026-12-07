"""Platform fee per tour day (spec §3.1, §3.6.7, §3.7.2, §3.7.3). Pure; money in centavos.

The guide always receives 100% of the net price: every fee here is paid by the traveller on top.
Where the spec gives no percentage (portal single tour, 2-3 tour combo) the caller must pass one;
nothing is guessed.
"""

from dataclasses import dataclass
from datetime import date, timedelta
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

Canal = Literal["portal", "link_bio"]  # link_bio: the guide's private link (Instagram bio)

TAXA_PORTAL = Decimal("0.22")
TAXA_BIO_ANFITRIAO = Decimal("0.12")
COMISSAO_ANFITRIAO = Decimal("0.08")
TAXA_EXPRESSA = Decimal("0.08")
PARTE_DO_GUIA_NA_EXPRESSA = Decimal("0.64")
PASSEIOS_PARA_PACOTE = 4
ANTECEDENCIA_EXPRESSA = timedelta(hours=24)

# Single tour on the bio link, by weekday (Monday = 0).
TAXA_BIO_AVULSO = tuple(
    Decimal(v) for v in ("0.12", "0.12", "0.12", "0.125", "0.135", "0.145", "0.145")
)


class TaxaNaoDefinida(ValueError):
    """The spec has no rate for this case."""


@dataclass(frozen=True)
class Divisao:
    liquido_guia: int
    taxa_canal: int
    comissao_anfitriao: int  # part of taxa_canal
    premio_prontidao_guia: int  # part of the express fee, on top of the net price
    margem_expressa: int  # part of the express fee kept by the platform

    @property
    def taxa_plataforma(self) -> int:
        return self.taxa_canal - self.comissao_anfitriao + self.margem_expressa

    @property
    def total_turista(self) -> int:
        expressa = self.premio_prontidao_guia + self.margem_expressa
        return self.liquido_guia + self.taxa_canal + expressa


def _parte(centavos: int, taxa: Decimal) -> int:
    return int((centavos * taxa).quantize(Decimal(1), rounding=ROUND_HALF_UP))


def calcular_dia(
    liquido_guia: int,
    *,
    canal: Canal,
    passeios_no_roteiro: int,
    dia: date,
    antecedencia: timedelta,
    do_anfitriao: bool = False,
    feriado: bool = False,
    taxa_informada: Decimal | None = None,
) -> Divisao:
    """Splits one tour day.

    `antecedencia` is the time between confirmed payment and the start of the tour.
    `taxa_informada` is only used, and required, where the spec gives no rate.
    """
    if liquido_guia < 0 or passeios_no_roteiro < 1:
        raise ValueError("liquido_guia must be >= 0 and passeios_no_roteiro >= 1")

    comissao = 0
    if passeios_no_roteiro >= PASSEIOS_PARA_PACOTE:
        anfitriao = canal == "link_bio" and do_anfitriao
        taxa = TAXA_BIO_ANFITRIAO if anfitriao else TAXA_PORTAL
        if canal == "link_bio" and not do_anfitriao:
            comissao = _parte(liquido_guia, COMISSAO_ANFITRIAO)
    elif passeios_no_roteiro == 1 and canal == "link_bio" and do_anfitriao:
        taxa = TAXA_BIO_AVULSO[5 if feriado else dia.weekday()]
    else:
        if taxa_informada is None:
            raise TaxaNaoDefinida(f"{canal}, {passeios_no_roteiro} tour(s), host={do_anfitriao}")
        taxa = taxa_informada

    premio = margem = 0
    if antecedencia < ANTECEDENCIA_EXPRESSA:
        expressa = _parte(liquido_guia, TAXA_EXPRESSA)
        premio = _parte(expressa, PARTE_DO_GUIA_NA_EXPRESSA)
        margem = expressa - premio

    return Divisao(liquido_guia, _parte(liquido_guia, taxa), comissao, premio, margem)
