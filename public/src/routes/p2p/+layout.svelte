<script>
	// "How do two browsers talk without a server?": WebTorrent trackers to meet, WebRTC to talk, and
	// a live demo at the end. Steps live in steps/; the shared stage and windows in components/.
	import Presentation from '#lib/presentation/Presentation.svelte';

	let { children } = $props();
</script>

<Presentation title="Browser to browser">
	{@render children()}
</Presentation>
