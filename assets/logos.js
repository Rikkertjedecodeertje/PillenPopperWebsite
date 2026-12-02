// Keep every outlet visible when scripting is unavailable or reduced motion is requested.
const strip = document.querySelector('.press-strip');
if (strip) {
  const control = strip.querySelector('.motion-control');
  const track = strip.querySelector('.logo-track');
  const band = track.firstElementChild;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let duplicate;
  let paused = false;

  function setMotion() {
    if (media.matches) {
      duplicate?.remove();
      duplicate = null;
      strip.classList.remove('moving', 'paused');
      control.hidden = true;
      return;
    }
    if (!duplicate) {
      duplicate = band.cloneNode(true);
      duplicate.setAttribute('aria-hidden', 'true');
      track.append(duplicate);
    }
    strip.classList.add('moving');
    strip.classList.toggle('paused', paused);
    control.textContent = paused ? control.dataset.play : control.dataset.pause;
    control.hidden = false;
  }
  control.addEventListener('click', () => {
    paused = !paused;
    setMotion();
  });
  media.addEventListener('change', setMotion);
  setMotion();
}
