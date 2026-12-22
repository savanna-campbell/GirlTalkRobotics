// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'Girl Talk: Robotics';
export const SITE_DESCRIPTION =
	'An independent technical publication on mathematics, robotics, control theory, numerical methods, electronics, and things built on the bench.';
export const AUTHOR = 'Savanna Campbell';

// Every post picks exactly one category. Add or rename categories here;
// the archive, category pages, and homepage index update automatically.
export const CATEGORIES = [
	{ slug: 'mathematics', label: 'Mathematics', blurb: 'Proofs, derivations, and the occasional detour.' },
	{ slug: 'robotics', label: 'Robotics', blurb: 'Kinematics, motion, and machines that move.' },
	{ slug: 'control-theory', label: 'Control Theory', blurb: 'Feedback, stability, and keeping things upright.' },
	{ slug: 'numerical-methods', label: 'Numerical Methods', blurb: 'Integrators, solvers, and error you can bound.' },
	{ slug: 'electronics', label: 'Electronics', blurb: 'Circuits, boards, and the smell of flux.' },
	{ slug: 'projects', label: 'Projects', blurb: 'Build logs from the workbench.' },
	{ slug: 'notes', label: 'Notes', blurb: 'Housekeeping, references, and short thoughts.' },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

// Google Tag Manager container (Google Analytics is set up inside it).
export const GTM_ID = 'GTM-MV22BPM9';

// Links shown in the footer and on the About page, and listed as the author's
// profiles in article metadata. Leave `href` empty to hide a link.
export const SOCIAL_LINKS = [
	// TODO: add the Instagram profile URL, e.g. 'https://www.instagram.com/<handle>/'
	{ label: 'Instagram', href: '' },
	{ label: 'GitHub', href: 'https://github.com/savanna-campbell' },
	{ label: 'Mastodon', href: '' },
	{ label: 'Email', href: '' },
];
