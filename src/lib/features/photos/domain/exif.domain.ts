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

/** "35mm · ƒ/2.8 · 1/250s · ISO 200", skipping whatever the file did not record. */
export function formatExposure(exif: Exif): string {
	const parts = [
		exif.focalLength === undefined ? undefined : `${exif.focalLength}mm`,
		exif.aperture === undefined ? undefined : `ƒ/${exif.aperture}`,
		exif.shutterSpeed === undefined ? undefined : `${exif.shutterSpeed}s`,
		exif.iso === undefined ? undefined : `ISO ${exif.iso}`
	];
	return parts.filter((part) => part !== undefined).join(' · ');
}

const takenAtFormat = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

/** "Nov 12, 2026". Fixed locale and UTC so server and browser render the same text. */
export function formatTakenAt(date: Date): string {
	return takenAtFormat.format(date);
}

/** One line for lists: "Fujifilm X100V · 23mm · ƒ/5.6 · 1/250s · ISO 200 · Nov 12, 2026". */
export function exifSummary(exif: Exif): string {
	return [exif.camera, formatExposure(exif), exif.takenAt && formatTakenAt(exif.takenAt)]
		.filter(Boolean)
		.join(' · ');
}
