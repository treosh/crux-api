// usage: CRUX_KEY='...' node --test

import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { promisify } from 'node:util'
import { createQueryRecord, createQueryHistoryRecord, normalizeUrl } from '../src/index.js'

const key = process.env.CRUX_KEY || 'no-key'

test('createQueryRecord', async () => {
  const queryRecord = createQueryRecord({ key })
  const json1 = await queryRecord({
    url: 'https://github.com/',
    formFactor: 'DESKTOP',
    metrics: ['cumulative_layout_shift'],
  })

  assert.equal(json1?.record.key.url, 'https://github.com/')
  assert.equal(json1?.record.key.formFactor, 'DESKTOP')
  assert.equal(Object.keys(json1?.record.metrics ?? {}).length, 1)
})

test('createQueryHistoryRecord', async () => {
  const queryHistory = createQueryHistoryRecord({ key })
  const json1 = await queryHistory({
    url: 'https://github.com/',
    formFactor: 'DESKTOP',
    metrics: ['cumulative_layout_shift'],
    collectionPeriodCount: 20,
  })

  assert.equal(json1?.record.key.url, 'https://github.com/')
  assert.equal(json1?.record.key.formFactor, 'DESKTOP')
  assert.equal(Object.keys(json1?.record.metrics ?? {}).length, 1)
  assert.equal(json1?.record.collectionPeriods.length, 20)
  assert.equal(json1?.record.metrics.cumulative_layout_shift?.histogramTimeseries.length, 3)
  assert.equal(json1?.record.metrics.cumulative_layout_shift?.histogramTimeseries[0]?.densities.length, 20)
})

// The site has soft navigations and ads, so Google returns every metric for it.
test('every metric that Google returns has its type', async () => {
  const json = await createQueryRecord({ key })({ origin: 'https://www.nytimes.com' })
  const metrics = json?.record.metrics ?? {}
  const types = readFileSync(new URL('../types/index.d.ts', import.meta.url), 'utf8')
  assert.deepEqual(
    Object.keys(metrics).filter((name) => !types.includes(` ${name}?: `)),
    [],
  )
  assert.equal(typeof metrics.navigation_types?.fractions.navigate, 'number')
  assert.equal(typeof metrics.largest_contentful_paint_resource_type?.fractions.image, 'number')
  assert.equal(typeof metrics.experimental_navigation_types_with_softnavs?.fractions.soft_navigate, 'number')
  assert.equal(typeof metrics.experimental_ad_count?.percentiles.p75, 'string')
  assert.equal(typeof metrics.experimental_ad_density?.percentiles.p75, 'number')
})

test('the examples of the README run', async () => {
  const root = new URL('..', import.meta.url)
  const readme = readFileSync(new URL('README.md', root), 'utf8')
  const examples = [...readme.matchAll(/```js\n(.+?)```/gs)].map(([, code]) => code)
  const env = { ...process.env, CRUX_API_KEY: key }
  assert.equal(examples.length, 3)
  for (const code of examples) {
    const { stdout } = await promisify(execFile)('node', ['--input-type=module', '--eval', code], { cwd: root, env })
    assert.match(stdout, /\w/)
    assert.doesNotMatch(stdout, /undefined/)
  }
})

test('a missing key', async () => {
  // @ts-expect-error a key from an empty environment
  const queryRecord = createQueryRecord({ key: undefined })
  await assert.rejects(queryRecord({ url: 'https://github.com/marketplace?type=actions' }), {
    message: /https:\/\/treo\.sh\/sitespeed\/github\.com\/marketplace$/,
  })
  await assert.rejects(queryRecord({ origin: 'http://example.com' }), {
    message: /https:\/\/treo\.sh\/sitespeed\/example\.com$/,
  })
})

test('a key that your own fetch adds', async () => {
  const queryRecord = createQueryRecord({ key: '', fetch: (url, init) => fetch(url + key, init) })
  const json = await queryRecord({ origin: 'https://github.com' })
  assert.equal(json?.record.key.origin, 'https://github.com')
})

test('normalizeUrl', async () => {
  const queryRecord = createQueryRecord({ key })
  const urls = [
    ['https://www.gov.uk', 'https://www.gov.uk/'], // adds /
    ['https://www.hey.com/features/', 'https://www.hey.com/features/'], // no change, URL with /
    ['https://stripe.com/payments', 'https://stripe.com/payments'], // no change, URL without /
    ['https://github.com/marketplace?type=actions', 'https://github.com/marketplace'], // removes search params
  ]
  for (const [unnormalizedUrl, cruxUrl] of urls) {
    assert.equal(normalizeUrl(unnormalizedUrl), cruxUrl)
    const json = await queryRecord({ url: unnormalizedUrl })
    if (!json) throw new Error(`No JSON for ${unnormalizedUrl}`)
    assert.equal(json.record.key.url, cruxUrl)
  }
})
