// Markdown copy of a post, written next to its HTML page as /blog/<slug>.md.
//
// AI answer engines (ChatGPT search, Perplexity, Claude, Copilot) read plain text
// far more reliably than a React page, and competitors that get cited for our
// topics publish a .md twin of every article. The page links to it with
// <link rel="alternate" type="text/markdown">. The canonical stays the HTML page.
//
// Used by both scripts/prerender.mjs (full build) and scripts/revalidate.mjs
// (on-publish refresh), so a refreshed post matches a full build.

import { SITE_URL } from './pages.mjs'

const ORIGIN = 'https://lesser.tax'
const SANITY_IMAGES = 'https://cdn.sanity.io/images/1mxaoto5/production'

/** Public URL of a post's Markdown copy. */
export const markdownUrl = (slug) => `${SITE_URL}/${slug}.md`

// Copy rule shared with the site: no em-dash in user-facing text.
const clean = (s) => String(s ?? '').replace(/\s*—\s*/g, ', ')

function absolute(href) {
  if (!href) return href
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href
  if (href.startsWith('/')) return ORIGIN + href
  return href
}

function imageSrc(ref) {
  // image-<id>-<w>x<h>-<ext>  ->  <id>-<w>x<h>.<ext>
  const m = /^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/.exec(ref || '')
  return m ? `${SANITY_IMAGES}/${m[1]}-${m[2]}.${m[3]}` : null
}

const escapeCell = (s) => clean(s).replace(/\|/g, '\\|').replace(/\n+/g, ' ')

function spans(block) {
  const defs = Object.fromEntries((block.markDefs || []).map((d) => [d._key, d]))
  return (block.children || [])
    .map((c) => {
      let t = clean(c.text)
      if (!t) return ''
      const marks = c.marks || []
      // Keep leading/trailing spaces outside the emphasis markers.
      const lead = t.match(/^\s*/)[0]
      const trail = t.match(/\s*$/)[0]
      let core = t.trim()
      if (!core) return t
      if (marks.includes('code')) core = '`' + core + '`'
      if (marks.includes('em')) core = `*${core}*`
      if (marks.includes('strong')) core = `**${core}**`
      const link = marks.map((m) => defs[m]).find((d) => d && d.href)
      if (link) core = `[${core}](${absolute(link.href)})`
      return lead + core + trail
    })
    .join('')
}

function bodyToMarkdown(body = []) {
  const out = []
  let listCounter = 0
  let prevList = null
  for (const b of body) {
    if (b._type === 'block') {
      const text = spans(b).trim()
      if (b.listItem) {
        const indent = '  '.repeat(Math.max(0, (b.level || 1) - 1))
        if (b.listItem === 'number') {
          listCounter = prevList === 'number' ? listCounter + 1 : 1
          out.push(`${indent}${listCounter}. ${text}`)
        } else {
          out.push(`${indent}- ${text}`)
        }
        prevList = b.listItem
        continue
      }
      if (prevList) out.push('')
      prevList = null
      if (!text) continue
      const style = b.style || 'normal'
      if (/^h[1-6]$/.test(style)) {
        // The post title is the only h1, so body headings start at ##.
        const level = Math.max(2, Number(style[1]))
        out.push(`${'#'.repeat(level)} ${text}`, '')
      } else if (style === 'blockquote') {
        out.push(`> ${text}`, '')
      } else {
        out.push(text, '')
      }
      continue
    }
    if (prevList) out.push('')
    prevList = null
    if (b._type === 'comparisonTable') {
      const headers = b.headers || []
      const rows = (b.rows || []).map((r) => r.cells || [])
      const width = Math.max(headers.length, ...rows.map((r) => r.length))
      if (!width) continue
      const pad = (r) => Array.from({ length: width }, (_, i) => escapeCell(r[i] ?? ''))
      out.push(`| ${pad(headers).join(' | ')} |`, `| ${Array(width).fill('---').join(' | ')} |`)
      for (const r of rows) out.push(`| ${pad(r).join(' | ')} |`)
      out.push('')
    } else if (b._type === 'image') {
      const src = imageSrc(b.asset?._ref)
      if (src && b.alt) out.push(`![${clean(b.alt)}](${src})`, '')
      if (b.caption) out.push(`*${clean(b.caption)}*`, '')
    }
    // Other embeds (video, CTA widgets) have no useful text form: skipped.
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** Full Markdown document for one post (as returned by fetchPost). */
export function postToMarkdown(post) {
  const page = `${SITE_URL}/${post.slug}`
  const updated = (post._updatedAt || post.publishedAt || '').slice(0, 10)
  const published = (post.publishedAt || '').slice(0, 10)
  const lines = [
    `# ${clean(post.title)}`,
    '',
    post.excerpt ? `> ${clean(post.excerpt)}` : null,
    post.excerpt ? '' : null,
    `- Source: ${page}`,
    `- Publisher: Lesser Tax (${ORIGIN})`,
    post.author?.name ? `- Author: ${clean(post.author.name)}` : null,
    post.reviewedBy ? `- Reviewed by: ${clean(post.reviewedBy)}` : null,
    post.category?.title ? `- Topic: ${clean(post.category.title)}` : null,
    published ? `- Published: ${published}` : null,
    updated ? `- Last updated: ${updated}` : null,
    '',
    bodyToMarkdown(post.body),
  ].filter((l) => l !== null)

  const steps = post.howTo?.steps?.filter((s) => s?.text) || []
  if (steps.length) {
    lines.push('', `## ${clean(post.howTo.name || 'Step by step')}`, '')
    steps.forEach((s, i) => lines.push(`${i + 1}. **${clean(s.name)}**: ${clean(s.text)}`))
  }

  const faq = post.faq?.filter((f) => f?.question && f?.answer) || []
  if (faq.length) {
    lines.push('', '## Frequently asked questions', '')
    for (const f of faq) lines.push(`### ${clean(f.question)}`, '', clean(f.answer), '')
  }

  lines.push(
    '',
    '---',
    '',
    `Lesser Tax helps NRIs and Indian-Americans with US and India tax filing, Indian passport and OCI paperwork, and US tech equity taxes. Plans: ${ORIGIN}/nris. Free Indian passport form tools: ${ORIGIN}/tools/indian-passport-forms.`,
    '',
    `This is a plain-text copy of ${page}. General information, not personal tax or legal advice.`,
    ''
  )
  return lines.join('\n').replace(/\n{3,}/g, '\n\n')
}
