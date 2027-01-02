// Stops a deployment that would end in a loop: with CONNECT_OLD_HOSTS on try or redirect, connect.minekube.com sends its
// pages to minekube.com, and as long as minekube.com is not this Worker's, the site there sends some of them back. The
// value is a repository variable, so without this the next deployment of anybody, a bot included, would start the loop.
const stage = process.env.CONNECT_OLD_HOSTS || 'serve'
if (stage !== 'serve' && process.env.CONNECT_DOCS_TARGET !== 'canary') {
  const { status, headers } = await fetch('https://minekube.com/gate/', { redirect: 'manual', signal: AbortSignal.timeout(20_000) })
  const location = headers.get('location')
  if (location && new URL(location, 'https://minekube.com').hostname === 'connect.minekube.com') {
    console.error(`::error::CONNECT_OLD_HOSTS is "${stage}", but minekube.com is not served by this Worker yet: https://minekube.com/gate/ answers ${status} to ${location}. Move the route minekube.com/* first, or set the variable to serve.`)
    process.exit(1)
  }
}
console.log(`The old hosts can be deployed in the stage "${stage}".`)
