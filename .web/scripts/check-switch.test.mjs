import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSwitch } from './check-switch.mjs'

const to = (location, status = 302) => () => new Response(null, { status, headers: { location } })
const ours = () => new Response('<link rel="canonical" href="https://minekube.com/gate/"/>')
const fails = (code) => () => { throw new TypeError('fetch failed', { cause: { code } }) }
/** Asks with these answers, one after the other, the last one again and again. */
async function check(stage, ...answers) {
  let asked = 0
  const fetch = async () => answers[Math.min(asked++, answers.length - 1)]()
  return { ...(await checkSwitch(stage, { fetch, pause: 0 })), asked }
}

test('serve never asks: it can not start a loop', async () => {
  assert.deepEqual(await check('serve', to('https://connect.minekube.com/gate/')), { ok: true, asked: 0 })
})

for (const stage of ['try', 'redirect']) {
  test(`${stage} is refused as long as minekube.com leads to connect.minekube.com`, async () => {
    for (const status of [301, 302, 307]) {
      const { ok, message, asked } = await check(stage, to('https://connect.minekube.com/gate/', status))
      assert.equal(ok, false)
      assert.equal(asked, 1)
      assert.match(message, /would redirect to each other/)
    }
  })

  test(`${stage} is deployed without a word when minekube.com is this site`, async () => {
    assert.deepEqual(await check(stage, ours), { ok: true, asked: 1 })
  })
}

for (const [name, answer, seen] of [
  ['no network', fails('ECONNRESET'), /ECONNRESET/],
  ['no name', fails('ENOTFOUND'), /ENOTFOUND/],
  ['a timeout', () => { throw new DOMException('aborted', 'TimeoutError') }, /TimeoutError/],
  ['403', () => new Response('no', { status: 403 }), /403/],
  ['500', () => new Response('no', { status: 500 }), /500/],
  ['503', () => new Response('no', { status: 503 }), /503/],
  ['a redirect to a login page', to('https://login.example.com/access?token=secret'), /302 to https:\/\/login\.example\.com\/access,/],
  ['a login page', () => new Response('<form>Log in</form>'), /200 with another page/],
]) {
  test(`${name}: asks three times, warns and goes on`, async () => {
    const { ok, message, asked } = await check('redirect', answer)
    assert.equal(ok, true)
    assert.equal(asked, 3)
    assert.match(message, seen)
    assert.doesNotMatch(message, /secret/)
  })
}

test('one bad answer does not count when the next one is clear', async () => {
  assert.deepEqual(await check('try', fails('ECONNRESET'), ours), { ok: true, asked: 2 })
  assert.equal((await check('try', () => new Response('', { status: 503 }), to('https://connect.minekube.com/gate/'))).ok, false)
})
