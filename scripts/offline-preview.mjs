import { readFile, readdir, writeFile } from 'node:fs/promises'

const dist = new URL('../preview-dist/', import.meta.url)
const assets = await readdir(new URL('assets/', dist))
const js = assets.find(name => name.endsWith('.js'))
const css = assets.find(name => name.endsWith('.css'))
if (assets.length !== 2 || !js || !css) {
  throw new Error('离线预览须将全部资源打包成一个脚本和一份样式表。请检查新增的资源或拆分的模块。')
}

const read = path => readFile(new URL(path, dist), 'utf8')
const [html, script, style, license, notices, dependencies] = await Promise.all([
  read('index.html'), read('assets/' + js), read('assets/' + css),
  read('../LICENSE'), read('../THIRD-PARTY.md'), read('.vite/license.md'),
])

// Use the tags emitted by Vite so the standalone and hosted versions share an entry point.
const scriptTag = html.match(/<script\b[^>]*\bsrc="[^"]+"[^>]*><\/script>/)?.[0]
const styleTag = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*>/)?.[0]
if (!scriptTag?.includes('src="./assets/' + js + '"') || !styleTag?.includes('href="./assets/' + css + '"')) {
  throw new Error('预览入口与构建资源不匹配。')
}

const licenses = [license, notices, dependencies].join('\n\n')
const licenseTag = '<script type="text/plain" id="licenses">\n' + licenses.replace(/<\/script/gi, '<\\/script') + '\n</script>'
const offline = html
  .replace(styleTag, () => '<style>\n' + style.replace(/<\/style/gi, '<\\/style') + '\n</style>')
  .replace(scriptTag, () => licenseTag + '\n<script type="module">\n' + script.replace(/<\/script/gi, '<\\/script') + '\n</script>')

await writeFile(new URL('Desktop-UI-Kit-Preview.html', dist), offline)
console.log('Offline preview: preview-dist/Desktop-UI-Kit-Preview.html')
