/**
 * Lightweight GPU-only Gold-Foil Lift Reveal Engine (no expensive CSS blur filters).
 */
export class FoilReveal {
  constructor() {
    this.revealedCards = new WeakSet();
  }

  prepareContainer(container) {
    container.querySelectorAll("[data-foil]").forEach((el) => {
      el.classList.add("foil-hidden");
      el.classList.remove("foil-visible");
    });
  }

  revealCard(cardEl, force = false) {
    if (!cardEl) return;
    if (!force && this.revealedCards.has(cardEl)) return;
    this.revealedCards.add(cardEl);

    if (force) {
      cardEl.querySelectorAll("[data-foil]").forEach((el) => {
        el.classList.add("foil-hidden");
        el.classList.remove("foil-visible");
      });
    }

    const targets = Array.from(cardEl.querySelectorAll("[data-foil]")).sort(
      (a, b) => Number(a.dataset.seq || 0) - Number(b.dataset.seq || 0)
    );

    targets.forEach((el, idx) => {
      const delay = Number(el.dataset.delay ?? idx * 75);
      setTimeout(() => {
        el.classList.remove("foil-hidden");
        el.classList.add("foil-visible");
      }, delay);
    });
  }

  resetAll(container) {
    this.revealedCards = new WeakSet();
    this.prepareContainer(container);
  }
}
