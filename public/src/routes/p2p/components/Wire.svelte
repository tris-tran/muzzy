<script>
	// "Show what's actually sent": the real message, folded away for whoever wants it.
	let { title = "Show what's actually sent", children } = $props();
</script>

<details>
	<summary>{title}</summary>
	<div class="body">{@render children()}</div>
</details>

<style>
	details {
		margin-top: 1rem;
		font-size: 0.9rem;
		color: var(--ink-soft);
	}
	summary {
		cursor: pointer;
		font-weight: 700;
		color: var(--accent-hover);
	}
	.body {
		margin-top: 0.6rem;
	}
	.body :global(pre) {
		margin: 0.5rem 0 0;
		padding: 0.8rem 1rem;
		border-radius: var(--radius);
		background: var(--dark);
		color: var(--on-dark);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		line-height: 1.5;
		overflow-x: auto;
	}
	.body :global(p) {
		margin: 0.4rem 0;
		line-height: 1.55;
	}
</style>
