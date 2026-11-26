<script>
	// The live demo: everything from the explainer, for real. Two people type the same secret word,
	// their browsers meet through public WebTorrent trackers (#lib/p2p/room.js) and chat over
	// WebRTC. Nothing is stored: messages live in this page's
	// memory and are gone on reload. We only touch the trackers once someone presses Join.
	import { onDestroy } from 'svelte';
	import { openRoom } from '#lib/p2p/room.js';

	const TRACKERS = ['wss://tracker.openwebtorrent.com', 'wss://tracker.webtorrent.dev', 'wss://tracker.novage.com.ua'];
	// Every room name gets this prefix, so the demo's rooms never mix with anyone else's
	const PREFIX = import.meta.env.DEV ? 'muzzy-demo-dev:' : 'muzzy-demo-v1:';
	const MAX_NAME = 30;
	const MAX_TEXT = 500;

	let name = $state('');
	let word = $state('');
	let phase = $state('setup'); // setup → joining → joined
	let room = null;

	let trackers = $state({});
	let peers = $state({}); // id -> name
	let messages = $state([]); // { who, text, mine }
	let log = $state([]);
	let draft = $state('');
	let list = $state();

	let me = $derived(name.trim().slice(0, MAX_NAME) || 'Someone');
	let here = $derived(Object.values(peers));
	let open = $derived(Object.values(trackers).filter((s) => s === 'open').length);

	const time = () => new Date().toLocaleTimeString('en-GB');
	const say = (text) => (log = [`${time()}  ${text}`, ...log].slice(0, 60));

	const on = {
		tracker(url, status, count) {
			if (status === 'open' && trackers[url] !== 'open') say(`${host(url)}: in the room`);
			trackers[url] = status;
			if (count != null) say(`${host(url)}: ${count} here (you included)`);
		},
		note: say,
		join(peer) {
			peers[peer] = 'someone';
			room?.tell(peer, { type: 'hello', name: me });
		},
		leave(peer) {
			const who = peers[peer];
			delete peers[peer];
			if (who) messages.push({ who, text: 'left', event: true });
		},
		data(peer, d) {
			if (d?.type === 'hello' && typeof d.name === 'string') {
				const first = peers[peer] === 'someone';
				peers[peer] = d.name.slice(0, MAX_NAME) || 'Someone';
				if (first) messages.push({ who: peers[peer], text: 'joined', event: true });
			}
			if (d?.type === 'say' && typeof d.text === 'string' && d.text.trim())
				messages.push({ who: peers[peer] ?? 'Someone', text: d.text.slice(0, MAX_TEXT) });
		}
	};

	const host = (url) => url.replace(/^wss:\/\//, '').replace(/[:/].*$/, '');

	async function join(event) {
		event.preventDefault();
		if (word.trim().length < 3) return;
		phase = 'joining';
		trackers = Object.fromEntries(TRACKERS.map((url) => [url, 'connecting']));
		say('looking for the trackers…');
		const r = await openRoom(PREFIX + word.trim().toLowerCase(), { trackers: TRACKERS, on });
		if (phase !== 'joining') return r.close(); // left (or the page closed) while we were getting ready
		room = r;
		phase = 'joined';
	}

	function leave() {
		room?.close();
		room = null;
		phase = 'setup';
		peers = {};
		trackers = {};
		messages = [];
		log = [];
	}

	function send(event) {
		event.preventDefault();
		const text = draft.trim().slice(0, MAX_TEXT);
		if (!text) return;
		room?.broadcast({ type: 'say', text });
		messages.push({ who: me, text, mine: true, alone: !here.length });
		draft = '';
	}

	$effect(() => {
		messages.length;
		if (list) list.scrollTop = list.scrollHeight;
	});

	const bye = () => room?.close();
	$effect(() => {
		addEventListener('pagehide', bye);
		return () => removeEventListener('pagehide', bye);
	});
	onDestroy(() => {
		phase = 'gone';
		room?.close();
	});
</script>

<p class="step-label">Try it · Live</p>
<h2 class="step-title">Now for real</h2>
<p class="step-lede">
	Open this page on two devices, or send it to someone. Both type <strong>the same secret word</strong>
	and press Join. Your browsers will meet through the public trackers and talk directly. Nothing is
	saved anywhere: reload and it's gone.
</p>

<div class="demo">
	{#if phase === 'setup'}
		<form class="setup" onsubmit={join}>
			<label>
				<span>Your name</span>
				<input bind:value={name} maxlength={MAX_NAME} placeholder="Ana" autocomplete="off" />
			</label>
			<label>
				<span>Secret word</span>
				<input bind:value={word} maxlength="60" placeholder="something only you two know" autocomplete="off" spellcheck="false" />
			</label>
			<button class="join" disabled={word.trim().length < 3}>Join</button>
			<p class="hint">
				Anyone who types the same word joins too, so pick something unusual. Joining tells the
				public trackers your address (like visiting any website).
			</p>
		</form>
	{:else}
		<div class="live">
			<div class="status">
				<span class="chip" class:ok={open}>
					<i></i>{open} of {TRACKERS.length} trackers
				</span>
				<span class="chip" class:ok={here.length}>
					<i></i>
					{#if here.length}
						Talking directly with {here.join(', ')}
					{:else}
						Waiting for someone with the same word…
					{/if}
				</span>
				<button class="leave" onclick={leave}>Leave</button>
			</div>

			<ul class="messages" bind:this={list}>
				{#each messages as m, i (i)}
					{#if m.event}
						<li class="event">{m.who} {m.text}</li>
					{:else}
						<li class:mine={m.mine}>
							{#if !m.mine}<b>{m.who}</b>{/if}
							{m.text}
							{#if m.alone}<small>nobody was here to get this</small>{/if}
						</li>
					{/if}
				{:else}
					<li class="event">
						{phase === 'joining' ? 'Getting ready…' : 'Connected to the room. When someone else joins, they appear above. It can take up to a minute.'}
					</li>
				{/each}
			</ul>

			<form class="compose" onsubmit={send}>
				<input bind:value={draft} maxlength={MAX_TEXT} placeholder={here.length ? 'Say something…' : 'Nobody here yet'} aria-label="Message" />
				<button disabled={!draft.trim()}>Send</button>
			</form>

			<details>
				<summary>What's happening under the hood</summary>
				<ul class="trackers">
					{#each Object.entries(trackers) as [url, state] (url)}
						<li><code>{host(url)}</code> <span class={state}>{state}</span></li>
					{/each}
				</ul>
				<pre>{log.join('\n') || '…'}</pre>
			</details>
		</div>
	{/if}
</div>

<style>
	.demo {
		margin-top: 1.5rem;
		padding: 1.25rem;
		border-radius: var(--radius-lg);
		background: var(--card);
		border: var(--bw) solid var(--line);
		box-shadow: var(--shadow);
	}
	.setup {
		display: grid;
		grid-template-columns: 1fr 1.4fr auto;
		gap: 0.8rem;
		align-items: end;
	}
	label span {
		display: block;
		margin-bottom: 0.3rem;
		font-size: 0.85rem;
		font-weight: 700;
	}
	input {
		width: 100%;
		box-sizing: border-box;
		padding: 0.6rem 0.9rem;
		font: inherit;
		border: var(--bw) solid var(--track-strong);
		border-radius: var(--pill);
		background: var(--paper);
		color: var(--ink);
	}
	button {
		padding: 0.6rem 1.3rem;
		border: 0;
		border-radius: var(--pill);
		background: var(--accent);
		color: #fff;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	.hint {
		grid-column: 1 / -1;
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-soft);
	}
	.status {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.3rem 0.8rem;
		border-radius: var(--pill);
		background: var(--track);
		font-size: 0.82rem;
	}
	.chip i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--muted);
	}
	.chip.ok i {
		background: var(--good);
		box-shadow: 0 0 0 3px var(--good-soft);
	}
	.leave {
		margin-left: auto;
		background: none;
		color: var(--ink-soft);
		border: var(--bw) solid var(--track-strong);
		padding: 0.3rem 0.9rem;
	}
	.messages {
		height: 16rem;
		margin: 1rem 0 0;
		padding: 0.8rem;
		list-style: none;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		border-radius: var(--radius);
		background: var(--paper);
	}
	.messages li {
		align-self: flex-start;
		max-width: 80%;
		padding: 0.4rem 0.75rem;
		border-radius: 14px 14px 14px 4px;
		background: var(--card);
		border: var(--bw) solid var(--line);
		line-height: 1.4;
		overflow-wrap: anywhere;
	}
	.messages li b {
		display: block;
		font-size: 0.75rem;
		color: var(--accent-hover);
	}
	.messages li.mine {
		align-self: flex-end;
		border-radius: 14px 14px 4px 14px;
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.messages li small {
		display: block;
		font-size: 0.7rem;
		opacity: 0.8;
	}
	.messages li.event {
		align-self: center;
		background: none;
		border: 0;
		font-size: 0.8rem;
		color: var(--muted);
		text-align: center;
	}
	.compose {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
	details {
		margin-top: 1rem;
		font-size: 0.85rem;
		color: var(--ink-soft);
	}
	summary {
		cursor: pointer;
		font-weight: 700;
	}
	.trackers {
		margin: 0.6rem 0;
		padding: 0;
		list-style: none;
	}
	.trackers li {
		display: flex;
		gap: 0.6rem;
	}
	.trackers .open {
		color: var(--good);
	}
	.trackers .down {
		color: var(--bad);
	}
	pre {
		max-height: 10rem;
		overflow: auto;
		margin: 0;
		padding: 0.7rem 0.9rem;
		border-radius: var(--radius);
		background: var(--dark);
		color: var(--on-dark);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.5;
	}
	@media (max-width: 640px) {
		.setup {
			grid-template-columns: 1fr;
		}
		.demo {
			padding: 1rem;
		}
	}
</style>
