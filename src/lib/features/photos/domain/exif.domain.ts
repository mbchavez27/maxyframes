/** Camera settings read from a photo file. Value object: compared by all fields, immutable. */
export interface Exif {
	readonly takenAt?: Date;
	readonly camera?: string;
	readonly lens?: string;
	readonly focalLength?: number;
	readonly aperture?: number;
	readonly shutterSpeed?: string;
	readonly iso?: number;
}

// TODO: formatExposure(exif) → "35mm · ƒ/1.8 · 1/250s · ISO 200" (STYLE.md §7 separators)
