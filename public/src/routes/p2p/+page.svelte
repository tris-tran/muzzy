<script>
	// One full-screen step at a time; to add, remove or reorder a step, edit this list: the
	// "keep going" links follow it. The live demo is last, at #demo.
	import Step from '#lib/presentation/Step.svelte';
	import Intro from './steps/Intro.svelte';
	import NoAddress from './steps/NoAddress.svelte';
	import MeetingPoint from './steps/MeetingPoint.svelte';
	import Envelope from './steps/Envelope.svelte';
	import Swap from './steps/Swap.svelte';
	import Direct from './steps/Direct.svelte';
	import Board from './steps/Board.svelte';
	import Recap from './steps/Recap.svelte';
	import Demo from './steps/Demo.svelte';

	// `cue` is the text on the button that leads *to the next* step
	const steps = [
		{ id: 'start', component: Intro, cue: 'Why is that hard?' },
		{ id: 'no-address', component: NoAddress, cue: 'Find a middleman' },
		{ id: 'tracker', component: MeetingPoint, cue: 'Leave a note' },
		{ id: 'envelope', component: Envelope, cue: 'Pass it on' },
		{ id: 'swap', component: Swap, cue: 'Start talking' },
		{ id: 'direct', component: Direct, cue: 'What if nobody is around?' },
		{ id: 'board', component: Board, cue: 'All together' },
		{ id: 'recap', component: Recap, cue: 'Try it for real' },
		{ id: 'demo', component: Demo }
	];
</script>

{#each steps as step, i (step.id)}
	<Step id={step.id} next={steps[i + 1]?.id} cue={step.cue}>
		<step.component />
	</Step>
{/each}
