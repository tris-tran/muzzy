<script>
	// The whole thing in three rows, and the honest limits.
</script>

<p class="step-label">Step 7 · All together</p>
<h2 class="step-title">Three helpers, one direct line</h2>

<ol class="recap">
	<li>
		<span class="tag">WebTorrent tracker</span>
		<div>
			<strong>Finds the others.</strong> A public list of who is in which room. It passes the envelopes
			along and then gets out of the way.
		</div>
	</li>
	<li>
		<span class="tag">STUN server</span>
		<div>
			<strong>A mirror.</strong> Tells each browser what its address looks like from the outside, so it
			can put that on its envelope.
		</div>
	</li>
	<li>
		<span class="tag main">WebRTC</span>
		<div>
			<strong>The line itself.</strong> Writes the envelopes, knocks on both doors at once, and keeps an
			encrypted channel open straight from one browser to the other.
		</div>
	</li>
</ol>

<div class="limits">
	<h3>What it can't do</h3>
	<ul>
		<li>
			<strong>Some networks never open the door.</strong> Strict office networks and some mobile
			providers ignore the knocking trick. Big apps then send everything through a relay server
			(called TURN). I don't run one, so on those networks nobody connects.
		</li>
		<li>
			<strong>The tracker knows who is there.</strong> It sees your public address and the room
			fingerprint. It never sees the messages, but you trust it to pass the envelopes honestly.
		</li>
		<li>
			<strong>Both have to be online.</strong> Unless, like my board, every browser keeps the
			messages and hands them on.
		</li>
	</ul>
</div>

<style>
	.recap {
		margin: 1.8rem 0 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: 0.75rem;
	}
	.recap li {
		display: grid;
		grid-template-columns: 11rem 1fr;
		gap: 1rem;
		align-items: baseline;
		padding: 1rem 1.2rem;
		border-radius: var(--radius);
		background: var(--card);
		border: var(--bw) solid var(--line);
		line-height: 1.55;
		color: var(--ink-soft);
	}
	.recap strong {
		color: var(--ink);
	}
	.tag {
		justify-self: start;
		padding: 0.2rem 0.7rem;
		border-radius: var(--pill);
		background: var(--dark);
		color: var(--on-dark);
		font-size: 0.8rem;
		font-weight: 700;
	}
	.tag.main {
		background: var(--accent);
	}
	.limits {
		margin-top: 2rem;
	}
	h3 {
		margin: 0 0 0.6rem;
		font-size: 1.15rem;
	}
	.limits ul {
		margin: 0;
		padding-left: 1.2rem;
		line-height: 1.6;
		color: var(--ink-soft);
	}
	.limits li {
		margin-bottom: 0.5rem;
	}
	.limits strong {
		color: var(--ink);
	}
	@media (max-width: 600px) {
		.recap li {
			grid-template-columns: 1fr;
			gap: 0.4rem;
		}
	}
</style>
