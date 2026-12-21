export function slug(text, separator = '-') {
  return text.trim().toLowerCase().split(/\s+/).join(separator);
}
