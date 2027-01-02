// The look of code blocks (Expressive Code). In a file of its own, because the pages that use the <Code> component need it
// while they render, and a plugin cannot be handed to them from astro.config.mjs.
import {defineEcConfig} from '@astrojs/starlight/expressive-code'
import {codeBlockWrapPoints} from './src/plugins/inline-code.ts'

export default defineEcConfig({
  themes: ['github-dark-default', 'github-light-default'],
  styleOverrides: {borderRadius: '0.5rem', textMarkers: {inlineMarkerBorderWidth: '0px'}, frames: {shadowColor: 'transparent'}},
  // Code never scrolls sideways: long lines wrap at the column edge. A wrapped shell command keeps a
  // hanging indent so its continuation reads as the same command; copy still copies the original line.
  plugins: [codeBlockWrapPoints],
  defaultProps: {wrap: true, overridesByLang: {'bash,sh,shell,shellscript,zsh,console,powershell,ps,ps1,cmd,bat': {hangingIndent: 4}}},
})
