// Animates the preview's editor scroll sync instead of jumping to each new position.
// VS Code syncs by calling window.scroll(x, y) about every 50ms while the editor scrolls,
// so each call retargets an exponential ease that follows the editor without stepping.
(function (win) {
  // Time constant of the ease in ms: smaller follows the editor more tightly
  const TAU = 70;
  // How long to keep swallowing scroll events after the animation lands
  const SETTLE_MS = 120;
  // Calls this soon after load are the initial restore and jump directly
  const LOAD_GRACE_MS = 500;

  const nativeScroll = win.scroll.bind(win);
  const loadedAt = win.performance.now();

  let target = null;
  let position = 0;
  let lastFrame = 0;
  let frame = 0;
  let suppressUntil = 0;

  function reducedMotion() {
    return win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function stop() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    target = null;
  }

  function step(now) {
    const dt = Math.min(now - lastFrame, 100);
    lastFrame = now;
    position += (target - position) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(target - position) < 0.5) {
      position = target;
    }
    suppressUntil = now + SETTLE_MS;
    nativeScroll(win.scrollX, position);

    if (position === target) {
      frame = 0;
      target = null;
    } else {
      frame = win.requestAnimationFrame(step);
    }
  }

  function smoothScroll(x, y) {
    // Leave the options-object form and horizontal scrolls to the browser
    if (typeof x === 'object' || typeof y !== 'number' || x !== win.scrollX) {
      stop();
      return nativeScroll(x, y);
    }
    const now = win.performance.now();
    if (now - loadedAt < LOAD_GRACE_MS || reducedMotion()) {
      stop();
      return nativeScroll(x, y);
    }

    if (target === null) {
      position = win.scrollY;
      lastFrame = now;
      frame = win.requestAnimationFrame(step);
    }
    target = y;
    suppressUntil = now + SETTLE_MS;
  }

  win.scroll = smoothScroll;

  // Keep animation scroll events away from VS Code so it doesn't echo them back to the editor.
  // Capture listeners on the target run before the preview's own bubbling listener.
  win.addEventListener(
    'scroll',
    (event) => {
      if (target !== null || win.performance.now() < suppressUntil) {
        event.stopImmediatePropagation();
      }
    },
    true,
  );

  // Any direct interaction with the preview hands scrolling back to the user
  for (const type of ['wheel', 'keydown', 'pointerdown', 'touchstart']) {
    win.addEventListener(
      type,
      () => {
        stop();
        suppressUntil = 0;
      },
      { capture: true, passive: true },
    );
  }
})(window);
