// Contoh interaksi mockup v3: tombol langkah (bukan alat sungguhan).
document.querySelectorAll('[data-stepper]').forEach((box) => {
  const steps = [...box.querySelectorAll('[data-step]')];
  const dots = [...box.querySelectorAll('.steps-dots li')];
  const next = box.querySelector('[data-next]');
  let i = 0;
  const show = () => {
    steps.forEach((s, k) => { s.hidden = k !== i; });
    dots.forEach((d, k) => { d.className = k < i ? 'done' : k === i ? 'now' : ''; });
    if (next) next.disabled = i === steps.length - 1;
  };
  next?.addEventListener('click', () => { i = Math.min(i + 1, steps.length - 1); show(); });
  show();
});
