---
slug: experience-engine
status: ready
revision_count: 0
created: 2026-12-04
issue: "#110; roadmap #138"
---

# Experience discovery engine

Approved by the owner on 2026-12-04.

## Objetivo

O viajante pede uma experiência ("uma cachoeira perto", "um passeio barato com as crianças hoje") e recebe lugares
reais, de vários municípios, com o motivo de cada um e a origem dos dados.

## Requisitos

- [ ] REQ-1: "cachoeira perto de mim" devolve lugares de mais de um município, ordenados, sem escolher cidade
  antes — teste de API com dados fixos.
- [ ] REQ-2: cada resultado explica a posição por critério e informa o que não se sabe — teste unitário.
- [ ] REQ-3: com poucos dados, o motor responde que não sabe o bastante, sem percentual — teste unitário.
- [ ] REQ-4: todo dado exibido tem fonte, licença e data; atribuição visível — teste e e2e.
- [ ] REQ-5: afiliado nunca entra na nota nem na ordem — teste unitário.
- [ ] REQ-6: sem modelo de IA disponível, a busca continua funcionando — teste de API.
- [ ] REQ-7: o modelo só cita lugares devolvidos pelo motor — teste com modelo simulado.
- [ ] REQ-8: a posição do usuário não é gravada nem aparece em log — teste.

## Decisões

- Afiliados ficam desligados até haver plano que permita uso comercial.
- O motor novo nasce em `api/app/recommend/`; o modelo de IA interpreta e redige, não pontua.
- A forma explicável de `web/src/lib/tuc/engine.ts` (critério, peso, nota, frase) é a base.
- Região piloto é a Paraíba (extrato Nordeste da Geofabrik, filtrado), pelo conteúdo já existente
  em João Pessoa e pelo limite de 500 MB do banco gratuito.
- A validação da #97 acontece com o módulo atual e não espera este roadmap.
- Isto sucede o `viajometro-concierge`, sem cancelar seus requisitos de conta, privacidade,
  eventos e voz. Cai o "sem outras integrações" e o recorte apenas por destino.
- Destino dos três motores: ver `docs/adr/0004-um-motor-de-recomendacao.md`.

## Critérios de concluído

- Gates do `CLAUDE.md` verdes.
- Conjunto de avaliação (#133) passando na região piloto.
- Percurso pedido → resultado → detalhe feito no navegador, celular e desktop.

## Fora de escopo

Reserva e pagamento, roteiro dia a dia, avaliações pagas, cobertura do Brasil inteiro na primeira versão.

## Riscos

- Cobertura do OpenStreetMap irregular fora dos polos.
- API ainda não publicada em produção (#44).
- Licenças pendentes (ADR 0003).

## Em aberto

- Quem revisa os lugares publicados no piloto? → recomendado: nomear uma pessoa antes da #116.
