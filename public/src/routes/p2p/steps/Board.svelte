<script>
	// What my board adds on top: every browser keeps the whole board, and when two meet they swap
	// everything. So a message can wait on Ana's screen, ride along with Ben, and reach Cleo after
	// Ana has left.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import TrackerBox from '../components/TrackerBox.svelte';
	import Actions from '../components/Actions.svelte';
	import { wait } from '../components/timing.js';

	const TEXT = 'see you all on Friday 🎉';

	let scene = $state();
	let stage = $state(0); // 0 start · 1 Ana posted alone · 2 Ben met Ana · 3 Ana left, Cleo met Ben
	let busy = $state(false);
	let caption = $state('Only Ana has the page open. Ben and Cleo are away.');
	let online = $state({ a: true, b: false, c: false });
	let boards = $state({ a: [], b: [], c: [] });
	let linked = $state([]); // pairs with a direct line, e.g. 'ab'
	let introducing = $state(false);
	const NAMES = { a: 'Ana', b: 'Ben', c: 'Cleo' };

	/** A newcomer meets someone already there: envelopes through the tracker, then a direct line */
	async function introduce(newcomer, other) {
		introducing = true;
		caption = `${NAMES[newcomer]} opens the page and tells the tracker, with an envelope attached.`;
		await scene.send(newcomer, 'tracker', { label: `${NAMES[newcomer]}’s offer`, kind: 'offer', ms: 1200 });
		caption = `The tracker passes it to ${NAMES[other]}, who is already in the room…`;
		await scene.send('tracker', other, { label: `${NAMES[newcomer]}’s offer`, kind: 'offer', ms: 1200 });
		caption = `…and ${NAMES[other]}’s answer goes back the same way.`;
		await scene.send(other, 'tracker', { label: `${NAMES[other]}’s answer`, kind: 'answer', ms: 1200 });
		await scene.send('tracker', newcomer, { label: `${NAMES[other]}’s answer`, kind: 'answer', ms: 1200 });
		linked.push([newcomer, other].sort().join(''));
		introducing = false;
		await wait(400);
	}

	async function post() {
		busy = true;
		boards.a = [{ text: TEXT, mine: true, note: 'waiting…' }];
		stage = 1;
		caption = 'Nobody is around, so the message stays on Ana’s computer and waits.';
		busy = false;
	}

	async function benArrives() {
		busy = true;
		online.b = true;
		await wait(400);
		await introduce('b', 'a');
		caption = 'Direct line open. Each sends the other everything they have.';
		await Promise.all([scene.send('a', 'b', { label: 'all my messages (1)', kind: 'msg' }), scene.send('b', 'a', { label: 'all mine (0)' })]);
		boards.b = [{ text: TEXT, mine: false }];
		caption = 'Ben keeps it and says “got it”.';
		await scene.send('b', 'a', { label: 'got it ✓' });
		boards.a = [{ text: TEXT, mine: true, note: '✓ arrived' }];
		stage = 2;
		caption = 'Ana sees ✓ arrived. Every browser keeps the whole board, so it survives a reload too.';
		busy = false;
	}

	async function swapPeople() {
		busy = true;
		online.a = false;
		caption = 'Ana closes her laptop.';
		await wait(900);
		online.c = true;
		await wait(400);
		await introduce('c', 'b');
		caption = 'Ben hands Cleo everything he has…';
		await scene.send('b', 'c', { label: 'all my messages (1)', kind: 'msg' });
		boards.c = [{ text: TEXT, mine: false }];
		stage = 3;
		caption = '…so Ana’s message reaches Cleo, even though Ana is gone. New messages also get passed on to everyone else.';
		busy = false;
	}

	function reset() {
		stage = 0;
		online = { a: true, b: false, c: false };
		boards = { a: [], b: [], c: [] };
		linked = [];
		caption = 'Only Ana has the page open. Ben and Cleo are away.';
	}

	// Everyone with the page open keeps a line to the tracker; direct lines only once introduced
	let lines = $derived([
		...['a', 'b', 'c'].filter((k) => online[k]).map((k) => ({ from: k, to: 'tracker', kind: introducing ? 'ws' : 'faded' })),
		...linked.filter((pair) => online[pair[0]] && online[pair[1]]).map((pair) => ({ from: pair[0], to: pair[1], kind: 'direct' }))
	]);
	let here = $derived(['a', 'b', 'c'].filter((k) => online[k]).map((k) => NAMES[k]));
</script>

<p class="step-label">Step 6 · My board</p>
<h2 class="step-title">Messages that wait, and travel on</h2>
<p class="step-lede">
	A direct line only works while both pages are open. So my board adds one rule: <strong>every browser
	keeps a copy of the whole board, and when two meet, they swap everything they have.</strong> A
	message can wait, and it can ride along with whoever is around.
</p>

<Scene bind:this={scene} {lines}>
	{#snippet a()}<ChatWindow name="Ana" messages={boards.a} dim={!online.a} />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" messages={boards.b} dim={!online.b} />{/snippet}
	{#snippet c()}<ChatWindow name="Cleo" messages={boards.c} dim={!online.c} />{/snippet}
	{#snippet tracker()}<TrackerBox state={introducing ? 'on' : 'faded'} rooms={[{ hash: '9f2c41ab7e05', who: here }]} />{/snippet}
</Scene>

<Actions {caption}>
	{#if stage === 0}
		<button class="go" onclick={post} disabled={busy}>Ana posts a message</button>
	{:else if stage === 1}
		<button class="go" onclick={benArrives} disabled={busy}>Ben opens the page</button>
	{:else if stage === 2}
		<button class="go" onclick={swapPeople} disabled={busy}>Ana leaves, Cleo arrives</button>
	{:else}
		<button class="go ghost" onclick={reset}>Start over</button>
	{/if}
</Actions>
