import { describe, expect, it } from 'vitest';
import {
	exifSummary,
	formatExposure,
	formatTakenAt
} from '#lib/features/photos/domain/exif.domain.ts';

describe('formatExposure', () => {
	it('joins focal length, aperture, shutter and ISO with middle dots', () => {
		const exposure = formatExposure({
			focalLength: 35,
			aperture: 2.8,
			shutterSpeed: '1/250',
			iso: 200
		});

		expect(exposure).toBe('35mm · ƒ/2.8 · 1/250s · ISO 200');
	});

	it('omits fields that are missing from the EXIF data', () => {
		expect(formatExposure({ aperture: 1.8, iso: 400 })).toBe('ƒ/1.8 · ISO 400');
		expect(formatExposure({})).toBe('');
	});
});

describe('formatTakenAt', () => {
	it('formats the date in UTC as a short month, day and year', () => {
		expect(formatTakenAt(new Date('2026-11-12T23:30:00Z'))).toBe('Nov 12, 2026');
	});
});

describe('exifSummary', () => {
	it('joins camera, exposure and date', () => {
		expect(
			exifSummary({
				camera: 'Olympus E-10',
				focalLength: 31,
				aperture: 7.1,
				shutterSpeed: '1/640',
				iso: 80,
				takenAt: new Date('2003-07-10T06:06:55Z')
			})
		).toBe('Olympus E-10 · 31mm · ƒ/7.1 · 1/640s · ISO 80 · Jul 10, 2003');
	});

	it('is empty when nothing was recorded', () => {
		expect(exifSummary({})).toBe('');
	});
});
