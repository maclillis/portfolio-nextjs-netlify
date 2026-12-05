// Links typed into the CMS are rendered as href: only allow http(s) so a
// `javascript:` or `data:` URL can never end up as a clickable link.
export const safeUrl = (value) => {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};
