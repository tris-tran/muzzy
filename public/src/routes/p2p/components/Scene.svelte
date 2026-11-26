<script>
	// The stage every step shares: browser A on the left, B on the right, the tracker on top, and
	// (when a step wants them) a STUN server below and a third browser C. The step passes each one
	// as a snippet, says which lines to draw, and calls `send()` to fly a packet from one to another.
	//
	//   lines – [{ from, to, kind: 'ws' | 'stun' | 'direct' | 'faded', label? }]
	//   send(from, to, { label, kind: 'hello' | 'offer' | 'answer' | 'msg' | 'stun', ms, bounce })
	//     resolves when the packet has landed (or bounced back)
	let { a, b, c, tracker, stun, lines = [] } = $props();

	let width = $state(1000);
	let narrow = $derived(width < 620);

	// Where each thing sits, in % of the stage
	// (with a third browser, A and B move up to make room for C underneath)
	const WIDE = { a: [17, 58], b: [83, 58], c: [50, 78], tracker: [50, 15], stun: [50, 86] };
	const NARROW = { a: [25, 56], b: [75, 56], c: [50, 80], tracker: [50, 11], stun: [50, 90] };
	let pos = $derived.by(() => {
		const p = { ...(narrow ? NARROW : WIDE) };
		if (c) {
			p.a = [p.a[0], narrow ? 40 : 45];
			p.b = [p.b[0], narrow ? 40 : 45];
		}
		return p;
	});

	let packets = $state([]);
	let nextId = 0;

	export function send(from, to, { label = '', kind = 'hello', ms = 1500, bounce = false } = {}) {
		const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
		return new Promise((done) => {
			packets.push({ id: ++nextId, from, to, label, kind, ms: quick ? 250 : ms, bounce, done });
		});
	}

	/** Flies a packet: fades in near `from`, travels, fades out at `to` (or turns back halfway) */
	function fly(node, p) {
		const [x0, y0] = pos[p.from];
		const [x1, y1] = pos[p.to];
		const at = (t, extra = {}) => ({ left: `${x0 + (x1 - x0) * t}%`, top: `${y0 + (y1 - y0) * t}%`, ...extra });
		const frames = p.bounce
			? [at(0, { opacity: 0 }), at(0.1, { opacity: 1, offset: 0.08 }), at(0.66, { offset: 0.5 }), at(0.6, { offset: 0.6 }), at(0.1, { opacity: 1, offset: 0.92 }), at(0, { opacity: 0 })]
			: [at(0, { opacity: 0 }), at(0.1, { opacity: 1, offset: 0.1 }), at(0.9, { opacity: 1, offset: 0.9 }), at(1, { opacity: 0 })];
		const anim = node.animate(frames, { duration: p.ms * (p.bounce ? 1.6 : 1), easing: 'ease-in-out', fill: 'forwards' });
		anim.onfinish = () => {
			packets = packets.filter((q) => q.id !== p.id);
			p.done();
		};
	}

	const mid = (l) => [(pos[l.from][0] + pos[l.to][0]) / 2, (pos[l.from][1] + pos[l.to][1]) / 2];
	const nodes = $derived([
		['tracker', tracker],
		['stun', stun],
		['c', c],
		['a', a],
		['b', b]
	].filter(([, snippet]) => snippet));
</script>

<div class="scene" class:narrow bind:clientWidth={width}>
	<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
		{#each lines as l (l.from + l.to)}
			<line
				class={l.kind ?? 'ws'}
				x1={pos[l.from][0]}
				y1={pos[l.from][1]}
				x2={pos[l.to][0]}
				y2={pos[l.to][1]}
				vector-effect="non-scaling-stroke"
			/>
		{/each}
	</svg>

	{#each lines.filter((l) => l.label) as l (l.from + l.to)}
		{@const [x, y] = mid(l)}
		<span class="line-label {l.kind ?? 'ws'}" style="left: {x}%; top: {y}%">{l.label}</span>
	{/each}

	{#each nodes as [key, snippet] (key)}
		<div class="node {key}" style="left: {pos[key][0]}%; top: {pos[key][1]}%">
			{@render snippet()}
		</div>
	{/each}

	{#each packets as p (p.id)}
		<span class="packet {p.kind}" use:fly={p}>
			{#if p.kind === 'offer' || p.kind === 'answer'}<span aria-hidden="true">✉</span>{/if}
			{p.label}
		</span>
	{/each}
</div>

<style>
	.scene {
		position: relative;
		height: clamp(21rem, 50svh, 30rem);
		margin-top: 1.5rem;
		border-radius: var(--radius-lg);
		background:
			radial-gradient(circle at 1px 1px, var(--track-strong) 1px, transparent 0) 0 0 / 22px 22px,
			var(--card);
		border: var(--bw) solid var(--line);
		overflow: hidden;
		--win: 13.5rem;
	}
	.scene.narrow {
		height: 27rem;
		--win: 9.6rem;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	line {
		stroke-width: 2;
		stroke: var(--track-strong);
		transition: opacity 0.4s;
	}
	line.ws {
		stroke: var(--muted);
	}
	line.stun {
		stroke: var(--muted);
		stroke-dasharray: 2 5;
		stroke-linecap: round;
	}
	line.direct {
		stroke: var(--accent);
		stroke-width: 5;
	}
	line.faded {
		stroke: var(--track-strong);
		stroke-dasharray: 6 6;
	}
	.line-label {
		position: absolute;
		transform: translate(-50%, -50%);
		padding: 0.15rem 0.55rem;
		border-radius: var(--pill);
		background: var(--card);
		border: var(--bw) solid var(--line);
		font-size: 0.72rem;
		color: var(--ink-soft);
		white-space: nowrap;
		z-index: 1;
	}
	.line-label.direct {
		color: var(--accent-hover);
		border-color: var(--accent-mid);
		background: var(--accent-soft);
		font-weight: 700;
	}
	.line-label.faded {
		color: var(--muted);
	}
	.narrow .line-label {
		font-size: 0.62rem;
	}
	.node {
		position: absolute;
		transform: translate(-50%, -50%);
		z-index: 2;
	}
	.packet {
		position: absolute;
		z-index: 3;
		transform: translate(-50%, -50%);
		opacity: 0;
		max-width: 12rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		padding: 0.3rem 0.7rem;
		border-radius: var(--pill);
		font-size: 0.78rem;
		font-weight: 700;
		box-shadow: var(--shadow-lift);
		background: var(--card);
		color: var(--ink);
		border: var(--bw) solid var(--line);
		pointer-events: none;
	}
	.packet.offer {
		background: var(--accent-soft);
		border-color: var(--accent-mid);
		color: var(--accent-hover);
		border-radius: 6px;
	}
	.packet.answer {
		background: var(--good-soft);
		border-color: var(--good-light);
		color: var(--good);
		border-radius: 6px;
	}
	.packet.msg {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
		border-radius: 14px 14px 14px 4px;
	}
	.packet.stun {
		font-family: var(--font-mono);
		font-weight: 400;
	}
	.packet.bad {
		background: var(--bad-soft);
		border-color: var(--bad-light);
		color: var(--bad);
	}
	.narrow .packet {
		font-size: 0.68rem;
		max-width: 8rem;
	}
</style>
