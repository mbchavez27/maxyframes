import { asc, desc, eq, like, or, sql } from 'drizzle-orm';
import type { AlbumCard, AlbumDetail, AlbumForm } from '#lib/features/albums/index.ts';
import { slugify } from '#lib/features/photos/index.ts';
import type { Database } from '../db/client';
import { albumPhotos, albums, photos } from '../db/schema';
import { photoSrc } from '../images/image-url';
import { toAlbumPhoto } from './photo.repository';

/** Every album for the CMS list, newest first, with photo count and cover thumbnail. */
export async function listAlbums(db: Database): Promise<AlbumCard[]> {
	const rows = await db
		.select({
			id: albums.id,
			slug: albums.slug,
			title: albums.title,
			coverPhotoId: albums.coverPhotoId,
			photoCount: sql<number>`(select count(*) from ${albumPhotos} where ${albumPhotos.albumId} = ${albums.id})`
		})
		.from(albums)
		.orderBy(asc(albums.sortOrder), desc(albums.createdAt));

	return rows.map((row) => ({
		id: row.id,
		slug: row.slug,
		title: row.title,
		photoCount: row.photoCount,
		coverSrc: row.coverPhotoId ? photoSrc(row.coverPhotoId, 'thumb') : undefined
	}));
}

async function findAlbum(
	db: Database,
	where: ReturnType<typeof eq>
): Promise<AlbumDetail | undefined> {
	const [album] = await db.select().from(albums).where(where);
	if (!album) return undefined;

	const rows = await db
		.select({ photo: photos })
		.from(albumPhotos)
		.innerJoin(photos, eq(photos.id, albumPhotos.photoId))
		.where(eq(albumPhotos.albumId, album.id))
		.orderBy(asc(albumPhotos.position));

	return {
		id: album.id,
		slug: album.slug,
		title: album.title,
		description: album.description,
		photos: rows.map((row) => toAlbumPhoto(row.photo))
	};
}

/** An album and its photos in order, for the public album page. */
export const findAlbumBySlug = (db: Database, slug: string) => findAlbum(db, eq(albums.slug, slug));

/** An album and its photos in order, for the CMS editor. */
export const findAlbumById = (db: Database, id: string) => findAlbum(db, eq(albums.id, id));

/** A slug from the title that no other album uses: "winter-walks", then "winter-walks-2", … */
async function uniqueSlug(db: Database, title: string): Promise<string> {
	const base = slugify(title) || 'album';
	const taken = new Set(
		(
			await db
				.select({ slug: albums.slug })
				.from(albums)
				.where(or(eq(albums.slug, base), like(albums.slug, `${base}-%`)))
		).map((row) => row.slug)
	);
	if (!taken.has(base)) return base;
	let n = 2;
	while (taken.has(`${base}-${n}`)) n++;
	return `${base}-${n}`;
}

/** Create an empty album. Returns its id. */
export async function createAlbum(db: Database, form: AlbumForm): Promise<string> {
	const [row] = await db
		.insert(albums)
		.values({
			slug: await uniqueSlug(db, form.title),
			title: form.title,
			description: form.description
		})
		.returning({ id: albums.id });
	if (!row) throw new Error('Album insert returned no row');
	return row.id;
}

/** Update an album's title and description. The slug stays put so shared links keep working. */
export async function updateAlbum(db: Database, id: string, form: AlbumForm): Promise<boolean> {
	const updated = await db
		.update(albums)
		.set({
			title: form.title,
			description: form.description,
			updatedAt: new Date(),
			version: sql`${albums.version} + 1`
		})
		.where(eq(albums.id, id))
		.returning({ id: albums.id });
	return updated.length > 0;
}
