# slug

## 2.0.0

Breaking changes:

- The second argument is an options object: `slug(text, { separator })`. A string throws a TypeError.
- Case is preserved by default. Pass `{ lower: true }` for the 1.x behavior.

## 1.4.0

- `slug(text, separator)` lowercases the text and joins words with the separator.
