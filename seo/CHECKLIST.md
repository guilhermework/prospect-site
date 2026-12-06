# Checklist de SEO

Marque com `x` quando estiver feito. Cada item diz quem faz.

## Feito no código (publicar para valer)

- [x] Redirecionamento de `www` para o domínio principal (`vercel.json`)
- [x] Títulos curtos, com a marca na frente (home e `/en`)
- [x] Dados estruturados `Organization` e `WebSite` com `@graph` (`index.html`)
- [x] Sitemap com `hreflang` entre português e inglês (`vite.config.ts`)
- [x] Canonical, título, descrição e Open Graph na página de privacidade
- [x] Campos prontos para verificação do Search Console e do Bing (`site.config.json` → `verification`)
- [x] Auditoria automatizada (`npm run seo:audit`)
- [x] Publicar as mudanças (03/12/2026)
- [x] Rodar `npm run seo:audit` depois da publicação: 0 erros

## Com você (precisa de conta ou decisão)

- [x] Criar propriedade no Google Search Console (prefixo do URL, verificada por tag HTML em 03/12/2026)
- [x] Enviar `https://prospectwork.com.br/sitemap.xml` no Search Console (processado, 3 páginas)
- [x] Pedir indexação de `/` e `/en` no Search Console (03/12/2026)
- [x] Colar o código de verificação do Google em `site.config.json` → `verification.google`
- [x] Home no Google (confirmado na Inspeção de URL)
- [ ] Conferir `/en` e as 6 páginas de serviço na Inspeção de URL em 3 a 7 dias
- [ ] Pedir indexação das 8 páginas `/servicos/site-para-...` (cota diária do Search Console acabou em 03/12/2026; em 04/12/2026 o navegador do app estava sem login no Google — todas as 8 continuam pendentes)
- [ ] Criar ou revisar o perfil da empresa no Google (Google Business Profile)
- [x] Instagram @prospect.work ligado ao site (`social` em `site.config.json`)
- [ ] Ligar os outros perfis quando existirem (LinkedIn, Behance, TikTok, Facebook)
- [ ] Usar o mesmo nome “Prospect Work” e o link do site em todos os perfis (ficha do Google, Instagram, LinkedIn, Facebook, TikTok, Behance)
- [x] Nome da marca decidido: “Prospect Work” (05/12/2026). Site trocado; o logotipo ainda não (ver CHANGELOG)
- [ ] Escolher a ferramenta de medição (ex.: GA4) e atualizar a política de privacidade e a CSP
- [ ] Decidir sobre a manchete da home (ver ANALISE-INICIAL.md, seção 6)

## Conteúdo (depende de aprovação dos textos)

- [x] Página própria para cada serviço, em `/servicos/...`, e a página `/servicos` (03/12/2026)
- [ ] Revisar os textos das páginas de serviço (em `seo/gerar-paginas.mjs`)
- [x] Página local de Valparaíso de Goiás e 8 páginas de site por segmento
- [ ] Dizer com quais plataformas de anúncio a Prospect trabalha, para citar na página de anúncios
- [ ] Página de “Soluções digitais” quando houver entregáveis definidos
- [ ] Um trabalho real, com nome do cliente e resultado
- [ ] Desempenho no celular: Lighthouse em 60, com a cena 3D pesada; medir de novo depois

## Mensal

- [ ] Rodar `npm run seo:audit` e revisar o relatório novo em `seo/reports/`
- [ ] Exportar do Search Console (Desempenho, últimos 28 dias, por consulta e por página) e colar em `keywords.csv`
- [ ] Olhar páginas com muitas impressões e poucos cliques: revisar título e descrição
- [ ] Anotar no `CHANGELOG.md` cada mudança de SEO feita no mês
- [ ] Conferir se algum perfil ou link saiu do ar
