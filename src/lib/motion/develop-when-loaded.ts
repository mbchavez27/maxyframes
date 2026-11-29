import type { Attachment } from 'svelte/attachments';

/**
 * Pairs with `data-develop="pending"` on an intro image: CSS keeps the "develop" animation paused
 * while the attribute is there (only when JS runs, see `html.js` in layout.css), and this releases it
 * once the photo's pixels have arrived, so it develops on the photo rather than on an empty box.
 */
export const developWhenLoaded: Attachment<HTMLImageElement> = (img) => {
	const release = () => img.removeAttribute('data-develop');
	if (img.complete) {
		release();
		return;
	}
	img.addEventListener('load', release, { once: true });
	img.addEventListener('error', release, { once: true });
	return () => {
		img.removeEventListener('load', release);
		img.removeEventListener('error', release);
	};
};
