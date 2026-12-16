import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = dirname(fileURLToPath(import.meta.url))
const dataDir = join(root, '..', 'src', 'data')

function load(name) {
  return JSON.parse(readFileSync(join(dataDir, name), 'utf8'))
}

const festivals = load('festivals.json')
const editions = load('editions.json')
const artists = load('artists.json')

const errors = []
const slugRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function push(cond, msg) {
  if (!cond) errors.push(msg)
}

const festivalSlugs = new Set()
for (const f of festivals) {
  push(typeof f.slug === 'string' && slugRe.test(f.slug), `festival: invalid slug "${f.slug}"`)
  push(typeof f.name === 'string' && f.name.trim().length > 0, `festival ${f.slug}: missing name`)
  push(typeof f.city === 'string' && f.city.trim().length > 0, `festival ${f.slug}: missing city`)
  push(f.country === 'ES', `festival ${f.slug}: country must be ES`)
  push(!festivalSlugs.has(f.slug), `festival: duplicate slug "${f.slug}"`)
  festivalSlugs.add(f.slug)
}

const artistSlugs = new Set()
for (const a of artists) {
  push(typeof a.slug === 'string' && slugRe.test(a.slug), `artist: invalid slug "${a.slug}"`)
  push(typeof a.name === 'string' && a.name.trim().length > 0, `artist ${a.slug}: missing name`)
  push(!artistSlugs.has(a.slug), `artist: duplicate slug "${a.slug}"`)
  artistSlugs.add(a.slug)
}

const editionKeys = new Set()
for (const e of editions) {
  const label = `edition ${e.festivalSlug} ${e.year}`
  push(festivalSlugs.has(e.festivalSlug), `edition: unknown festival "${e.festivalSlug}"`)
  push(Number.isInteger(e.year) && e.year >= 1990 && e.year <= 2100, `${label}: bad year`)
  push(Array.isArray(e.artistSlugs) && e.artistSlugs.length > 0, `${label}: empty artists`)
  push(typeof e.sourceUrl === 'string' && /^https?:\/\//.test(e.sourceUrl), `${label}: bad sourceUrl`)
  push(e.notes === undefined || typeof e.notes === 'string', `${label}: notes must be string`)
  const key = `${e.festivalSlug}:${e.year}`
  push(!editionKeys.has(key), `${label}: duplicate edition`)
  editionKeys.add(key)

  const seen = new Set()
  for (const s of e.artistSlugs || []) {
    push(artistSlugs.has(s), `${label}: unknown artist "${s}"`)
    push(!seen.has(s), `${label}: duplicate artist "${s}"`)
    seen.add(s)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`data valid (${festivals.length} festivals, ${editions.length} editions, ${artists.length} artists)`)
