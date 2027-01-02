// Stops a deployment that would end in a loop: with CONNECT_OLD_HOSTS on try or redirect, connect.minekube.com sends its
// pages to minekube.com, and as long as minekube.com is not this Worker's, the site there sends some of them back. The
// value is a repository variable, so without this the next deployment of anybody, a bot included, would start the loop.
// Only an answer that leads to connect.minekube.com stops it. When minekube.com can't be asked, or answers something else,
// that is a warning: a changelog entry must not wait for it.
const page = 'https://minekube.com/gate/'

async function ask(fetch) {
  try {
    const response = await fetch(page, { redirect: 'manual', signal: AbortSignal.timeout(10_000) })
    const location = response.headers.get('location')
    if (location) {
      const { hostname, origin, pathname } = new URL(location, page)
      // without the query, which a login page may fill with things that don't belong in a public log
      return { loop: hostname === 'connect.minekube.com', seen: `${response.status} to ${origin}${pathname}` }
    }
    const ours = response.status === 200 && (await response.text()).includes(`<link rel="canonical" href="${page}"`)
    return { ours, seen: ours ? '200' : `${response.status} with another page` }
  } catch (error) {
    return { seen: error.cause?.code ?? error.name }
  }
}

/** Whether the old hosts may be deployed in a stage, and what there is to say about it. */
export async function checkSwitch(stage, { fetch = globalThis.fetch, pause = 3000 } = {}) {
  if (stage === 'serve') return { ok: true }
  let answer
  for (let attempt = 1; attempt <= 3; attempt++) {
    answer = await ask(fetch)
    if (answer.ours) return { ok: true }
    if (answer.loop) {
      return { ok: false, message: `CONNECT_OLD_HOSTS is "${stage}", but minekube.com is not served by this Worker: ${page} answers ${answer.seen}, and the two hosts would redirect to each other. Point the route minekube.com/* to this Worker first, or set the variable to serve.` }
    }
    if (attempt < 3) await new Promise((done) => setTimeout(done, pause))
  }
  return { ok: true, message: `Could not see whether minekube.com is served by this Worker: ${page} answered ${answer.seen}, three times. Deploying the stage "${stage}" anyway. Check that connect.minekube.com and minekube.com don't redirect to each other.` }
}

if (import.meta.main) {
  const stage = process.env.CONNECT_DOCS_TARGET === 'canary' ? 'serve' : process.env.CONNECT_OLD_HOSTS || 'serve'
  const { ok, message } = await checkSwitch(stage)
  if (message) console.log(`::${ok ? 'warning' : 'error'}::${message}`)
  if (ok) console.log('The Worker can be deployed.')
  else process.exitCode = 1
}
