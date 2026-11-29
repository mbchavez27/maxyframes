import { describe, expect, it } from 'vitest';
import {
	formatShutter,
	makerName,
	toUploadExif
} from '#lib/features/upload/domain/exif-mapping.ts';

describe('formatShutter', () => {
	it('prints fast speeds as fractions and slow ones in seconds', () => {
		expect(formatShutter(0.004)).toBe('1/250');
		expect(formatShutter(0.5)).toBe('1/2');
		expect(formatShutter(15)).toBe('15');
	});
});

describe('toUploadExif', () => {
	it('maps a typical camera file', () => {
		const takenAt = new Date('2026-11-12T08:10:00Z');
		expect(
			toUploadExif({
				DateTimeOriginal: takenAt,
				Make: 'FUJIFILM',
				Model: 'X100V',
				LensModel: '23mm f/2',
				FocalLength: 23,
				FNumber: 5.6,
				ExposureTime: 0.002,
				ISO: 160
			})
		).toEqual({
			takenAt,
			camera: 'Fujifilm X100V',
			lens: '23mm f/2',
			focalLength: 23,
			aperture: 5.6,
			shutterSpeed: '1/500',
			iso: 160
		});
	});

	it('tidies corporate maker names', () => {
		const camera = (Make: string, Model: string) => toUploadExif({ Make, Model }).camera;
		expect(camera('OLYMPUS OPTICAL CO.,LTD', 'E-10')).toBe('Olympus E-10');
		expect(camera('NIKON CORPORATION', 'NIKON Z 6')).toBe('Nikon Z 6');
		expect(camera('OM Digital Solutions', 'OM-1')).toBe('OM System OM-1');
		expect(camera('RICOH IMAGING COMPANY, LTD.', 'GR III')).toBe('Ricoh GR III');
		expect(camera('SONY', 'ILCE-7M3')).toBe('Sony ILCE-7M3');
		expect(camera('LEICA CAMERA AG', 'LEICA Q2')).toBe('Leica Q2');
	});

	it('keeps a model that already names its maker', () => {
		expect(toUploadExif({ Make: 'Apple', Model: 'iPhone 15' }).camera).toBe('iPhone 15');
		expect(toUploadExif({ Make: 'Canon', Model: 'Canon EOS R6' }).camera).toBe('Canon EOS R6');
	});

	it('drops missing and nonsensical values', () => {
		expect(toUploadExif(undefined)).toEqual({});
		expect(toUploadExif({ FNumber: -2, ISO: 'abc', Model: '   ' })).toEqual({});
	});
});

describe('makerName', () => {
	it('falls back to the first word, title-cased when it was all caps', () => {
		expect(makerName('ACMECAM INDUSTRIES')).toBe('Acmecam');
		expect(makerName('Xiaomi')).toBe('Xiaomi');
	});
});
