/**
 * Browser-only: read EXIF from the selected file before upload, so the form is prefilled.
 *
 * TODO: dynamic `import('exifr')` (keeps it off the critical path), call
 * exifr.parse(file, { pick: [...] }), map to the `Exif` value object, and validate
 * with Zod — EXIF is untrusted input. Never import this from server code.
 */
export {};
