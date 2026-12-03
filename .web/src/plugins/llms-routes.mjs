// Include fragments, dated changelog partials and component-only pages have no twin.
const ignore = [
  /^design\//,
  /^guide\/includes\//,
  /^changelog\/20/,
  /^guide\/downloads$/,
  /^guide\/games$/,
  /^(index|plans|team|blog|404)$/,
];

export const isLlmsPage = (id, draft = false) =>
  !draft && id !== '' && !ignore.some((rule) => rule.test(id));

export const mdPath = (id) => `/${id}.md`;
