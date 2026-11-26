<script>
	// Ana writes her "how to reach me" envelope (a WebRTC offer). First she asks a STUN server what
	// her address looks like from outside, because from inside her home she can't tell.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import TrackerBox from '../components/TrackerBox.svelte';
	import Actions from '../components/Actions.svelte';
	import Wire from '../components/Wire.svelte';
	import { wait } from '../components/timing.js';

	let scene = $state();
	let busy = $state(false);
	let caption = $state('');
	let shown = $state(0); // how many lines of the envelope are written

	const lines = [
		{ from: 'a', to: 'tracker', kind: 'ws' },
		{ from: 'b', to: 'tracker', kind: 'ws' },
		{ from: 'a', to: 'stun', kind: 'stun', label: 'STUN' }
	];

	const envelope = [
		{ what: 'I want a chat line', detail: 'a WebRTC “data channel”' },
		{ what: 'From inside my home', detail: '7f3c1a9e-….local (a made-up name: the browser hides the real one)' },
		{ what: 'From the outside', detail: '83.45.12.7 : 51234 (what the mirror saw)' },
		{ what: 'My lock’s fingerprint', detail: '4F:9A:21:…: the line will be encrypted with it' }
	];

	async function write() {
		busy = true;
		shown = 0;
		caption = 'Ana asks a STUN server: “what do I look like from out there?”';
		await scene.send('a', 'stun', { label: 'who am I?', kind: 'stun' });
		caption = 'Like a mirror, it answers with the address it saw her coming from.';
		await scene.send('stun', 'a', { label: '83.45.12.7:51234', kind: 'stun' });
		caption = 'Now Ana can write her envelope.';
		for (let i = 1; i <= envelope.length; i++) {
			await wait(450);
			shown = i;
		}
		caption = 'That envelope is called an offer. Next: getting it to Ben.';
		busy = false;
	}
</script>

<p class="step-label">Step 3 · WebRTC, part one</p>
<h2 class="step-title">Writing “how to reach me”</h2>
<p class="step-lede">
	The tracker can pass notes, so Ana writes one for Ben: what she wants and every address she might be
	reached at. There's a catch: from inside her home she doesn't know her outside address. So she asks a
	<strong>STUN server</strong>, a public mirror that just says “you look like this from here”.
</p>

<div class="body">
	<Scene bind:this={scene} {lines}>
		{#snippet a()}<ChatWindow name="Ana" home messages={[]} />{/snippet}
		{#snippet b()}<ChatWindow name="Ben" home messages={[]} />{/snippet}
		{#snippet tracker()}<TrackerBox />{/snippet}
		{#snippet stun()}<span class="mirror"><span aria-hidden="true">◐</span> STUN server</span>{/snippet}
	</Scene>

	<aside class="envelope" class:empty={!shown}>
		<span class="flap" aria-hidden="true">✉</span>
		<strong>Ana's offer</strong>
		<ol>
			{#each envelope.slice(0, shown) as line (line.what)}
				<li><b>{line.what}</b><span>{line.detail}</span></li>
			{/each}
		</ol>
		{#if !shown}<p class="blank">Still blank.</p>{/if}
	</aside>
</div>

<Actions {caption}>
	<button class="go" onclick={write} disabled={busy}>Ana writes her envelope</button>
</Actions>

<Wire>
	<p>
		The envelope is a block of text called <abbr title="Session Description Protocol">SDP</abbr>.
		The browser writes it; nobody types it. The important lines:
	</p>
	<pre>{`a=fingerprint:sha-256 4F:9A:21:…            ← the lock
a=candidate:… 7f3c1a9e-….local 51234 typ host ← inside address
a=candidate:… 83.45.12.7 51234 typ srflx      ← outside, from STUN
m=application 9 UDP/DTLS/SCTP webrtc-datachannel`}</pre>
	<p>Each address is a “candidate”. Ana sends a few envelopes like this at once, so several people can answer.</p>
</Wire>

<style>
	.body {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 15rem;
		gap: 1rem;
		align-items: end;
	}
	.mirror {
		display: inline-flex;
		gap: 0.4rem;
		padding: 0.35rem 0.8rem;
		border-radius: var(--pill);
		background: var(--card);
		border: var(--bw) solid var(--track-strong);
		font-size: 0.8rem;
		font-weight: 700;
		white-space: nowrap;
	}
	.envelope {
		position: relative;
		padding: 1rem;
		border-radius: 8px;
		background: var(--accent-soft);
		border: var(--bw) solid var(--accent-mid);
		font-size: 0.82rem;
		min-height: 12rem;
	}
	.flap {
		float: right;
		font-size: 1.3rem;
		color: var(--accent);
	}
	ol {
		margin: 0.6rem 0 0;
		padding-left: 1.1rem;
	}
	li {
		margin-bottom: 0.5rem;
		animation: write 0.4s ease-out;
	}
	li b,
	li span {
		display: block;
	}
	li span {
		color: var(--ink-soft);
		overflow-wrap: anywhere;
	}
	.blank {
		color: var(--muted);
	}
	@keyframes write {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
	}
	@media (max-width: 820px) {
		.body {
			grid-template-columns: 1fr;
		}
		.envelope {
			min-height: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		li {
			animation: none;
		}
	}
</style>
