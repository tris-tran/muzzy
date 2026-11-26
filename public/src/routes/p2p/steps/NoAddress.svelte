<script>
	// Why it isn't that easy: a browser has no address anyone can reach. Ana knocks on Ben's door
	// and his router turns her away.
	import Scene from '../components/Scene.svelte';
	import ChatWindow from '../components/ChatWindow.svelte';
	import Actions from '../components/Actions.svelte';

	let scene = $state();
	let busy = $state(false);
	let caption = $state('');

	async function knock() {
		busy = true;
		caption = 'Ana sends “hi!” towards Ben…';
		await scene.send('a', 'b', { label: 'hi Ben?', kind: 'bad', bounce: true, ms: 1700 });
		caption = 'Ben’s router: “I didn’t ask for this.” Turned away.';
		busy = false;
	}
</script>

<p class="step-label">Step 1 · The problem</p>
<h2 class="step-title">Browsers can't call each other</h2>
<p class="step-lede">
	To send something on the internet you need an address. Websites have a fixed, public one. Your
	browser doesn't: it sits behind your home router, which shares one address with every device in
	the house. Like a doorman, the router only lets in replies to things someone inside asked for.
	Anything else gets turned away.
</p>

<Scene bind:this={scene}>
	{#snippet a()}<ChatWindow name="Ana" home messages={[]} />{/snippet}
	{#snippet b()}<ChatWindow name="Ben" home messages={[]} />{/snippet}
</Scene>

<Actions {caption}>
	<button class="go" onclick={knock} disabled={busy}>Ana tries to reach Ben</button>
</Actions>

<p class="loophole">
	There is one thing a browser <em>can</em> always do: call out to a website. That's the way in.
</p>

<style>
	.loophole {
		margin: 1rem 0 0;
		color: var(--ink-soft);
	}
</style>
