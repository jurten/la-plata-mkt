// Choosing a piece is plain HTML and CSS. This keeps the chosen name under the finger when a
// capture above it closes, and loads the other captures before they are asked for.
const root = document.querySelector<HTMLElement>('[data-work-pieces]');
if (root) {
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  let chosen = radios.find(radio => radio.checked);
  root.addEventListener('change', event => {
    const next = event.target as HTMLInputElement;
    const top = () => next.parentElement!.getBoundingClientRect().top;
    if (chosen) chosen.checked = true;
    const before = top();
    next.checked = true;
    chosen = next;
    const moved = top() - before;
    if (moved) scrollBy({ top: moved, behavior: 'instant' });
  });
  const near = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    near.disconnect();
    root.querySelectorAll('img').forEach(image => { image.loading = 'eager'; });
  }, { rootMargin: '600px 0px' });
  near.observe(root);
}

export {};
