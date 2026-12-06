# Histórico de SEO

Cada mudança com data. Quando uma posição ou um clique mudar no Search Console, o registro
ajuda a saber o que foi feito antes.

## 06/12/2026

- Fotos dos serviços (home e páginas de `servicos/`): ao passar o mouse, a foto em preto e branco
  ganha as cores originais só por onde o cursor passa, com borda de papel queimado, e volta ao
  cinza aos poucos. Um clique queima a foto inteira para a cor. Fotos coloridas em
  `public/services/*-color.webp`, carregadas só no primeiro hover (não pesam no carregamento).
- Publicado: a troca de nome para “Prospect Work” (entrada de 05/12), o logotipo com “WORK”
  menor ao lado de “PROSPECT” e o tema de Natal (liga e desliga em `src/natal.ts`).
- Link “Avalie a gente no Google” no rodapé e no menu, para a ficha
  (`https://g.page/r/CT6FwYxmsMLsEBM/review`). O texto não pede nota: o Google proíbe pedir
  uma nota específica. Cliques medidos como `google_review_click`.
- Antes da publicação, a auditoria no ar acusava 19 títulos sem “Prospect Work” (era a versão
  antiga, com “Prospect”).

## 05/12/2026

- Nome da marca trocado para “Prospect Work” em todo o site: títulos, descrições, dados estruturados (`Organization` e `WebSite`), Open Graph, textos, mensagens do WhatsApp e rodapés. Páginas de `servicos/` regeneradas com `npm run seo:paginas`.
- Títulos com “Prospect Work” em até 60 caracteres. O título em inglês ficou “Prospect Work — Digital studio for sites and visual identity”.
- `seo/audit.mjs` passou a conferir “Prospect Work” no título.
- Pendente: o logotipo (`src/brand/logoPaths.ts`) ainda desenha “PROSPECT”. Ele é traçado da marca oficial e não deve ser refeito à mão. Precisa do arquivo da marca “Prospect Work”. Até lá, o texto diz “Prospect Work” e a imagem diz “PROSPECT”.
- Pendente no Google Business Profile: nome, categoria principal, horário, fotos e descrição (ver `seo/ESTRATEGIA-GBP-TOP1.md`).
- `npm run build` passou. Nada commitado.

## 03/12/2026

- Título da home reduzido de 78 para 55 caracteres, com a marca na frente. `/en` de 79 para 58.
- Redirecionamento permanente de `www.prospectwork.com.br` para `prospectwork.com.br`.
- Dados estruturados: `Organization` e `WebSite` em `@graph`, ligados pelo mesmo `@id`.
- Sitemap com `hreflang` entre `/` e `/en`.
- Página de privacidade: canonical, título “Política de privacidade — Prospect”, descrição e Open Graph.
- `robots` explícito na home (`index, follow`).
- Campo `verification` em `site.config.json` (Google e Bing), gerando as meta tags quando preenchido.
- Adicionados `seo/` (auditoria, palavras-chave, checklist, análise) e o script `npm run seo:audit`.
- Linha de base medida no site publicado antes destas mudanças: [ver relatório](reports/2026-12-03-linha-de-base.md).
  Erros: 2 (www duplicado, privacidade sem canonical). Avisos: 9.
- Publicado. Auditoria depois da publicação: 0 erros ([relatório](reports/2026-12-03.md)).
- Google Search Console: propriedade `https://prospectwork.com.br/` verificada por tag HTML,
  `sitemap.xml` enviado e processado (3 páginas), indexação pedida para `/` e `/en`.
  Na inspeção, as duas páginas ainda estavam fora do Google (“O URL não está no Google”).
- Descrição da página de privacidade reduzida para menos de 160 caracteres.
- Páginas de serviço em HTML puro (sem 3D, leves e lidas por qualquer robô): `/servicos`,
  `/servicos/criacao-de-sites`, `/landing-pages`, `/sistemas-sob-medida`, `/identidade-visual`,
  `/marketing-digital` e `/anuncios`. Cada uma com título, descrição, H1 com a palavra-chave,
  dados estruturados (Service, BreadcrumbList, FAQPage) e links entre si.
  Entraram no sitemap e numa coluna “Serviços” no rodapé da home.
- Páginas de serviço publicadas. Auditoria do site no ar: 0 erros, 1 aviso (privacidade sem JSON-LD), 10 páginas.
- Sitemap reenviado no Search Console: processado com 10 páginas.
- Inspeção no Search Console: a home (`/`) e `/servicos` já estão no Google. Indexação pedida
  para as 6 páginas de serviço, que ainda não estavam.
- Instagram `@prospect.work` ligado ao site: `sameAs` nos dados estruturados da home e de `/en`,
  link nos contatos da home e no rodapé das páginas de serviço.
- Página local `/servicos/agencia-de-marketing-valparaiso-de-goias` e 8 páginas de site por
  segmento (`/servicos/site-para-...`: construtora, imobiliária, barbearia, restaurante, clínica
  de estética, academia, concessionária, loja de roupas), cada uma baseada num conceito da vitrine
  e marcada como conceito com marca fictícia.
- Dados estruturados da empresa com a cidade (Valparaíso de Goiás, GO) e área de atendimento Brasil.
  Rodapé da home cita a cidade e ganhou links para os segmentos e para a página local.
- Textos de todas as páginas de `servicos/` passam a ser gerados por `seo/gerar-paginas.mjs`
  (`npm run seo:paginas`).
- Páginas de `servicos/` com o mesmo tema e as mesmas animações da home: universo 3D ao fundo,
  menu, rodapé com formulário de ideia, cursor, rolagem suave e revelações de texto
  (`src/subpage.tsx` e `src/styles/subpage.css`). O texto continua no HTML, então o Google lê
  tudo mesmo sem rodar JavaScript; título, descrição e canonical de cada página não mudam.
- Publicadas as páginas de segmento, a de Valparaíso de Goiás e o novo visual das páginas de
  serviço. Auditoria no ar: 0 erros, 19 páginas. Sitemap reenviado: processado com 19 páginas.
- Indexação pedida para a página de Valparaíso de Goiás. As 8 páginas de segmento ficaram para
  outro dia: o Search Console avisou que a cota diária de pedidos acabou. O sitemap já as inclui.

## 04/12/2026

- Tentativa automática de pedir indexação das 8 páginas `/servicos/site-para-...`: não feita, o
  navegador do app estava sem login na conta Google (abriu a página "about" do Search Console).
  Nenhuma página teve indexação pedida; as 8 continuam pendentes.
