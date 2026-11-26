<script>
	// The tracker passes Ana's offer to Ben and brings his answer back. Then both knock at once, so
	// each router takes the other's knock for a reply, and the direct line opens.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import TrackerBox from '../components/TrackerBox.svelte';
	import Actions from '../components/Actions.svelte';
	import Wire from '../components/Wire.svelte';
	import { wait } from '../components/timing.js';

	let scene = $state();
	let busy = $state(false);
	let open = $state(false);
	let caption = $state('');

	async function swap() {
		busy = true;
		open = false;
		caption = 'Ana hands her envelope to the tracker…';
		await scene.send('a', 'tracker', { label: 'Ana’s offer', kind: 'offer' });
		caption = '…which passes it on to Ben, without doing anything else with it.';
		await scene.send('tracker', 'b', { label: 'Ana’s offer', kind: 'offer' });
		caption = 'Ben writes an envelope back, the same kind with his addresses. That’s the answer.';
		await wait(900);
		await scene.send('b', 'tracker', { label: 'Ben’s answer', kind: 'answer' });
		await scene.send('tracker', 'a', { label: 'Ben’s answer', kind: 'answer' });
		caption = 'Now each knows where the other is. They knock at the same moment…';
		await wait(400);
		await Promise.all([scene.send('a', 'b', { label: 'knock', ms: 1100 }), scene.send('b', 'a', { label: 'knock', ms: 1100 })]);
		open = true;
		caption = 'Each router thinks the other’s knock is a reply to its own, and lets it in. The line is open.';
		busy = false;
	}

	let lines = $derived([
		{ from: 'a', to: 'tracker', kind: open ? 'faded' : 'ws' },
		{ from: 'b', to: 'tracker', kind: open ? 'faded' : 'ws' },
		...(open ? [{ from: 'a', to: 'b', kind: 'direct', label: 'direct line' }] : [])
	]);
</script>

<p class="step-label">Step 4 · Passing notes</p>
<h2 class="step-title">Swapping envelopes, then knocking together</h2>
<p class="step-lede">
	The tracker carries Ana's envelope to Ben and his reply back to her. Then comes the clever part.
	Remember the doorman only lets in replies? If both knock on each other's door at the same moment,
	each knock looks like the reply the other was waiting for. Both doors open.
</p>

<Scene bind:this={scene} {lines}>
	{#snippet a()}<ChatWindow name="Ana" home messages={[]} status={open ? 'connected' : ''} />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" home messages={[]} status={open ? 'connected' : ''} />{/snippet}
	{#snippet tracker()}<TrackerBox state={open ? 'faded' : 'on'} />{/snippet}
</Scene>

<Actions {caption}>
	<button class="go" onclick={swap} disabled={busy}>{open ? 'Once more' : 'Pass the envelopes'}</button>
</Actions>

<Wire>
	<p>The tracker forwards the offer to Ben with Ana's id on it:</p>
	<pre>{`{ "action": "announce", "peer_id": "-DM0100-k3v9…",
  "offer_id": "Qe81…", "offer": { "type": "offer", "sdp": "…" } }`}</pre>
	<p>Ben's browser sends its answer back through the tracker, addressed to Ana:</p>
	<pre>{`{ "action": "announce", "to_peer_id": "-DM0100-k3v9…",
  "offer_id": "Qe81…", "answer": { "type": "answer", "sdp": "…" } }`}</pre>
	<p>
		The knocking is called <em>hole punching</em>, and the browser does it on its own (it's
		called ICE). It tries every candidate address until one pair works.
	</p>
</Wire>
