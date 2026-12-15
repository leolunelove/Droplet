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
assert.ok(html.includes('Paste link') && html.includes('Quick Save in Menu Bar') && !html.includes('drop videos here'))
assert.ok(!html.includes('type="file"'))
assert.ok(html.includes('Droplet'))

const downloads = join(root, 'downloads')
const manifest = JSON.parse(readFileSync(join(downloads, 'release.json')))
assert.equal(manifest.version,'1.2.0')
assert.equal(manifest.build,8)
assert.equal(manifest.file,'Droplet-1.2.0-arm64.zip')
assert.ok(html.includes(manifest.version) && html.includes('Paste a link'))
assert.ok(script.includes('droplet://video/') && script.includes(manifest.sha256))
const zip=process.argv[2]?readFileSync(process.argv[2]):null
const hash=createHash('sha256')
let offset=0
for (const [i,part] of manifest.parts.entries()) {
  assert.equal(part.name,'droplet-1.2.0-8-0'+i+'.bin')
  const data=zip?zip.subarray(offset,offset+part.size):readFileSync(join(downloads,part.name))
  assert.equal(data.length,part.size)
  assert.equal(createHash('sha256').update(data).digest('hex'),part.sha256)
  hash.update(data)
  offset+=part.size
}
assert.equal(offset,manifest.size)
assert.equal(hash.digest('hex'),manifest.sha256)
console.log('Links, assets, release manifest and ZIP verified.')
for(const size of ['1920x1080','1080x1920']){
  checkLink('docs/Droplet-'+manifest.version+'-'+size+'-60fps.mp4')
}
assert.ok(script.includes('docs/Droplet-'+manifest.version+'-'))
assert.ok(html.includes('app.js?v='+manifest.version))
assert.ok(html.includes('style.css?v='+manifest.version))
assert.ok(script.includes('release.size!=='+manifest.size))
assert.ok(script.includes('release.build!=='+manifest.build))
