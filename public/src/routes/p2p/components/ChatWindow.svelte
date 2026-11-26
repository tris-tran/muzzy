<script>
	// A tiny browser window with a tiny chat in it. Messages: [{ text, mine, note? }].
	//   onsend – called with the text; leave it out and the box can't be typed in
	//   home   – draws the home router around the window (a dashed fence)
	//   dim    – this browser is closed / away
	let { name, messages = [], onsend = null, status = '', dim = false, home = false, placeholder = 'Type here…' } = $props();

	let draft = $state('');
	let list = $state();

	function submit(event) {
		event.preventDefault();
		const text = draft.trim();
		if (!text || !onsend) return;
		onsend(text);
		draft = '';
	}

	$effect(() => {
		messages.length;
		if (list) list.scrollTop = list.scrollHeight;
	});
</script>

<div class="frame" class:home>
	{#if home}<span class="fence">{name}'s router</span>{/if}
	<div class="win" class:dim>
		<div class="bar">
			<i></i><i></i><i></i>
			<strong>{name}</strong>
			{#if status}<span class="status">{status}</span>{/if}
		</div>
		<ul bind:this={list}>
			{#each messages as m, i (i)}
				<li class:mine={m.mine}>
					{m.text}
					{#if m.note}<small>{m.note}</small>{/if}
				</li>
			{:else}
				<li class="empty">{dim ? 'Closed' : 'No messages yet'}</li>
			{/each}
		</ul>
		<form onsubmit={submit}>
			<input bind:value={draft} {placeholder} maxlength="120" disabled={!onsend || dim} aria-label="Message from {name}" />
			<button disabled={!onsend || dim || !draft.trim()} aria-label="Send">→</button>
		</form>
	</div>
</div>

<style>
	.frame {
		position: relative;
	}
	.frame.home {
		padding: 1.3rem 0.6rem 0.6rem;
		border: 2px dashed var(--track-strong);
		border-radius: var(--radius-lg);
		background: color-mix(in srgb, var(--paper) 70%, transparent);
	}
	.fence {
		position: absolute;
		top: 0.2rem;
		left: 0.7rem;
		font-size: 0.68rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.win {
		width: var(--win, 13.5rem);
		height: 10.5rem;
		display: flex;
		flex-direction: column;
		border-radius: var(--radius);
		background: var(--card);
		border: var(--bw) solid var(--line);
		box-shadow: var(--shadow-lift);
		overflow: hidden;
		transition: opacity 0.4s, filter 0.4s;
	}
	.win.dim {
		opacity: 0.45;
		filter: grayscale(1);
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 0.35rem 0.55rem;
		background: var(--track);
		font-size: 0.75rem;
	}
	.bar i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--track-strong);
	}
	.bar strong {
		margin-left: 0.35rem;
	}
	.status {
		margin-left: auto;
		color: var(--ink-soft);
		font-size: 0.68rem;
		white-space: nowrap;
	}
	ul {
		flex: 1;
		margin: 0;
		padding: 0.45rem;
		list-style: none;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}
	li {
		align-self: flex-start;
		max-width: 85%;
		padding: 0.25rem 0.55rem;
		border-radius: 12px 12px 12px 4px;
		background: var(--track);
		font-size: 0.78rem;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	li.mine {
		align-self: flex-end;
		border-radius: 12px 12px 4px 12px;
		background: var(--accent);
		color: #fff;
	}
	li small {
		display: block;
		font-size: 0.65rem;
		opacity: 0.8;
	}
	li.empty {
		align-self: center;
		margin: auto;
		background: none;
		color: var(--muted);
	}
	form {
		display: flex;
		gap: 0.3rem;
		padding: 0.4rem;
		border-top: var(--bw) solid var(--line);
	}
	input {
		flex: 1;
		min-width: 0;
		padding: 0.3rem 0.5rem;
		font: inherit;
		font-size: 0.78rem;
		border: var(--bw) solid var(--line);
		border-radius: var(--pill);
		background: var(--paper);
		color: var(--ink);
	}
	button {
		width: 1.8rem;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		color: #fff;
		font: inherit;
		cursor: pointer;
	}
	button:disabled {
		background: var(--track-strong);
		cursor: default;
	}
	@media (max-width: 620px) {
		.win {
			height: 9.5rem;
		}
		.frame.home {
			padding: 1.1rem 0.35rem 0.35rem;
		}
		.fence {
			font-size: 0.58rem;
		}
	}
</style>
