import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const root = resolve('dist')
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
assert.equal(manifest.version, '1.0.2')
assert.equal(manifest.build, 3)
assert.equal(manifest.sha256, 'a6a82c3c4f032147a5341d496a753702dfe0951bd8eeb376ffb7be6cd7aa8aab')
assert.ok(script.includes(manifest.sha256))
assert.ok(html.includes(manifest.version))
assert.equal(manifest.parts.length, 2)
assert.equal(manifest.parts.reduce((sum, part) => sum + part.size, 0), manifest.size)
manifest.parts.forEach((part, i) => {
  assert.equal(part.name, 'droplet-' + manifest.version + '-' + manifest.build + '-' + String(i).padStart(2, '0') + '.bin')
  assert.ok(part.size > 0 && part.size < 25 * 1024 * 1024)
  assert.match(part.sha256, /^[a-f0-9]{64}$/)
})
console.log('Site links, artwork and release manifest passed.')
const files = readdirSync(downloads).filter(f => f !== 'release.json')
if (files.length || process.argv.includes('--require-download')) {
  assert.deepEqual(files.sort(), manifest.parts.map(part => part.name).sort(), 'Missing or unexpected release parts')
  const digest = createHash('sha256')
  for (const part of manifest.parts) {
    const bytes = readFileSync(join(downloads, part.name))
    assert.equal(bytes.length, part.size)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), part.sha256)
    digest.update(bytes)
  }
  assert.equal(digest.digest('hex'), manifest.sha256)
  console.log('All release parts and the assembled ZIP passed.')
} else {
  console.log('Private download files absent. Skipped binary verification.')
}
