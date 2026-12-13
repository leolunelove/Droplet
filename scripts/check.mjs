import { readFileSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = resolve('.')
const html = readFileSync(join(root, 'index.html'), 'utf8')
const script = readFileSync(join(root, 'app.js'), 'utf8')
const css = readFileSync(join(root, 'style.css'), 'utf8')
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
assert.equal(new Set(ids).size, ids.length, 'duplicate ID')
function checkLink(target) {
  if (target.startsWith('#')) {
    assert.ok(ids.includes(target.slice(1)), 'Missing anchor ' + target)
  } else if (!/^https?:/.test(target)) {
    assert.ok(statSync(join(root, target.split(/[?#]/)[0])).isFile(), 'Missing asset ' + target)
  }
}
for (const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) checkLink(url)
for (const [,url] of css.matchAll(/url\(([^)]+)\)/g)) checkLink(url)
assert.ok(html.includes('Drop videos here or choose files'))
assert.ok(!html.includes('type="file"'))
assert.ok(html.includes('Droplet'))

const downloads = join(root, 'downloads')
const manifest = JSON.parse(readFileSync(join(downloads, 'release.json')))
assert.equal(manifest.version,'1.0.3')
assert.equal(manifest.build,4)
assert.equal(manifest.file,'Droplet-1.0.3-arm64.zip')
assert.ok(html.includes('href="downloads/'+manifest.file+'"'))
assert.ok(html.includes(manifest.version) && html.includes('Paste a link'))
assert.ok(script.includes('uploadURL('))
const zip=readFileSync(join(downloads,manifest.file))
assert.equal(zip.length,manifest.size)
assert.equal(createHash('sha256').update(zip).digest('hex'),manifest.sha256)
console.log('Links, assets, release manifest and ZIP verified.')
