# Análise de SEO: prospectwork.com.br

Data: 03/12/2026. Medido no site publicado (antes destas mudanças) e em buscas no Google e
na web. Os números de posição e de cliques ainda não existem: vêm do Google Search Console
(ver [README](README.md)).

## Resposta curta

- **Hoje o site não aparece nas buscas.** Pesquisei “prospectwork.com.br”, “Prospect
  estúdio digital” e “Prospect estúdio digital Brasília”: nenhum resultado é do seu site.
  Provavelmente o domínio ainda não foi indexado. O Search Console confirma isso em minutos.
- **“Prospect” sozinho é um nome muito disputado.** Há várias empresas, marcas e produtos com
  esse nome, então nenhum site consegue prometer o primeiro lugar para essa palavra. O que
  dá para fazer é ser o primeiro resultado para **“prospectwork”** e **“Prospect estúdio
  digital”** em semanas, e ir ganhando força para “Prospect” sozinho ao longo de meses, com
  sinais de marca (ver seção 3).
- **O site tem bases boas e três erros técnicos reais**, corrigidos neste pacote (seção 2).

## 1. O que já está bom

- HTTPS em vigor; http redireciona para https.
- Página de erro 404 de verdade (responde 404, não 200).
- `robots.txt` liberando o site e apontando para o sitemap.
- `sitemap.xml` com as três páginas.
- Idioma declarado (`pt-BR`) e versão em inglês em `/en`, com `hreflang` nos dois sentidos.
- Canonical correto na home e em `/en`.
- Meta description de 120 caracteres, dentro do ideal.
- Imagem de compartilhamento 1200×630 (Open Graph e Twitter).
- Dados estruturados (`Organization`) válidos.
- Nenhum `noindex` nas páginas que devem aparecer.

## 2. Problemas encontrados

| Prioridade | Problema | Situação antes | O que foi feito |
| --- | --- | --- | --- |
| Alta | `www.prospectwork.com.br` responde 200 em vez de redirecionar. O mesmo site existe em dois endereços, e o Google pode indexar os dois e dividir a força entre eles. | Erro | Redirecionamento permanente de `www` para o domínio principal em `vercel.json`. |
| Média | Título da home com 78 caracteres. O Google mostra cerca de 60; a parte que se perde é justamente a descrição do negócio. `/en` tinha 79. | Aviso | Títulos novos, com a marca na frente: “Prospect — Estúdio digital de sites e identidade visual” (55 caracteres) e “Prospect — Digital studio for websites and visual identity” (58). |
| Média | Página de privacidade sem canonical, com título curto (22 caracteres), descrição curta e sem dados para compartilhamento. | Erro | Canonical, título, descrição e tags Open Graph próprios. |
| Média | Dados estruturados só descrevem a empresa; o site não se descreve como site, nem em que idioma está. | Aviso | `WebSite` acrescentado ao `Organization`, com idiomas, e os dois ligados pelo mesmo identificador. |
| Baixa | Sitemap sem as relações entre as versões em português e inglês. | — | Relações `hreflang` dentro do sitemap. |
| Alta, depende de você | Domínio sem Search Console, sem perfil de empresa no Google e sem redes sociais ligadas ao site. Sem isso o Google tem pouca prova de que “Prospect” é este estúdio. | — | Campos prontos: código de verificação e redes sociais em `site.config.json`. Falta a sua ação (seção 4). |

## 3. Sinais de marca: como o Google decide quem aparece para “Prospect”

Para a busca pelo nome, o Google junta:

1. **O próprio site**: título com a marca, `Organization` e `WebSite` (feito).
2. **Perfis com o mesmo nome e o mesmo link**: Instagram, LinkedIn, Behance, TikTok, perfil
   de empresa no Google, Facebook. Cada um apontando para `prospectwork.com.br`, com o nome
   escrito igual em todos. Os links de volta entram no `sameAs` dos dados estruturados assim
   que você preencher `social`.
3. **Menções e links de terceiros**: o Behance, o LinkedIn e diretórios de empresas com o
   link do site. Quanto mais gente e lugares confiáveis falam da Prospect com esse endereço,
   mais forte fica o sinal.
4. **Comportamento de quem busca**: quem pesquisa “Prospect” e clica no seu site, e não em
   outro, empurra o site para cima. Isso depende de a marca já ser conhecida, por isso é o
   último item a amadurecer.

Expectativa realista: “prospectwork” e “Prospect estúdio digital” devem ir para o primeiro
lugar primeiro. “Prospect” sozinho vai levar meses e depende dos itens 2 a 4.

## 4. O que só você pode fazer

Ordem sugerida, da mais urgente para a menos:

1. **Publicar este pacote** (ver seção 5) e confirmar que o `www` redireciona.
2. **Google Search Console**: criar propriedade do domínio, verificar por DNS (o
   procedimento está no README), enviar o sitemap e pedir indexação de `/` e `/en`.
   Depois, copiar o código de verificação para `site.config.json` em
   `verification.google`, publicar de novo.
3. **Perfil da empresa no Google** (Google Business Profile): nome “Prospect”, site, WhatsApp e
   categoria. Pode pedir endereço ou área de atendimento.
4. **Redes sociais**: preencher `social` em `site.config.json` com os perfis que existem
   (nunca com links inventados). O site passa a informar esses perfis aos buscadores.
5. **Nome completo**: se a marca também usa “Prospect Work” ou outro nome, diga qual, e eu
   acrescento como `alternateName` nos dados estruturados.
6. **Ferramenta de medição**: escolher uma (Google Analytics 4, por exemplo). Só então o site
   ganha análise de visitas; isso muda a política de privacidade e a CSP.

## 5. Roteiro

**Agora (esta semana)**

- Publicar as mudanças deste pacote (ainda não foram para o ar).
- Rodar `npm run seo:audit` depois da publicação e conferir que não há erros.
- Itens 1 a 4 da seção 4.

**Próximas 4 semanas**

- Páginas próprias por serviço (`/sites`, `/identidade-visual`, `/anuncios` etc.), com
  texto e títulos que tragam a palavra-chave do serviço. Hoje tudo está em uma única página.
  Os textos são de vocês: eu monto a estrutura e preparo a versão para aprovação.
- Um trabalho real com nome do cliente e resultado; hoje os trabalhos são conceitos.
- Desempenho no celular: a nota do Lighthouse está em 60, com o carregamento da cena 3D
  pesando. Vale medir de novo depois das mudanças.

**Depois**

- Acompanhar as consultas no Search Console todo mês e ajustar os títulos com menos cliques
  e boa posição (ver checklist).
- Ampliar menções: Behance, LinkedIn, diretórios de empresas e parceiros.

## 6. Um ponto de texto

A única manchete da página (H1) é “Não sabe por onde começar? A gente ajuda.” Ela é boa para
o visitante, mas não diz o que a empresa faz. Os termos de busca estão no texto de apoio
(“criação, identidade visual, site, marketing e anúncios”). Se quiser que a manchete também
puxe busca, dá para trocar por algo como “Estúdio de sites e identidade visual”. Isso muda o
que o visitante lê, então fica como decisão sua.

## Fontes

- Consultas feitas em 03/12/2026: “prospectwork.com.br Prospect estúdio digital” e “Prospect
  estúdio digital Brasília sites identidade visual”. Nenhum resultado apontou para o site.
- Auditoria automatizada: [linha de base](reports/2026-12-03-linha-de-base.md).
