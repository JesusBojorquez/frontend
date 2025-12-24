export function animateNumber(
  start: number,
  end: number,
  duration: number,
  callback: (value: number) => void
) {
  const range = end - start;
  const startTime = performance.now();

  function update(currentTime: number) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const value = Math.floor(start + range * progress);
    callback(value);

    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}
