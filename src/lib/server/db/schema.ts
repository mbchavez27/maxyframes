import { sql } from 'drizzle-orm';
import { index, integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const id = () =>
	text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID());

const createdAt = () =>
	integer('created_at', { mode: 'timestamp_ms' })
		.notNull()
		.default(sql`(unixepoch() * 1000)`);

const updatedAt = () =>
	integer('updated_at', { mode: 'timestamp_ms' })
		.notNull()
		.default(sql`(unixepoch() * 1000)`);

/** Optimistic locking: UPDATE ... WHERE id = ? AND version = ?, then bump. */
const version = () => integer('version').notNull().default(1);

export const photos = sqliteTable('photos', {
	id: id(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	description: text('description').notNull().default(''),
	r2Key: text('r2_key').notNull().unique(),
	width: integer('width').notNull(),
	height: integer('height').notNull(),
	// EXIF (read client-side with exifr, re-validated on the server)
	takenAt: integer('taken_at', { mode: 'timestamp_ms' }),
	camera: text('camera'),
	lens: text('lens'),
	focalLength: real('focal_length'),
	aperture: real('aperture'),
	shutterSpeed: text('shutter_speed'),
	iso: integer('iso'),
	// Publishing
	publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
	// Instagram sync (post-launch)
	instagramMediaId: text('instagram_media_id').unique(),
	instagramPermalink: text('instagram_permalink'),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
	version: version()
});

export const albums = sqliteTable('albums', {
	id: id(),
	slug: text('slug').notNull().unique(),
	title: text('title').notNull(),
	description: text('description').notNull().default(''),
	coverPhotoId: text('cover_photo_id').references(() => photos.id, { onDelete: 'set null' }),
	sortOrder: integer('sort_order').notNull().default(0),
	createdAt: createdAt(),
	updatedAt: updatedAt(),
	version: version()
});

export const albumPhotos = sqliteTable(
	'album_photos',
	{
		albumId: text('album_id')
			.notNull()
			.references(() => albums.id, { onDelete: 'cascade' }),
		photoId: text('photo_id')
			.notNull()
			.references(() => photos.id, { onDelete: 'cascade' }),
		position: integer('position').notNull()
	},
	(t) => [primaryKey({ columns: [t.albumId, t.photoId] })]
);

export const tags = sqliteTable('tags', {
	id: id(),
	slug: text('slug').notNull().unique(),
	name: text('name').notNull()
});

export const photoTags = sqliteTable(
	'photo_tags',
	{
		photoId: text('photo_id')
			.notNull()
			.references(() => photos.id, { onDelete: 'cascade' }),
		tagId: text('tag_id')
			.notNull()
			.references(() => tags.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.photoId, t.tagId] })]
);

/**
 * Anonymous thumbs up (1) / down (-1), one per browser per photo. `visitorId` is a random id from the
 * `mf_visitor` cookie. No FK to photos: dev sample photos are not rows, so the vote action validates
 * the photo instead, and deletePhoto must delete its votes.
 */
export const photoVotes = sqliteTable(
	'photo_votes',
	{
		photoId: text('photo_id').notNull(),
		visitorId: text('visitor_id').notNull(),
		vote: integer('vote').notNull(),
		createdAt: createdAt()
	},
	(t) => [
		primaryKey({ columns: [t.photoId, t.visitorId] }),
		index('photo_votes_photo_idx').on(t.photoId)
	]
);
