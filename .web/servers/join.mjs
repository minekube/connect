// The address of a server and the links that open it, for the Worker and for the script of the page.
//
// What opens what, read in the source or the documentation of each launcher in January 2027:
//   Lunar Client       lunarclient://play?serverAddress=...  starts the game and joins
//                      https://lunarclient.dev/deep-links/play
//   Prism Launcher 11  prismlauncher://import?url=...        asks, then adds an instance that joins when it is launched
//                      https://github.com/PrismLauncher/PrismLauncher/pull/4990
//   Modrinth App       opens .mrpack files; its links only know projects on Modrinth
//   Bedrock Edition    minecraft://connect and minecraft://?addExternalServer=...
//                      https://learn.microsoft.com/minecraft/creator/reference/content/deep-links
//     Tested with the real game (26.71.1): connect joins on Wi-Fi, whether the game was open or not. On mobile data it says
//     "Unable to connect" when the profile of the player blocks mobile data, because this link never asks. A server from the
//     list asks ("Play using data") and gets in. So both links are on the page, connect first.
// The Minecraft Launcher documents no link for a server. MultiMC and ATLauncher register no link at all.

export const bedrockPort = 19132
export const addressOf = (name) => `${name}.play.minekube.net`
export const pageOf = (name) => `/servers/${name}`

/** `origin` is the one of the page, because Prism Launcher downloads the file itself. */
export function linksOf(name, origin) {
  const address = addressOf(name)
  const file = `${pageOf(name)}/${name}`
  return {
    lunar: `lunarclient://play?serverAddress=${address}&utm_source=minekube.com&utm_medium=referral`,
    prism: `prismlauncher://import?url=${encodeURIComponent(`${origin}${file}.zip`)}`,
    modrinth: `${file}.mrpack`,
    bedrock: `minecraft://connect?serverUrl=${address}&serverPort=${bedrockPort}`,
    add: `minecraft://?addExternalServer=${name}%7C${address}:${bedrockPort}`,
  }
}
