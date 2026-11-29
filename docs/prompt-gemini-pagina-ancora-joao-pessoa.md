# Prompt para Gemini Argon — Página âncora João Pessoa (Bora Viajar!)

Copie tudo a partir da linha **“INÍCIO DO PROMPT”** até **“FIM DO PROMPT”** e cole na conversa com o Gemini Argon.

---

## INÍCIO DO PROMPT

Você me ajudou a definir o escopo estratégico do **Bora Viajar!** — plataforma híbrida no modelo “Doctoralia + AVEC” para **passeios turísticos com guias do Cadastur** (Ministério do Turismo), com:

- **Turista:** planejador com datas reais, roteiro dia a dia, vitrine de experiências, substituição de guia às 06h30 sem mudar roteiro/preço, vídeo emocional pré-pagamento.
- **Guia:** página `@handle`, 100% do valor líquido do passeio, link da bio com taxa menor no dia do titular, comissão 8% em dias de parceiro.
- **Onda 1:** 17 polos receptivos visíveis desde o lançamento (João Pessoa piloto + 16 praças); taxonomia em duas camadas (linguagem Cadastur do guia × linguagem do turista na vitrine).
- **SEO:** estratégia faseada — **1 página âncora por praça**, começando por **João Pessoa-PB e arredores** (Conde, Cabedelo, Lucena); só replicar layout nas outras 16 após “excelência” aprovada.
- **Público-alvo principal do turista:** casais e famílias brasileiras planejando férias no Nordeste e rotas nacionais; medo de golpe, desconhecimento de maré, busca por “guia credenciado” e “passeio com preço claro”.

### Situação atual (implementação técnica já feita)

1. **URL da página âncora (piloto):**  
   `https://boraviajar.com.br/pergunte-ao-especialista/guia-em-joao-pessoa`  
   (em desenvolvimento local: `http://localhost:3000/pergunte-ao-especialista/guia-em-joao-pessoa`)

2. **Título principal (H1):** “Guia em João Pessoa (PB) — passeios com Cadastur”

3. **Enriquecimento SEO já aplicado:**
   - Arquivo com **~110 variações** de busca em 9 clusters (guia, passeios, maré/piscinas, Jacaré, buggy, praias nomeadas, centro histórico, preço/transfer, perfil do viajante).
   - **+6 FAQs** além do texto base (Picãozinho vs Seixas, golpe, JP+Conde+Cabedelo, etc.).
   - Seções extras: “passeios que não podem faltar”, “mapa de buscas por tema”.
   - Galeria com 5 fotos (mix projeto + públicas, com crédito).
   - Bloco recolhível `<details>` com **todos** os termos secundários.
   - Links internos para 8 páginas irmãs da planilha PB (passeios, buggy valor, maré, roteiro casal, praias, transfer…).
   - Metadados: description otimizada + até 30 keywords.

4. **Referências editoriais que usamos como benchmark de “página rica que rankeia”:**
   - Estrutura por **maré × carro × roteiro em dias** (guias locais bem ranqueados).
   - Portais oficiais e matérias que listam Picãozinho, Seixas, Areia Vermelha, Coqueirinho, Jacaré, centro histórico.
   - Princípio Doctoralia: **uma pergunta principal**, resposta rápida, prova de confiança, CTA claro.

5. **Feedback do fundador (Matheus) — problema crítico de UX:**
   > “Só vejo um monte de texto; qualquer turista que clicar provavelemente **sairia da página imediatamente**.”

   Ou seja: **conflito entre profundidade SEO (texto + FAQ + mapa semântico) e experiência de conversão (escaneabilidade, emoção, prova visual, um único próximo passo).**

### Dados de mercado João Pessoa (referência interna 2026)

- ~1.216 guias Cadastur na praça; ~699 guias elite (Diamante/Ouro com WhatsApp).
- ~77.770 buscas/mês agregadas na tabela de demanda (piloto com boa liquidez).
- Meses de pico de procura (planilha): Dez, Jan, Jul, Set–Nov.

### Palavras-chave primárias já na planilha (João Pessoa)

- guia em joão pessoa  
- passeios em joão pessoa  
- passeio de buggy joão pessoa valor  
- piscinas naturais joão pessoa tábua de marés  
- roteiro joão pessoa 5 dias casal  
- melhores praias de joão pessoa  
- quanto custa viajar para joão pessoa passeios  
- passeio quadriciclo e lancha joão pessoa  
- transfer aeroporto joão pessoa hotel valor  

### O que o Bora Viajar! precisa decidir com sua orientação

