<script lang="ts">
  // Alat palsu hanya untuk test host Explore: menampilkan angka dari `rng` dan memanggil `onchange` saat diketuk.
  import type { ExploreToolProps } from '../engine/types';

  let { rng, onchange }: ExploreToolProps<unknown, unknown> = $props();
  const label = 'Ketuk alat'; // fixture test saja, bukan teks produk
  const seed = $derived(rng.int(0, 999999));
</script>

<p data-testid="seed">{seed}</p>
<button type="button" onclick={() => onchange({ id: 'tiga', en: 'three' })}>{label}</button>
