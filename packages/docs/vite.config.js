import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import xml from 'highlight.js/lib/languages/xml'
import javascript from 'highlight.js/lib/languages/javascript'
import bash from 'highlight.js/lib/languages/bash'
import { parse } from 'vue-docgen-api'

hljs.registerLanguage('html', xml)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('bash', bash)
const md = new MarkdownIt({
  highlight(code, language) {
    if (language === 'vue') language = 'html'
    return hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : ''
  }
})
md.renderer.rules.heading_open = (tokens, i) => {
  const id = tokens[i + 1].content.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
  return `<${tokens[i].tag} id="${id}">`
}

async function reference(dir, slug) {
  const files = readdirSync(dir).filter(file => file.endsWith('.vue') && !file.startsWith('_'))
  const result = []
  for (const file of files) {
    const { displayName, props, events, slots } = await parse(`${dir}/${file}`)
    result.push({ name: displayName, props, events, slots })
  }
  return result.sort((a, b) => Number(b.name === `d-${slug}`) - Number(a.name === `d-${slug}`))
}

// Compile repository examples as ordinary Vue SFCs, never as browser-side strings.
async function generate() {
  mkdirSync('.generated', { recursive: true })
  const pages = []
  for (const group of ['markdown', 'components', 'directives']) {
    const root = `../shards-vue/src/${group}`
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const slug = entry.name
      const dir = `${root}/${slug}`
      if (!readdirSync(dir).includes('README.md')) continue
      const path = group === 'markdown' ? slug : `${group}/${slug}`
      const label = slug.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase())
      const name = `${group}-${slug}`
      const text = readFileSync(`${dir}/README.md`, 'utf8')
      const sections = text.split(/^:::demo.*\n```html.*\n([\s\S]*?)^```\s*\n:::/gm)
      const imports = []
      const blocks = sections.map((section, i) => {
        if (i % 2 === 0) {
          if (/^:::demo/m.test(section)) throw new Error(`Malformed example in ${dir}`)
          return { html: md.render(section) }
        }
        const code = section.trim()
        const file = `${name}-${i}.vue`
        writeFileSync(`.generated/${file}`, code.startsWith('<template>') ? code : `<template>\n${code}\n</template>`)
        imports.push(`import Demo${i} from './${file}'`)
        const container = code.match(/container="\.([\w-]+)"/)?.[1]
        return { container, html: md.render('```html\n' + code + '\n```') }
      })
      const api = group === 'components' ? await reference(dir, slug) : []
      const demos = imports.map((_, i) => `${i * 2 + 1}: Demo${i * 2 + 1}`)
      writeFileSync(`.generated/${name}.js`, `${imports.join('\n')}
export const demos = {${demos}}
export const blocks = ${JSON.stringify(blocks)}
export const api = ${JSON.stringify(api)}`)
      pages.push({ group, label, path, name })
    }
  }
  writeFileSync('.generated/pages.json', JSON.stringify(pages))
  return pages
}

export default defineConfig(async () => {
  const pages = await generate()
  return {
    plugins: [vue(), {
      name: 'docs-routes',
      generateBundle: {
        order: 'post',
        handler(_, bundle) {
          for (const page of pages) {
            this.emitFile({ type: 'asset', fileName: `${page.path}/index.html`, source: bundle['index.html'].source })
          }
        }
      }
    }]
  }
})