import { describe, expect, it } from 'vitest';
import { fitWithin, slugify } from '#lib/features/photos/domain/photo.domain.ts';

describe('slugify', () => {
	it('lowercases words and joins them with dashes', () => {
		expect(slugify('Winter Walks')).toBe('winter-walks');
	});

	it('drops accents and punctuation', () => {
		expect(slugify('  Café — Night Shots! ')).toBe('cafe-night-shots');
	});

	it('returns an empty string when nothing usable is left', () => {
		expect(slugify('!!!')).toBe('');
	});
});

describe('fitWithin', () => {
	it('scales the long edge down to the limit, keeping the ratio', () => {
		expect(fitWithin(6000, 4000, 2400)).toEqual({ width: 2400, height: 1600 });
		expect(fitWithin(4000, 6000, 800)).toEqual({ width: 533, height: 800 });
	});

	it('never upscales a smaller image', () => {
		expect(fitWithin(1200, 800, 2400)).toEqual({ width: 1200, height: 800 });
	});
});
