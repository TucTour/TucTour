# 0007. Escala, período e critérios da nota dos destinos

- Status: aceita
- Data: 2026-12-09

## Contexto

A proposta de dezembro/2026 pede nota de 0,0 a 10,0 por semana, com quatro pilares e pesos por perfil. Hoje
a nota vai de 0 a 100, por mês, calculada pela média ponderada de critérios (ADR 0006). Os dados de clima
com fonte por município (#129) ainda não existem, e a proposta não define pesos para amigos e solo.

## Decisão

1. **Escala:** a nota de 0,0 a 10,0 substitui a de 0 a 100 (implementação em #258).
2. **Período:** continua por mês. Semana não substitui mês.
3. **Critérios:** os atuais continuam. Os quatro pilares e os pesos por perfil não são adotados.
4. **Protótipo `ingest_city.py`:** não localizado; não está no repositório e nada depende dele.

## Consequências

- Muda a apresentação, não a ordem do ranking: nenhum dado novo entra na nota.
- Conversão na apresentação (#258): a API e o motor continuam em inteiros de 0 a 100; as telas mostram `score / 10`
  (`grade` em `web/src/components/hybrid/ui.tsx`). Sem arredondamento perdido: 1 ponto = 0,1, e o empate técnico
  (até 1 ponto) é o mesmo "até 0,1" na tela.
- Rever semana ou pilares exige fonte de dados que os sustente e uma nova ADR.
- A decisão sobre separar a nota em três subnotas continua aberta (#248).
