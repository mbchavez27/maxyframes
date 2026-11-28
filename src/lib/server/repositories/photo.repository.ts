/**
 * Drizzle-backed photo persistence (CQRS split).
 *
 * TODO queries (view-shaped projections): listPublishedPhotos, findPhotoBySlug.
 * TODO commands (validated domain input): createPhoto, updatePhoto (optimistic `version`
 * check, 409 on conflict), deletePhoto (also delete its rows in photo_votes: no FK cascade).
 */
export {};
