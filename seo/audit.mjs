#!/usr/bin/env node
// Auditoria de SEO do site publicado. Sem dependências: usa o fetch do Node 18+.
//
//   node seo/audit.mjs                     audita o siteUrl de site.config.json
//   node seo/audit.mjs https://outro.dominio   audita outro endereço (ex.: um preview)
//
// Confere o HTML estático, o que um robô vê sem executar JavaScript. Posições e cliques
// reais vêm do Google Search Console (ver seo/README.md).
// Grava o relatório em seo/reports/AAAA-MM-DD.md e sai com código 1 se houver erros.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const config = JSON.parse(readFileSync(join(here, '..', 'site.config.json'), 'utf8'))
const base = (process.argv[2] || config.siteUrl || '').replace(/\/$/, '')
if (!base) {
  console.error('Informe o endereço: node seo/audit.mjs https://seu-dominio')
  process.exit(1)
}
const site = new URL(base)
const UA = 'prospect-seo-audit/1.0'

/** @type {{ level: 'erro' | 'aviso' | 'ok' | 'info', area: string, msg: string }[]} */
const results = []
const add = (level, area, msg) => results.push({ level, area, msg })

async function get(url, { follow = false } = {}) {
  const started = performance.now()
  try {
    const res = await fetch(url, { redirect: follow ? 'follow' : 'manual', headers: { 'user-agent': UA } })
    const text = res.status === 200 ? await res.text() : ''
    return { status: res.status, location: res.headers.get('location') || '', type: res.headers.get('content-type') || '', text, ms: Math.round(performance.now() - started) }
  } catch (error) {
    return { status: 0, location: '', type: '', text: '', ms: 0, error: String(error.cause?.code || error.message) }
  }
}

/** Attributes of every tag with the given name, e.g. all <meta> tags as objects. */
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => {
    const attrs = {}
    for (const [, key, value] of tag.matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)) attrs[key.toLowerCase()] = value
    return attrs
  })
}
const metaContent = (html, key, value) => tags(html, 'meta').find((m) => m[key] === value)?.content
const titleOf = (html) => html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim()
const langOf = (html) => html.match(/<html\b[^>]*\blang="([^"]*)"/i)?.[1]

function checkPage(url, html) {
  const area = url.replace(base, '') || '/'

  const title = titleOf(html)
  if (!title) add('erro', area, 'sem <title>')
  else if (!title.includes('Prospect Work')) add('erro', area, `título sem a marca "Prospect Work": "${title}"`)
  else if (title.length > 60) add('aviso', area, `título com ${title.length} caracteres (o Google corta acima de ~60): "${title}"`)
  else if (title.length < 30) add('aviso', area, `título curto (${title.length} caracteres): "${title}"`)
  else add('ok', area, `título com ${title.length} caracteres`)

  const description = metaContent(html, 'name', 'description')
  if (!description) add('erro', area, 'sem meta description')
  else if (description.length < 70 || description.length > 160) add('aviso', area, `meta description com ${description.length} caracteres (ideal 70 a 160)`)
  else add('ok', area, `meta description com ${description.length} caracteres`)

  const canonical = tags(html, 'link').find((l) => l.rel === 'canonical')?.href
  if (!canonical) add('erro', area, 'sem canonical')
  else if (canonical !== url) add('aviso', area, `canonical aponta para ${canonical}, não para ${url}`)
  else add('ok', area, 'canonical correto')

  const lang = langOf(html)
  if (!lang) add('erro', area, '<html> sem atributo lang')
  else add('ok', area, `idioma declarado: ${lang}`)

  const robots = metaContent(html, 'name', 'robots') || ''
  if (/noindex/i.test(robots)) add('erro', area, `meta robots bloqueia a indexação: "${robots}"`)

  for (const [key, value] of [
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:image'],
    ['name', 'twitter:card'],
  ]) {
    if (!metaContent(html, key, value)) add('aviso', area, `falta ${value}`)
  }

  const scripts = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  if (!scripts.length) add('aviso', area, 'sem dados estruturados (JSON-LD)')
  for (const [, json] of scripts) {
    try {
      const data = JSON.parse(json)
      const types = (data['@graph'] ?? [data]).map((node) => node['@type']).join(', ')
      add('ok', area, `dados estruturados válidos: ${types}`)
    } catch {
      add('erro', area, 'JSON-LD inválido: o Google não lê esses dados')
    }
  }

  const h1 = (html.match(/<h1\b/gi) || []).length
  if (h1 === 0) add('info', area, 'nenhum <h1> no HTML inicial: o título da página nasce com o JavaScript, o Google lê, outros robôs podem não ler')
  else if (h1 > 1) add('aviso', area, `${h1} <h1> no HTML inicial (ideal: um)`)
}

