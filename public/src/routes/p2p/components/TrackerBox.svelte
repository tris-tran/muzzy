<script>
	// The tracker: a public server whose only job is "who else is in this room?".
	//   rooms – [{ hash, who: ['Ana', 'Ben'] }]
	//   state – 'on' | 'faded' | 'off'
	let { rooms = [], state = 'on', note = '' } = $props();
</script>

<div class="tracker {state}">
	<div class="head">
		<span class="icon" aria-hidden="true">⌘</span>
		<div>
			<strong>Tracker</strong>
			<span class="host">{state === 'off' ? 'switched off' : 'tracker.openwebtorrent.com'}</span>
		</div>
	</div>
	{#if rooms.length}
		<ul>
			{#each rooms as r (r.hash)}
				<li><code>{r.hash.slice(0, 8)}…</code> <span>{r.who.join(', ') || 'nobody'}</span></li>
			{/each}
		</ul>
	{/if}
	{#if note}<p class="note">{note}</p>{/if}
</div>

<style>
	.tracker {
		min-width: 11rem;
		max-width: 15rem;
		padding: 0.55rem 0.75rem;
		border-radius: var(--radius);
		background: var(--dark);
		color: var(--on-dark);
		box-shadow: var(--shadow-lift);
		transition: opacity 0.5s, filter 0.5s;
	}
	.tracker.faded {
		opacity: 0.4;
	}
	.tracker.off {
		opacity: 0.25;
		filter: grayscale(1);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}
	.icon {
		display: grid;
		place-items: center;
		width: 1.7rem;
		height: 1.7rem;
		border-radius: 8px;
		background: var(--accent);
	}
	strong {
		display: block;
		font-size: 0.85rem;
	}
	.host {
		display: block;
		font-size: 0.65rem;
		opacity: 0.65;
	}
	ul {
		margin: 0.45rem 0 0;
		padding: 0.4rem 0 0;
		list-style: none;
		border-top: 1px solid rgba(255, 255, 255, 0.15);
		font-size: 0.72rem;
	}
	li {
		display: flex;
		gap: 0.5rem;
		justify-content: space-between;
	}
	code {
		font-family: var(--font-mono);
		color: var(--tag);
	}
	.note {
		margin: 0.35rem 0 0;
		font-size: 0.68rem;
		opacity: 0.75;
	}
	@media (max-width: 620px) {
		.tracker {
			min-width: 9rem;
			max-width: 11rem;
			padding: 0.45rem 0.6rem;
		}
		.host {
			display: none;
		}
	}
</style>
