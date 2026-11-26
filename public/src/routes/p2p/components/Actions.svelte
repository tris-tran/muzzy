<script>
	// The row under a scene: the step's buttons, and a line saying what's happening right now.
	let { caption = '', children } = $props();
</script>

<div class="actions">
	{@render children?.()}
	<p class="caption" aria-live="polite">{caption}</p>
</div>

<style>
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
		margin-top: 1rem;
	}
	.actions :global(.go) {
		padding: 0.55rem 1.15rem;
		border: 0;
		border-radius: var(--pill);
		background: var(--accent);
		color: #fff;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}
	.actions :global(.go:hover) {
		background: var(--accent-hover);
	}
	.actions :global(.go.ghost) {
		background: none;
		color: var(--ink);
		border: var(--bw) solid var(--track-strong);
	}
	.actions :global(.go:disabled) {
		opacity: 0.45;
		cursor: default;
	}
	.caption {
		margin: 0;
		flex: 1 1 16rem;
		color: var(--ink-soft);
		line-height: 1.5;
	}
</style>
