// Safari changes the visible height as its controls move. Keep the same reading
// layout and scroll distances until a width change (including rotation).
const phone = matchMedia('(max-width: 700px) and (pointer: coarse)');
let width = 0;
let height = 0;

export function sceneHeight() {
  const root = document.documentElement;
  if (!phone.matches) return root.clientHeight;
  if (width !== root.clientWidth) {
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;height:100svh;pointer-events:none';
    document.body.append(probe);
    height = probe.offsetHeight || root.clientHeight;
    probe.remove();
    width = root.clientWidth;
    root.style.setProperty('--scene-height', `${height}px`);
  }
  return height;
}

function updateViewport() {
  if (phone.matches) sceneHeight();
  else if (width) {
    width = 0;
    document.documentElement.style.removeProperty('--scene-height');
  }
}
updateViewport();
window.addEventListener('resize', updateViewport, { passive: true });
phone.addEventListener('change', updateViewport);
