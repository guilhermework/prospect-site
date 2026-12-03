# SEO da Prospect

Tudo o que é preciso para acompanhar e melhorar a busca do `prospectwork.com.br` fica nesta
pasta. Para começar, leia [ANALISE-INICIAL.md](ANALISE-INICIAL.md) e depois o
[CHECKLIST.md](CHECKLIST.md).

| Arquivo | Para que serve |
| --- | --- |
| [ANALISE-INICIAL.md](ANALISE-INICIAL.md) | Diagnóstico de 03/12/2026, o que já foi corrigido e o roteiro |
| [CHECKLIST.md](CHECKLIST.md) | O que está feito, o que falta e de quem é cada item |
| [keywords.csv](keywords.csv) | Palavras-chave acompanhadas, com posição e data de medição |
| [CHANGELOG.md](CHANGELOG.md) | Toda mudança de SEO com data, para cruzar com os números |
| [audit.mjs](audit.mjs) | Auditoria automática do site publicado |
| `reports/` | Um relatório por dia de auditoria, guardado para comparar |

## Rotina

**Auditoria técnica (2 minutos).** Na raiz do projeto:

```powershell
npm run seo:audit
```

Ela confere o site publicado: redirecionamentos, 404, `robots.txt`, sitemap, títulos,
descrições, canonical, idioma, dados estruturados e imagem de compartilhamento. Gera
`seo/reports/AAAA-MM-DD.md`. Sai com erro (código 1) se algo quebrado aparecer. Também
aceita outro endereço, por exemplo um preview:

```powershell
node seo/audit.mjs https://outro-endereco.exemplo
```

A auditoria lê o HTML inicial, como um robô sem JavaScript. Ela **não** mede posições nem
cliques; isso vem do Search Console.

**Números de busca (mensal, 15 minutos).** No Search Console, em **Desempenho**, período de
28 dias, exporte por **Consultas** e por **Páginas**. Cole as linhas que importam em
`keywords.csv`, preenchendo `posicao_atual` e `data_medicao`. Anote no `CHANGELOG.md` o que
mudou no mês.

## Configurar o Google Search Console (uma vez)

1. Em [search.google.com/search-console](https://search.google.com/search-console), adicione
   a propriedade. Use **Prefixo do URL** com `https://prospectwork.com.br` (o mais simples
   para este site) ou **Domínio** (exige registro DNS TXT no provedor do domínio).
2. Se escolheu **Prefixo do URL**, o método mais fácil é **Tag HTML**. Ele mostra algo como
   `<meta name="google-site-verification" content="CÓDIGO" />`. Copie só o `CÓDIGO` para
   `site.config.json`, no campo `verification.google`, publique e clique em **Verificar**.
   O site já gera essa tag quando o campo está preenchido.
3. Em **Sitemaps**, envie `sitemap.xml`.
4. Em **Inspeção de URL**, cole `https://prospectwork.com.br/` e depois `https://prospectwork.com.br/en`
   e clique em **Solicitar indexação**.
5. (Opcional) No Bing Webmaster Tools, use **Importar do Google Search Console**. Assim o
   mesmo site entra no Bing sem novo código. O código do Bing vai em `verification.bing`.

## Configurar o perfil da empresa no Google

Em [business.google.com](https://business.google.com): nome “Prospect”, site
`https://prospectwork.com.br`, WhatsApp e categoria de serviço. Use exatamente o mesmo nome
em todos os perfis. Se a empresa não atende no endereço, marque área de atendimento em vez
de endereço.

## Redes sociais

Preencha `social` em `site.config.json`, com a forma:

```json
"social": [
  { "label": "Instagram", "url": "https://instagram.com/...." }
]
```

Os endereços entram nos dados estruturados (`sameAs`), o que informa ao Google que esses
perfis são da mesma empresa. Só coloque perfis que existem.

## Regras que valem para o site

- Títulos até 60 caracteres. Na home, “Prospect” na frente; nas páginas de serviço, a
  palavra-chave na frente e “| Prospect” no fim. Descrições de 70 a 160.
- As páginas de `servicos/` (serviços, segmentos e a página de Valparaíso de Goiás) são
  geradas por `seo/gerar-paginas.mjs`. Para mudar um texto, edite esse arquivo e rode
  `npm run seo:paginas`; não edite o HTML na mão, porque ele é sobrescrito. Uma página nova
  entra sozinha no build e no sitemap; o link no rodapé da home fica em `servicePages`
  (`src/i18n.tsx`).
- O visual das páginas de `servicos/` vem de `src/styles/subpage.css` (mesmo tema da home) e
  as animações, o 3D, o menu e o rodapé vêm de `src/subpage.tsx`. O texto fica no HTML.
- Cada página importante tem um endereço próprio, um canonical e uma única manchete (H1).
- Mudou um endereço? Redirecione (301) em vez de deixar o antigo responder.
- Nunca preencha dados da empresa com valores inventados (e-mail, endereço, prazos, preço).
  O próprio `README.md` do projeto explica isso.
- Ao adotar ferramenta de medição, atualize a política de privacidade e a CSP em `vercel.json`.

## Alterações técnicas feitas no código

- `index.html`: título, `robots`, dados estruturados em `@graph` (Organization e WebSite).
- `vite.config.ts`: canonical e Open Graph absolutos; sitemap com `hreflang`; meta tags de
  verificação; `/en` gerado a partir da home.
- `vercel.json`: `www` redireciona para o domínio principal; cabeçalhos de segurança.
- `privacidade.html`: canonical, título, descrição e Open Graph próprios.
- `site.config.json`: `siteUrl`, `social`, `verification`.
