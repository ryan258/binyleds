// Octane: homepage-only toys. Everything here is decoration; the page reads fine without it.
(() => {
  "use strict";

  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Drag the principle cards around the PLAY table. Uses the `translate`
  // property so it composes with the scroll animations' `transform`.
  // ponytail: mouse/pen only; touch keeps native scrolling.
  let z = 10;
  if (fine) {
    for (const card of document.querySelectorAll("[data-octane-drag]")) {
      let x = 0, y = 0, sx = 0, sy = 0;
      card.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        card.setPointerCapture(e.pointerId);
        sx = e.clientX - x; sy = e.clientY - y;
        card.style.zIndex = ++z;
        card.classList.add("is-lifted");
      });
      card.addEventListener("pointermove", (e) => {
        if (!card.hasPointerCapture(e.pointerId)) return;
        x = e.clientX - sx; y = e.clientY - sy;
        card.style.translate = `${x}px ${y}px`;
      });
      const drop = () => card.classList.remove("is-lifted");
      card.addEventListener("pointerup", drop);
      card.addEventListener("pointercancel", drop);
    }
  }

  // Adventure cards lean toward the pointer.
  if (fine && !still) {
    for (const card of document.querySelectorAll("[data-octane-tilt]")) {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--tx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        card.style.setProperty("--ty", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tx", 0);
        card.style.setProperty("--ty", 0);
      });
    }
  }

  // The corner d20 rolls a story prompt. Prompts are flavour only: no prices,
  // no promises the evening has to keep.
  const die = document.querySelector("[data-octane-roll]");
  const result = document.querySelector("[data-octane-roll-result]");
  const face = die?.querySelector("[data-octane-face]");
  const prompts = [
    "The lighthouse turns, and points straight at your street.",
    "A sealed letter arrives with your name on it, in your own handwriting.",
    "The dragon on the bridge would like a word. Several, actually.",
    "Someone says, “I check for traps.” The whole table cheers.",
    "The map unrolls itself across your coffee table.",
    "The spring in the hollow bubbles. Something is coming back up.",
  ];
  if (die && result && face) {
    let hide;
    die.addEventListener("click", () => {
      const roll = 1 + Math.floor(Math.random() * 20);
      const line = roll === 20 ? "Natural 20. Your table gets the best seat in the story."
        : roll === 1 ? "Natural 1. The dragon has notes on your dice technique."
        : prompts[roll % prompts.length];
      face.textContent = roll;
      if (!still) die.firstElementChild.animate(
        { rotate: ["0deg", "1080deg"], scale: [1, 1.5, 1] },
        { duration: 900, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
      result.innerHTML = "";
      const text = document.createElement("p");
      text.textContent = `You rolled ${roll}. ${line}`;
      const link = document.createElement("a");
      link.href = result.dataset.href;
      link.textContent = "Ask about an evening →";
      result.append(text, link);
      result.classList.add("is-shown");
      clearTimeout(hide);
      hide = setTimeout(() => result.classList.remove("is-shown"), 9000);
    });
  }

  // A gold ring trails the pointer and names what the thing under it does.
  // The native cursor stays; this only decorates it.
  if (fine && !still) {
    const ring = document.createElement("div");
    ring.className = "octane-cursor";
    ring.setAttribute("aria-hidden", "true");
    document.body.append(ring);
    addEventListener("pointermove", (e) => {
      ring.style.translate = `${e.clientX}px ${e.clientY}px`;
      ring.style.opacity = 1;
      const target = e.target.closest?.("[data-cursor], a, button, summary");
      ring.dataset.label = target?.dataset.cursor || "";
      ring.classList.toggle("is-active", Boolean(target));
    }, { passive: true });
    document.addEventListener("pointerleave", () => ring.classList.remove("is-active"));
  }
})();
