/** Who the site belongs to and how to reach them. Only what matters for a photography site. */

export type Correspondent = {
	readonly name: string;
	readonly role: string;
	readonly location: string;
};

export type ContactLink = {
	readonly label: string;
	readonly value: string;
	readonly href: string;
};

export const correspondent: Correspondent = {
	name: 'Max Benedict Chavez',
	role: 'Hobby photographer, just starting out',
	location: 'Manila, Philippines'
};

export const contactLinks: readonly ContactLink[] = [
	{
		label: 'Email',
		value: 'maxbenedict.chavez@gmail.com',
		href: 'mailto:maxbenedict.chavez@gmail.com'
	},
	{ label: 'Instagram', value: '@maxyframes', href: 'https://instagram.com/maxyframes' }
];

/** External links open in a new tab; mailto links stay in place. */
export function opensInNewTab(link: ContactLink): boolean {
	return link.href.startsWith('http');
}
