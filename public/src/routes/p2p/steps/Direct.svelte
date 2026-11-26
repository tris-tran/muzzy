<script>
	// The payoff: a direct, encrypted line (a WebRTC data channel). Chat in both windows; switch the
	// tracker off and the chat carries on, because it was never in the middle.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import TrackerBox from '../components/TrackerBox.svelte';
	import Actions from '../components/Actions.svelte';

	let scene = $state();
	let trackerOn = $state(true);
	let chats = $state({
		a: [{ text: 'hi! can you see this?', mine: true }],
		b: [{ text: 'hi! can you see this?', mine: false }]
	});

	async function say(from, to, text) {
		chats[from].push({ text, mine: true });
		await scene.send(from, to, { label: text, kind: 'msg', ms: 1100 });
		chats[to].push({ text, mine: false });
	}

	let lines = $derived([
		...(trackerOn
			? [
					{ from: 'a', to: 'tracker', kind: 'faded' },
					{ from: 'b', to: 'tracker', kind: 'faded' }
				]
			: []),
		{ from: 'a', to: 'b', kind: 'direct', label: 'WebRTC · encrypted' }
	]);

	let caption = $derived(
		trackerOn
			? 'Messages take the direct line. The tracker never sees them.'
			: 'Tracker off. The chat keeps working: it only mattered for the introduction.'
	);
</script>

<p class="step-label">Step 5 · WebRTC, part two</p>
<h2 class="step-title">The direct line</h2>
<p class="step-lede">
	Ana and Ben now share a <strong>WebRTC data channel</strong>: a line straight from one browser to the
	other, locked with the fingerprints they swapped. The tracker was only the introduction. Chat a bit
	(type in both windows), then switch it off.
</p>

<Scene bind:this={scene} {lines}>
	{#snippet a()}<ChatWindow name="Ana" messages={chats.a} onsend={(t) => say('a', 'b', t)} status="connected" />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" messages={chats.b} onsend={(t) => say('b', 'a', t)} status="connected" />{/snippet}
	{#snippet tracker()}<TrackerBox state={trackerOn ? 'faded' : 'off'} />{/snippet}
</Scene>

<Actions {caption}>
	<button class="go ghost" onclick={() => (trackerOn = !trackerOn)}>
		{trackerOn ? 'Switch the tracker off' : 'Switch it back on'}
	</button>
</Actions>
