import { and, asc, desc, eq, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import type { AlbumPhoto, Exif, PhotoCard } from '#lib/features/photos/index.ts';
import type { Database } from '../db/client';
import { albumPhotos, albums, photoVotes, photos } from '../db/schema';
import { photoSrc } from '../images/image-url';

type PhotoRow = typeof photos.$inferSelect;

/** EXIF columns → the `Exif` value object, leaving out what the file didn't record. */
function exifOf(row: PhotoRow): Exif {
	return {
		...(row.takenAt && { takenAt: row.takenAt }),
		...(row.camera && { camera: row.camera }),
		...(row.lens && { lens: row.lens }),
		...(row.focalLength !== null && { focalLength: row.focalLength }),
		...(row.aperture !== null && { aperture: row.aperture }),
		...(row.shutterSpeed && { shutterSpeed: row.shutterSpeed }),
		...(row.iso !== null && { iso: row.iso })
	};
}

/** A row as one album-page row (display size). */
export function toAlbumPhoto(row: PhotoRow): AlbumPhoto {
	return {
		id: row.id,
		slug: row.slug,
		title: row.title,
		width: row.width,
		height: row.height,
		src: photoSrc(row.id, 'display'),
		thumbSrc: photoSrc(row.id, 'thumb'),
		exif: exifOf(row)
	};
}

/** Every published photo for the home wall, newest first, each linked to its album. */
export async function listPublishedPhotos(db: Database): Promise<PhotoCard[]> {
	const rows = await db
		.select()
		.from(photos)
		.where(isNotNull(photos.publishedAt))
		.orderBy(desc(photos.publishedAt), desc(photos.createdAt));
	if (rows.length === 0) return [];

	const links = await db
		.select({ photoId: albumPhotos.photoId, slug: albums.slug })
		.from(albumPhotos)
		.innerJoin(albums, eq(albums.id, albumPhotos.albumId))
		.where(
			inArray(
				albumPhotos.photoId,
				rows.map((row) => row.id)
			)
		)
		.orderBy(asc(albums.createdAt));
	const albumOf = new Map<string, string>();
	for (const link of links) if (!albumOf.has(link.photoId)) albumOf.set(link.photoId, link.slug);

	return rows.map((row) => ({
		id: row.id,
		slug: row.slug,
		title: row.title,
		width: row.width,
		height: row.height,
		src: photoSrc(row.id, 'thumb'),
		albumSlug: albumOf.get(row.id)
	}));
}

export type NewPhoto = {
	id: string;
	albumId: string;
	title: string;
	width: number;
	height: number;
	r2Key: string;
	exif: Exif;
};

/** Insert a published photo at the end of its album, and make it the cover if the album has none. */
export async function insertPhoto(db: Database, photo: NewPhoto): Promise<PhotoRow> {
	const [last] = await db
		.select({ position: sql<number | null>`max(${albumPhotos.position})` })
		.from(albumPhotos)
		.where(eq(albumPhotos.albumId, photo.albumId));
	const position = (last?.position ?? -1) + 1;

	const [row] = await db.batch([
		db
			.insert(photos)
			.values({
				id: photo.id,
				slug: photo.id,
				title: photo.title,
				r2Key: photo.r2Key,
				width: photo.width,
				height: photo.height,
				takenAt: photo.exif.takenAt ?? null,
				camera: photo.exif.camera ?? null,
				lens: photo.exif.lens ?? null,
				focalLength: photo.exif.focalLength ?? null,
				aperture: photo.exif.aperture ?? null,
				shutterSpeed: photo.exif.shutterSpeed ?? null,
				iso: photo.exif.iso ?? null,
				publishedAt: new Date()
			})
			.returning(),
		db.insert(albumPhotos).values({ albumId: photo.albumId, photoId: photo.id, position }),
		db
			.update(albums)
			.set({ coverPhotoId: photo.id, updatedAt: new Date() })
			.where(and(eq(albums.id, photo.albumId), isNull(albums.coverPhotoId)))
	]);
	const inserted = row[0];
	if (!inserted) throw new Error('Photo insert returned no row');
	return inserted;
}

/** Change a photo's title ('' means untitled). Returns false when the photo doesn't exist. */
export async function renamePhoto(db: Database, photoId: string, title: string): Promise<boolean> {
	const updated = await db
		.update(photos)
		.set({ title, updatedAt: new Date(), version: sql`${photos.version} + 1` })
		.where(eq(photos.id, photoId))
		.returning({ id: photos.id });
	return updated.length > 0;
}

/**
 * Replace a photo's title and camera settings (typed in the CMS). Missing values clear that column.
 * Returns false when the photo doesn't exist.
 */
export async function updatePhotoDetails(
	db: Database,
	photoId: string,
	details: { title: string; exif: Exif }
): Promise<boolean> {
	const { title, exif } = details;
	const updated = await db
		.update(photos)
		.set({
			title,
			takenAt: exif.takenAt ?? null,
			camera: exif.camera ?? null,
			lens: exif.lens ?? null,
			focalLength: exif.focalLength ?? null,
			aperture: exif.aperture ?? null,
			shutterSpeed: exif.shutterSpeed ?? null,
			iso: exif.iso ?? null,
			updatedAt: new Date(),
			version: sql`${photos.version} + 1`
		})
		.where(eq(photos.id, photoId))
		.returning({ id: photos.id });
	return updated.length > 0;
}

/**
 * Delete a photo's rows: its votes (no FK), album links and the photo. Albums that used it as the
 * cover move on to their next photo. Returns the original's R2 key so the caller can remove the
 * files, or undefined when the photo doesn't exist.
 */
export async function deletePhoto(db: Database, photoId: string): Promise<string | undefined> {
	const [photo] = await db
		.select({ r2Key: photos.r2Key })
		.from(photos)
		.where(eq(photos.id, photoId));
	if (!photo) return undefined;

	const coveredAlbums = await db
		.select({ id: albums.id })
		.from(albums)
		.where(eq(albums.coverPhotoId, photoId));

	await db.batch([
		db.delete(photoVotes).where(eq(photoVotes.photoId, photoId)),
		db.delete(albumPhotos).where(eq(albumPhotos.photoId, photoId)),
		db.delete(photos).where(eq(photos.id, photoId))
	]);

	for (const album of coveredAlbums) {
		const [next] = await db
			.select({ photoId: albumPhotos.photoId })
			.from(albumPhotos)
			.where(eq(albumPhotos.albumId, album.id))
			.orderBy(asc(albumPhotos.position))
			.limit(1);
		await db
			.update(albums)
			.set({ coverPhotoId: next?.photoId ?? null, updatedAt: new Date() })
			.where(eq(albums.id, album.id));
	}

	return photo.r2Key;
}
