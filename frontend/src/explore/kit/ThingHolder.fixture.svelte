<script lang="ts">
  // Test helper: renders a Thing inside a ThingVoice provider.
  import Thing from './Thing.svelte';
  import { provideThingVoice, type ThingVoice } from './thingVoice';
  let {
    voice,
    thing,
  }: {
    voice: ThingVoice;
    thing: { icon: string; label: string; onpick: () => void; ondrop: (t: string | null) => void };
  } = $props();
  // svelte-ignore state_referenced_locally
  provideThingVoice(voice);
</script>

<Thing {...thing} />
