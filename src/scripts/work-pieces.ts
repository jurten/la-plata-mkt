// A mouse opens a piece by resting on it. Everything else is plain HTML and CSS.
// pointermove, not pointerover: only real movement counts, so scrolling past or using the arrow keys
// with the mouse at rest never changes the choice. The short wait skips panels crossed on the way.
const row = document.querySelector<HTMLElement>('[data-work-pieces]');
let timer = 0;
let next: HTMLInputElement | null = null;
const cancel = () => { clearTimeout(timer); next = null; };
row?.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  const choice = (event.target as Element).closest('.work-piece')?.querySelector('input') ?? null;
  if (choice === next) return;
  cancel();
  next = choice;
  if (choice && !choice.checked) timer = window.setTimeout(() => {
    choice.checked = true;
    // The arrow keys go on from the piece in view.
    if (row.contains(document.activeElement)) choice.focus({ preventScroll: true });
  }, 70);
});
row?.addEventListener('pointerleave', cancel);
row?.addEventListener('keydown', cancel);

export {};
