<script>
	// The hook: two tiny chats that work the usual way, through a company's server in the middle.
	// Type in either window. The point of the explainer: my board has no such server.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';

	let scene = $state();
	let chats = $state({ a: [], b: [] });
	const lines = [
		{ from: 'a', to: 'tracker', kind: 'ws' },
		{ from: 'b', to: 'tracker', kind: 'ws' }
	];

	async function say(from, to, text) {
		chats[from].push({ text, mine: true });
		await scene.send(from, 'tracker', { label: text, kind: 'msg', ms: 1100 });
		await scene.send('tracker', to, { label: text, kind: 'msg', ms: 1100 });
		chats[to].push({ text, mine: false });
	}
</script>

<p class="step-label">An interactive explainer</p>
<h1>How do two browsers talk without a server?</h1>
<p class="step-lede">
	A normal chat goes through a company's computer, a <strong>server</strong>: you send your message
	to it, and it sends it on to your friend. Type something below and watch it travel. My message
	board has no server in the middle. So how does a message get across?
</p>

<Scene bind:this={scene} {lines}>
	{#snippet a()}<ChatWindow name="Ana" messages={chats.a} onsend={(t) => say('a', 'b', t)} placeholder="Type to Ben…" />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" messages={chats.b} onsend={(t) => say('b', 'a', t)} placeholder="Type to Ana…" />{/snippet}
	{#snippet tracker()}<span class="server"><span aria-hidden="true">▤</span> The company's server</span>{/snippet}
</Scene>

<p class="parts">
	<strong>On the way:</strong> why browsers can't just call each other, a meeting point borrowed
	from BitTorrent (<em>WebTorrent</em>), the envelopes they swap there, the direct line they end up
	with (<em>WebRTC</em>), and at the end a live demo you can try with someone.
</p>

<style>
	h1 {
		margin: 0;
		font-size: calc(3rem * var(--display-scale));
		line-height: 1.05;
		text-wrap: balance;
	}
	.server {
		display: inline-flex;
		gap: 0.5rem;
		align-items: center;
		padding: 0.55rem 0.9rem;
		border-radius: var(--radius);
		background: var(--dark);
		color: var(--on-dark);
		font-size: 0.85rem;
		font-weight: 700;
		white-space: nowrap;
		box-shadow: var(--shadow-lift);
	}
	.parts {
		margin-top: 1.2rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}
	.parts strong {
		color: var(--ink);
	}
	@media (max-width: 600px) {
		h1 {
			font-size: calc(2.1rem * var(--display-scale));
		}
	}
</style>
