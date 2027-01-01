// How many people are in our Discord and how many stars Gate has on GitHub, for the end of its landing page.
// Read once per build, like the releases (release.ts): a number that can't be read is left out, never an old one.
// The stars come from the public page of the repository, as the GitHub API allows only 60 requests an hour per address.
// GitHub rounds them there: 1100 are "1.1k".
import {discordLink} from './shared'

// what discordLink leads to
const discordInvite = '6vMDqWE'

const read = async (what: string, url: string, find: (body: string) => unknown) => {
  try {
    const r = await fetch(url, {signal: AbortSignal.timeout(10_000)})
    const n = r.ok ? Number(find(await r.text())) : 0
    if (Number.isInteger(n) && n > 0) return n
  } catch {}
  console.warn(`[community] could not read the number of ${what}; the page leaves it out`)
  return undefined
}

const [members, stars] = await Promise.all([
  read('Discord members', `https://discord.com/api/v10/invites/${discordInvite}?with_counts=true`, (body) => JSON.parse(body).approximate_member_count),
  read('GitHub stars', 'https://github.com/minekube/gate', (body) => body.match(/"stargazerCount":(\d+)/)?.[1]),
])

export const community = [
  members && {value: members.toLocaleString('en-US'), text: 'members on Discord', href: discordLink},
  stars && {value: stars < 1000 ? String(stars) : `${(stars / 1000).toFixed(1).replace(/\.0$/, '')}k`, text: 'stars on GitHub', href: 'https://github.com/minekube/gate/stargazers'},
].filter((n) => !!n)
