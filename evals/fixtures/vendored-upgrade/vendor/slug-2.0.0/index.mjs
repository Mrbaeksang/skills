export function slug(text, options = {}) {
  if (options === null || typeof options !== 'object') throw new TypeError('slug: the second argument is an options object');
  const { separator = '-', lower = false } = options;
  const words = text.trim().split(/\s+/).join(separator);
  return lower ? words.toLowerCase() : words;
}
