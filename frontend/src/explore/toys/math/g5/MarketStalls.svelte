<script lang="ts">
  import type { ToyHost } from '../../../../engine/types';
  import Groups from '../g3/Groups.svelte';
  import { pick2 } from '../g4/g4.logic';
  let host: ToyHost = $props();
</script>

<Groups {...host} icons={{ item: '🍎', ten: '🧺', place: '🏪' }} pick={pick2} />
