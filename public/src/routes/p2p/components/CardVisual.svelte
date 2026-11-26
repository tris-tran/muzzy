<script>
	// The landing page's still of this explainer: two tiny windows, the tracker above them, and a
	// message bubble crossing the direct line between them.
</script>

<div class="card-visual">
	<span class="tracker">Tracker</span>
	<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		<line x1="22" y1="60" x2="50" y2="20" vector-effect="non-scaling-stroke" />
		<line x1="78" y1="60" x2="50" y2="20" vector-effect="non-scaling-stroke" />
		<line class="direct" x1="22" y1="60" x2="78" y2="60" vector-effect="non-scaling-stroke" />
	</svg>
	<span class="win left"><i></i><b></b><b class="short"></b></span>
	<span class="win right"><i></i><b class="short"></b><b></b></span>
	<span class="bubble">hi!</span>
</div>

<style>
	.card-visual {
		position: relative;
		height: 100%;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	line {
		stroke: var(--track-strong);
		stroke-width: 2;
		stroke-dasharray: 5 5;
	}
	line.direct {
		stroke: var(--accent);
		stroke-width: 4;
		stroke-dasharray: none;
	}
	.tracker,
	.win,
	.bubble {
		position: absolute;
		transform: translate(-50%, -50%);
	}
	.tracker {
		left: 50%;
		top: 20%;
		padding: 0.3rem 0.8rem;
		border-radius: 8px;
		background: var(--dark);
		color: var(--on-dark);
		font-size: 0.75rem;
		font-weight: 700;
		opacity: 0.55;
	}
	.win {
		top: 60%;
		width: 26%;
		height: 46%;
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 18px 8px 8px;
		box-sizing: border-box;
		border-radius: 10px;
		background: var(--card);
		border: 1px solid var(--line);
		box-shadow: var(--shadow-lift);
	}
	.win i {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 12px;
		border-radius: 10px 10px 0 0;
		background: var(--track);
	}
	.win b {
		height: 9px;
		width: 70%;
		border-radius: 6px;
		background: var(--track-strong);
	}
	.win b.short {
		width: 45%;
		align-self: flex-end;
		background: var(--accent-mid);
	}
	.left {
		left: 22%;
	}
	.right {
		left: 78%;
	}
	.bubble {
		top: 60%;
		padding: 0.2rem 0.6rem;
		border-radius: 12px 12px 12px 4px;
		background: var(--accent);
		color: #fff;
		font-size: 0.75rem;
		font-weight: 700;
		animation: cross 3s ease-in-out infinite;
	}
	@keyframes cross {
		0%,
		10% {
			left: 34%;
			opacity: 0;
		}
		20% {
			opacity: 1;
		}
		80% {
			opacity: 1;
		}
		90%,
		100% {
			left: 66%;
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bubble {
			animation: none;
			left: 50%;
		}
	}
</style>
