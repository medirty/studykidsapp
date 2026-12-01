// Confetti hanya di akhir sesi; chunk lazy, tidak dimuat sama sekali bila reduce-motion (D-017 e).
export async function celebrate(reduceMotion: boolean): Promise<void> {
  if (reduceMotion || matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const { default: confetti } = await import('canvas-confetti');
  const css = getComputedStyle(document.documentElement);
  const colors = ['--color-primary', '--color-sunny', '--color-teal', '--color-bubblegum'].map(
    (v) => css.getPropertyValue(v).trim(),
  );
  void confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.7 },
    colors,
    disableForReducedMotion: true,
  });
}
