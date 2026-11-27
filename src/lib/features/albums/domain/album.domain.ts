/** A curated, ordered set of photos. Entity: identified by `id`. */
export interface Album {
	readonly id: string;
	readonly slug: string;
	readonly title: string;
	readonly description: string;
	readonly coverPhotoId?: string;
}

// TODO: photoCountLabel(count) → "1 photo" / "12 photos" (STYLE.md §1.5: numbers from data)