async function main() {
  const day = new Date().toISOString().slice(0, 10)
  console.log(`Auditando ${base} em ${day}...`)

  // 1. a página inicial responde e é rápida
  const home = await get(`${base}/`)
  if (home.error) add('erro', 'geral', `não consegui acessar ${base}/: ${home.error}`)
  else if (home.status !== 200) add('erro', 'geral', `${base}/ respondeu ${home.status}`)
  else add(home.ms > 800 ? 'aviso' : 'ok', 'geral', `tempo de resposta do HTML: ${home.ms} ms (ideal abaixo de 800 ms)`)

  // 2. endereços sem duplicidade: http e www devem redirecionar para o endereço principal
  const httpUrl = `http://${site.host}/`
  const httpRes = await get(httpUrl)
  if (![301, 308].includes(httpRes.status) || !httpRes.location.startsWith(base)) add('erro', 'redirecionamento', `${httpUrl} deveria redirecionar (301/308) para ${base}/, respondeu ${httpRes.status}`)
  else add('ok', 'redirecionamento', 'http redireciona para https')

  if (!site.host.startsWith('www.')) {
    const wwwUrl = `https://www.${site.host}/`
    const wwwRes = await get(wwwUrl)
    if (wwwRes.status === 200) add('erro', 'redirecionamento', `${wwwUrl} responde 200 em vez de redirecionar: o mesmo site existe em dois endereços (conteúdo duplicado)`)
    else if (![301, 308].includes(wwwRes.status) || !wwwRes.location.startsWith(base)) add('aviso', 'redirecionamento', `${wwwUrl} respondeu ${wwwRes.status}`)
    else add('ok', 'redirecionamento', 'www redireciona para o endereço principal')
  }

  // 3. página de erro de verdade (404), não uma página "200" para tudo
  const missing = await get(`${base}/pagina-que-nao-existe-seo`)
  if (missing.status !== 404) add('erro', 'geral', `endereço inexistente respondeu ${missing.status} em vez de 404 (páginas vazias viram "soft 404")`)
  else add('ok', 'geral', 'endereço inexistente responde 404')

  // 4. robots.txt e sitemap
  const robots = await get(`${base}/robots.txt`)
  if (robots.status !== 200) add('erro', 'robots.txt', `respondeu ${robots.status}`)
  else {
    if (/^Disallow:\s*\/\s*$/m.test(robots.text)) add('erro', 'robots.txt', 'contém "Disallow: /", o que bloqueia o site inteiro')
    if (!/^Sitemap:/mi.test(robots.text)) add('aviso', 'robots.txt', 'não aponta para o sitemap')
    else add('ok', 'robots.txt', 'publicado e aponta para o sitemap')
  }

  const sitemap = await get(`${base}/sitemap.xml`)
  let locs = []
  if (sitemap.status !== 200) add('erro', 'sitemap.xml', `respondeu ${sitemap.status}`)
  else {
    locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
    add('ok', 'sitemap.xml', `${locs.length} endereços listados`)
  }
  for (const loc of locs) {
    if (!loc.startsWith(base)) add('erro', 'sitemap.xml', `${loc} está fora do domínio principal`)
    const res = await get(loc)
    if (res.status !== 200) add('erro', 'sitemap.xml', `${loc} listado no sitemap, mas responde ${res.status}`)
  }

  // 5. imagem de compartilhamento
  const og = await get(`${base}/og.png`)
  if (og.status !== 200 || !og.type.startsWith('image/')) add('aviso', 'og.png', `imagem de compartilhamento: resposta ${og.status}, tipo ${og.type || 'desconhecido'}`)
  else add('ok', 'og.png', 'imagem de compartilhamento disponível')

  // 6. cada página do sitemap, com o que o robô lê no HTML inicial
  for (const loc of locs.length ? locs : [`${base}/`]) {
    const res = await get(loc)
    if (res.status === 200) checkPage(loc, res.text)
  }

  // 7. hreflang: português e inglês apontam um para o outro
  const homeHtml = home.status === 200 ? home.text : ''
  const hreflang = tags(homeHtml, 'link').filter((l) => l.rel === 'alternate' && l.hreflang).map((l) => `${l.hreflang}=${l.href}`)
  if (hreflang.length) add('ok', 'hreflang', hreflang.join(' | '))
  else if (homeHtml) add('aviso', 'hreflang', 'a página inicial não declara versões em outro idioma')

  // ----- relatório -----
  const count = (level) => results.filter((r) => r.level === level).length
  const icon = { erro: '✖', aviso: '!', ok: '✔', info: 'i' }
  for (const r of results) console.log(`${icon[r.level]} [${r.area}] ${r.msg}`)
  console.log(`\nErros: ${count('erro')} · Avisos: ${count('aviso')} · OK: ${count('ok')}`)

  const lines = [
    `# Auditoria de SEO: ${base}`,
    '',
    `Data: ${day}. Gerada por \`node seo/audit.mjs\`. Confere o HTML inicial, sem JavaScript.`,
    '',
    `Erros: **${count('erro')}** · Avisos: **${count('aviso')}** · OK: **${count('ok')}**`,
    '',
    '| Situação | Área | Detalhe |',
    '| --- | --- | --- |',
    ...results.map((r) => `| ${r.level === 'erro' ? 'Erro' : r.level === 'aviso' ? 'Aviso' : r.level === 'ok' ? 'OK' : 'Info'} | ${r.area} | ${r.msg.replaceAll('|', '\\|')} |`),
    '',
  ]
  const dir = join(here, 'reports')
  mkdirSync(dir, { recursive: true })
  const file = join(dir, `${day}.md`)
  writeFileSync(file, lines.join('\n'))
  console.log(`Relatório salvo em ${file}`)

  process.exitCode = count('erro') ? 1 : 0
}

main()
