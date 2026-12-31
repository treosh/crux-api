// The answers of Google that a test can't cause on purpose. No key and no network: node --test test/errors.js

import assert from 'node:assert/strict'
import test from 'node:test'
import { createQueryRecord, createQueryHistoryRecord } from '../src/index.js'

const origin = 'https://github.com'
const success = { record: { key: { origin }, metrics: {} } }
const quota = { code: 429, message: 'Quota exceeded', status: 'RESOURCE_EXHAUSTED' }

test('sends the options to the record and history APIs', async (t) => {
  const google = mockGoogle(t, [[200, success]])
  assert.deepEqual(await createQueryRecord({ key: 'k', fetch: google.fetch })({ origin, formFactor: 'PHONE' }), success)
  await createQueryHistoryRecord({ key: 'k', fetch: google.fetch })({ origin, collectionPeriodCount: 40 })

  const api = 'https://chromeuxreport.googleapis.com/v1/records'
  assert.deepEqual(google.calls, [
    [`${api}:queryRecord?key=k`, { method: 'POST', body: `{"origin":"${origin}","formFactor":"PHONE"}` }],
    [`${api}:queryHistoryRecord?key=k`, { method: 'POST', body: `{"origin":"${origin}","collectionPeriodCount":40}` }],
  ])
})

test('404 is null', async (t) => {
  const google = mockGoogle(t, [[404, { error: { code: 404, message: 'not found', status: 'NOT_FOUND' } }]])
  assert.equal(await createQueryRecord({ key: 'k', fetch: google.fetch })({ origin }), null)
  assert.equal(google.calls.length, 1)
})

test('429 and 503 are tried again', async (t) => {
  const google = mockGoogle(t, [[429, { error: quota }], [503], [200, success]])
  assert.deepEqual(await createQueryRecord({ key: 'k', fetch: google.fetch })({ origin }), success)
  assert.equal(google.calls.length, 3)
  assert.deepEqual(google.calls[2], google.calls[0])
})

test('429 throws after 20 retries, and the wait grows to a minute', async (t) => {
  t.mock.method(Math, 'random', () => 1)
  const google = mockGoogle(t, [[429, { error: quota }]])
  await assert.rejects(createQueryRecord({ key: 'k', fetch: google.fetch })({ origin }), {
    message: JSON.stringify(quota),
    code: 429,
    status: 'RESOURCE_EXHAUSTED',
  })
  assert.equal(google.calls.length, 21)
  assert.deepEqual(google.waits, [10_000, 20_000, 40_000, ...Array(17).fill(60_000)])
})

test('503 throws after 5 retries', async (t) => {
  const google = mockGoogle(t, [[503]])
  const query = createQueryRecord({ key: 'k', fetch: google.fetch })({ origin })
  await assert.rejects(query, { message: 'Invalid CrUX API status: 503', code: 503 })
  assert.equal(google.calls.length, 6)
})

test('other errors throw at once', async (t) => {
  const denied = { code: 403, message: 'Requests are blocked.', status: 'PERMISSION_DENIED' }
  const answers = /** @type {const} */ ([
    [[403, { error: denied }], { message: JSON.stringify(denied), code: 403, status: 'PERMISSION_DENIED' }],
    [[500], { message: 'Invalid CrUX API status: 500', code: 500 }],
    [[200, {}], { message: 'Invalid response: {}' }],
  ])
  for (const [answer, error] of answers) {
    const google = mockGoogle(t, [answer])
    await assert.rejects(createQueryRecord({ key: 'k', fetch: google.fetch })({ origin }), error)
    assert.equal(google.calls.length, 1)
  }
})

/**
 * A `fetch` that gives the answers in turn and repeats the last one, and a clock that doesn't wait.
 * An answer without a body is not JSON, as when Google's front end fails.
 *
 * @param {import('node:test').TestContext} t
 * @param {(readonly [status: number, body?: object])[]} answers
 */

function mockGoogle(t, answers) {
  const calls = /** @type {[string, object][]} */ ([])
  const waits = /** @type {number[]} */ ([])
  t.mock.method(globalThis, 'setTimeout', (/** @type {() => void} */ resolve, /** @type {number} */ ms) => {
    waits.push(ms)
    resolve()
  })
  return {
    calls,
    waits,
    /** @type {import('../src/index.js').Fetch} */
    fetch: async (url, init) => {
      const [status, body] = answers[Math.min(calls.length, answers.length - 1)]
      calls.push([url, init])
      return { status, json: async () => body ?? JSON.parse('<html>') }
    },
  }
}
