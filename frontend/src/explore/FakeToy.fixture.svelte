<script lang="ts">
  // Mainan palsu hanya untuk test host Explore: satu ketukan = kalimat hasil + "semua sudah dicoba".
  import type { ToyHost } from '../engine/types';

  let { onchange, celebrate }: ToyHost = $props();
  const label = 'Ketuk mainan'; // fixture test saja, bukan teks produk
</script>

<button
  type="button"
  onclick={() => {
    onchange({ id: '2 × 3 = 3 + 3 = 6', en: '2 × 3 = 3 + 3 = 6' });
    celebrate();
  }}
>
  {label}
</button>
