<script>
	// The middleman: a WebTorrent tracker. Both browsers call out to it (that's allowed) and ask for
	// the same "file": the fingerprint of a room name. The tracker now knows they're both there.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import TrackerBox from '../components/TrackerBox.svelte';
	import Actions from '../components/Actions.svelte';
	import Wire from '../components/Wire.svelte';
	import { fingerprint, wait } from '../components/timing.js';

	let scene = $state();
	let room = $state('pizza-night');
	let hash = $state('');
	let who = $state([]);
	let joined = $state(false);
	let busy = $state(false);
	let caption = $state('');

	$effect(() => {
		const text = room;
		let stale = false;
		fingerprint(text).then((h) => !stale && (hash = h));
		return () => (stale = true);
	});

	async function join() {
		busy = true;
		who = [];
		joined = true;
		const label = `room ${hash.slice(0, 6)}…`;
		caption = 'Both call the tracker and ask for the same fingerprint.';
		await Promise.all([
			scene.send('a', 'tracker', { label }).then(() => who.push('Ana')),
			wait(350).then(() => scene.send('b', 'tracker', { label })).then(() => who.push('Ben'))
		]);
		await wait(300);
		caption = 'The tracker writes them both down, and tells each one somebody else is here.';
		await Promise.all([scene.send('tracker', 'a', { label: '2 here' }), scene.send('tracker', 'b', { label: '2 here' })]);
		caption = 'They’ve found each other. But they still can’t talk directly.';
		busy = false;
	}

	let lines = $derived(
		joined
			? [
					{ from: 'a', to: 'tracker', kind: 'ws', label: 'WebSocket' },
					{ from: 'b', to: 'tracker', kind: 'ws', label: 'WebSocket' }
				]
			: []
	);
</script>

<p class="step-label">Step 2 · WebTorrent</p>
<h2 class="step-title">A meeting point: the tracker</h2>
<div class="cols">
	<p class="step-lede">
		BitTorrent shares files between people's own computers. To find each other they use a
		<strong>tracker</strong>: a public server that keeps a list of who has which file. Each file goes
		by a fingerprint of its contents, so everyone asking for the same fingerprint gets put together.
	</p>
	<p class="step-lede">
		<strong>WebTorrent</strong> is BitTorrent for browsers, and its trackers are free and public. I
		share no file at all: I take the fingerprint of a <em>room name</em> and ask for that. Anyone who
		asks for the same one ends up in the same room.
	</p>
</div>

<label class="room">
	<span>Room name</span>
	<input bind:value={room} maxlength="40" spellcheck="false" />
	<span class="arrow" aria-hidden="true">→</span>
	<span class="hash" title="SHA-1 fingerprint">{hash || '…'}</span>
</label>

<Scene bind:this={scene} {lines}>
	{#snippet a()}<ChatWindow name="Ana" home messages={[]} />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" home messages={[]} />{/snippet}
	{#snippet tracker()}<TrackerBox rooms={joined ? [{ hash, who }] : []} />{/snippet}
</Scene>

<Actions {caption}>
	<button class="go" onclick={join} disabled={busy || !hash}>{joined ? 'Join again' : 'Both join the room'}</button>
</Actions>

<Wire>
	<p>What Ana's browser really sends the tracker (the fingerprint travels as raw bytes):</p>
	<pre>{`{
  "action": "announce",
  "info_hash": "${hash.slice(0, 16)}…",
  "peer_id": "-DM0100-k3v9qlx0at2m",
  "numwant": 4,
  "event": "started",
  "offers": [ … ]      ← the envelopes from the next steps
}`}</pre>
	<p>And what comes back: <code>{`{ "complete": 2, "incomplete": 0, … }`}</code>, how many are in the room.</p>
</Wire>

<style>
	.cols {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0 2rem;
	}
	.cols p {
		margin: 1rem 0 0;
		font-size: 1rem;
	}
	.room {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		margin-top: 1.2rem;
		font-size: 0.9rem;
	}
	.room > span:first-child {
		font-weight: 700;
	}
	.room input {
		padding: 0.4rem 0.8rem;
		font: inherit;
		border: var(--bw) solid var(--track-strong);
		border-radius: var(--pill);
		background: var(--card);
		color: var(--ink);
	}
	.arrow {
		color: var(--muted);
	}
	.hash {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--tag-ink);
		overflow-wrap: anywhere;
	}
	@media (max-width: 720px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>