Queremos que você atue como **arquiteto de produto + SEO + copy para conversão** e nos devolva um **brief executável** (não só ideias genéricas) para lapidarmos a **página âncora-mestre de João Pessoa**, que será o molde das outras 16 praças.

#### Pedido 1 — Diagnóstico

- Por que a página atual tende a **alta taxa de rejeição (bounce)** no turista leigo?
- O que manter do lado SEO e o que **cortar, recolher ou mover** (aba, accordion, segunda página, schema FAQ only, etc.)?
- Como equilibrar **Google** (profundidade semântica, E-E-A-T, internal linking) com **humano** (decisão em 8–15 segundos)?

#### Pedido 2 — Arquitetura da página (wireframe em texto)

Descreva a **ordem exata das seções acima da dobra e abaixo da dobra**, com:

- O que o visitante vê **sem rolar** (hero, prova social, CTA principal).
- Quantas palavras **máximo** no primeiro bloco.
- Onde ficam: maré, 06h30, Cadastur, fotos, vídeo @zeno (futuro), planejador inteligente.
- Quantas FAQs **visíveis** vs só marcadas para SEO (JSON-LD / HTML oculto ético).
- Se vale **duas camadas**: “página leve para humano” + “hub de links” vs uma página única.

Inclua referências a **páginas reais** (Brasil, turismo ou saúde/marketplace) que você considera excelentes em **cliques e conversão**, explicando o padrão em português simples.

#### Pedido 3 — Termos secundários (expansão)

Além dos ~110 termos já mapeados, **pesquise e proponha**:

- Variações **de cauda longa** que turistas brasileiros de fato digitam (incluindo erros comuns, “Jampa”, “passeio amanhã”, “com criança”, “privativo”, “pix”, “golpe”, “confiável”).
- Agrupamento por **intenção** (informacional → comparar → contratar).
- **Prioridade**: quais 15–25 termos devem aparecer em **links visíveis** na âncora vs só na malha interna / páginas filhas.
- Termos para **Conde, Cabedelo e Lucena** explícitos na âncora de JP (arredores).
- Conflitos de cannibalização: quando criar **página filha** em vez de empilhar tudo na âncora.

Entregue uma **tabela** (tema | exemplos de busca | página destino | prioridade 1–3).

#### Pedido 4 — Imagens e prova emocional

- Critérios para escolher fotos “que o público mais curte” (reconhecimento do lugar: Coqueirinho, Jacaré, São Francisco, etc.).
- Quantas imagens acima da dobra; carrossel vs grid; legendas.
- O que colocar no lugar de “paredes de texto” (ícones, cards, vídeo curto, números, selo Cadastur).

#### Pedido 5 — CTAs e funil

- CTA primário único recomendado: planejador na home, planejador contextual, WhatsApp, ou híbrido?
- Copy exata sugerida para o botão principal e para o subtítulo (tom: solar, confiança, sem jargão técnico).
- Como encaixar a promessa **06h30** e **maré** sem assustar.

#### Pedido 6 — Critérios de “excelência aprovada”

Liste **5–8 critérios mensuráveis** para o fundador dizer “pode replicar em Gramado, Arraial, etc.” (ex.: tempo de leitura acima da dobra, Lighthouse, checklist de SEO local, teste com 3 pessoas não técnicas).

#### Pedido 7 — Alinhamento com o resto do produto

- Como esta âncora conversa com: carrossel da capa da home (17 destinos), questionário “Planejar”, perfil demo `@zeno`, e as **216 páginas** futuras da planilha — sem redundância canibalizando a âncora.

### Restrições invioláveis

- Guia sempre recebe 100% do líquido; taxa é do turista; sem pechincha no chat.
- Linguagem para o turista em **português do Brasil**, acessível; Cadastur como prova institucional.
- Não inventar preços, horários de maré ou números não auditados na copy pública.
- João Pessoa é **piloto**; outras praças só após molde aprovado.

### Formato da sua resposta

1. Resumo executivo (máx. 10 linhas).  
2. Wireframe seção a seção.  
3. Tabela de termos + destinos.  
4. Lista “cortar / manter / mover”.  
5. Copy sugerida (H1, subtítulo, CTA, 3 bullets de confiança).  
6. Checklist de aprovação do molde.  
7. Próximos passos em ordem para o time de implementação (Cursor).

Obrigado — use todo o conhecimento do escopo Bora Viajar! que construímos juntos e pense como se fosse lançar esta página em **30 dias** para capturar demanda real de “guia em João Pessoa” sem afastar o turista.

## FIM DO PROMPT