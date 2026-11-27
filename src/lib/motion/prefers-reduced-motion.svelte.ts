/**
 * Reports `false` on the server and during hydration, then the real preference,
 * so prerendered markup always matches (STYLE.md §6).
 *
 * TODO: class with a `$state` `current` field subscribed to
 * matchMedia('(prefers-reduced-motion: reduce)') inside an effect.
 */
export {};
