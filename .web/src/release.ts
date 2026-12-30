// The download buttons of all products (ConnectorDownload.astro, the Downloads pages) read the latest release here,
// once per build, so visitors' browsers make no GitHub request. If GitHub cannot be reached during the build, the
// version and the file sizes are simply left out.
// They come from the public release pages rather than the GitHub API, which allows only 60 requests an hour per
// address: the latest release redirects to its tag, and each file's download answers with its size.

export type Platform = {
  name: string
  icon: string
  /** the file of the release, empty for a platform that has none */
  file: string
  /** the button of a platform without a file */
  action?: {text: string; meta: string; href: string; external?: boolean}
  /** its button already opens the guide, so the link of the product next to it is left out */
  guide?: boolean
  /** a small label in the tab */
  tag?: string
  /** what to do after the download, as HTML */
  hint: string
  links: [string, string][]
}

export type Product = {
  platforms: Platform[]
  releaseUrl: string
  fileMeta: (file: string, sep?: string) => string
  /** the link next to the button */
  next: {text: string; href: string}
}

export async function readRelease(name: string, repo: string, releaseUrl: string, files: string[]) {
  let version = ''
  const sizes: Record<string, number> = {}
  try {
    const r = await fetch(`https://github.com/${repo}/releases/latest`, {method: 'HEAD', redirect: 'manual'})
    version = (r.headers.get('location') ?? '').match(/\/tag\/v?([^/]+)$/)?.[1] ?? ''
  } catch {}
  await Promise.all(
    files.map(async (file) => {
      try {
        const r = await fetch(`${releaseUrl}/${file}`, {method: 'HEAD'})
        const n = Number(r.headers.get('content-length'))
        if (r.ok && n > 0) sizes[file] = n
      } catch {}
    }),
  )

  // Say so in the build log when a lookup failed, so a button without its version or size never ships unnoticed.
  const missing = [!version && 'version', ...files.filter((f) => !sizes[f]).map((f) => `size of ${f}`)].filter(Boolean)
  if (missing.length) console.warn(`[${name}] could not read the latest release (${missing.join(', ')}); the download buttons leave it out`)

  // "59 MB" or "48 KB", as GitHub lists release assets (1 MB = 1024 KB); empty when the size is unknown.
  const fileSize = (file: string) => {
    const n = sizes[file]
    return !n ? '' : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${Math.round(n / 1048576)} MB`
  }
  // "v0.16.0 · 59 MB" for a release file (or with another separator, e.g. for a screen-reader label); empty parts are left out.
  const fileMeta = (file: string, sep = ' · ') => [version && `v${version}`, fileSize(file)].filter(Boolean).join(sep)
  return {version, fileSize, fileMeta}
}
