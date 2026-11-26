// Pauses between the parts of an animation; much shorter for people who prefer less motion.
const quick = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, quick() ? ms * 0.2 : ms));

/** The SHA-1 fingerprint of a text, as hex: what WebTorrent calls an info hash */
export async function fingerprint(text) {
	const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
