import { WEDDING_CONFIG } from "./wedding-data.js";
import { WeddingAudioEngine } from "./audio-engine.js";
import { RoyalFireworksCanvas } from "./fireworks-canvas.js";
import { StardustCanvas } from "./stardust-canvas.js";
import { FoilReveal } from "./foil-reveal.js";
import { ShahiGateController } from "./door-journey.js";

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function downloadCalendarEvent(ev) {
  const uid = `${ev.id}-${Date.now()}@zarisapphire.invites`;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Zari & Sapphire Atelier//Alizeh Weds Shehryar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;TZID=Asia/Karachi:${ev.calendarStart}`,
    `DTEND;TZID=Asia/Karachi:${ev.calendarEnd}`,
    `SUMMARY:${WEDDING_CONFIG.couple.brideFirst} & ${WEDDING_CONFIG.couple.groomFirst} — ${ev.title}`,
    `LOCATION:${ev.venueName}, ${ev.venueAddress}`,
    `DESCRIPTION:${ev.scriptSubtitle} | Dress Code: ${ev.dressCode} | Google Maps: ${ev.mapUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Alizeh-Shehryar-${ev.id}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

class ShahiBanglaWeddingApp {
  constructor() {
    this.stage = document.getElementById("palace-stage");
    this.deck = document.getElementById("card-deck");
    this.dock = document.getElementById("floating-dock");
    this.progressRail = document.getElementById("progress-rail");
    this.desktopQuickLinks = document.getElementById("desktop-quick-links");

    this.cardCounter = document.getElementById("card-counter");
    this.prevBtn = document.getElementById("prev-card-btn");
    this.nextBtn = document.getElementById("next-card-btn");
    this.dockNextLabel = document.getElementById("dock-next-label");

    this.musicToggleBtn = document.getElementById("music-toggle");
    this.musicStatusLabel = document.getElementById("music-status-label");
    this.musicTrackName = document.getElementById("music-track-name");

    this.audio = new WeddingAudioEngine({
      audioEl: document.getElementById("bg-music"),
      src: WEDDING_CONFIG.audio.src,
      defaultVolume: WEDDING_CONFIG.audio.defaultVolume,
      onStateChange: (playing) => this._syncMusicUI(playing),
    });
    this.fireworks = new RoyalFireworksCanvas(document.getElementById("fireworks-canvas"), {
      onRocketLaunch: (pan) => this.audio.playFireworkLaunch(pan),
      onRocketBurst: (pan, style) => this.audio.playFireworkBurst(pan, style),
    });
    this.stardust = new StardustCanvas(document.getElementById("stardust-canvas"));
    this.foilReveal = new FoilReveal();

    this.cards = [];
    this.activeIndex = 0;
    this.isEnteredPalace = false;

    this._populateStaticContent();
    this._mountEventCards();
    this._collectCardsAndNav();
    this.foilReveal.prepareContainer(this.deck);

    this.gate = new ShahiGateController({
      onUnlockAudioSilently: () => this.audio.unlockSilently(),
      onMainDoorOpen: () => this._handleMainGateOpened(),
    });

    this._initObservers();
    this._bindControls();
  }

  _populateStaticContent() {
    const { brand, gateJourney, hero, invitation, couple, audio, families, finale } =
      WEDDING_CONFIG;

    document.getElementById("studio-brand-name").textContent = brand.studioName;
    document.getElementById("studio-edition-label").textContent = brand.edition;

    document.getElementById("road-eyebrow").textContent = gateJourney.roadEyebrow;
    document.getElementById("road-title").textContent = gateJourney.roadTitle;
    document.getElementById("road-subtitle").textContent = gateJourney.roadSubtitle;
    document.getElementById("walk-road-label").textContent = gateJourney.walkButtonLabel;
    document.getElementById("main-door-eyebrow").textContent = gateJourney.doorEyebrow;
    document.getElementById("main-door-title").textContent = gateJourney.doorTitle;
    document.getElementById("main-door-subtitle").textContent = gateJourney.doorSubtitle;
    document.getElementById("open-main-door-label").textContent = gateJourney.openButtonLabel;

    document.getElementById("hero-bismillah").textContent = hero.bismillahArabic;
    document.getElementById("hero-bismillah-tr").textContent = hero.bismillahTranslation;
    document.getElementById("hero-eyebrow").textContent = hero.eyebrow;
    document.getElementById("hero-announce-prefix").textContent = hero.announcementPrefix;
    document.getElementById("hero-bride-first").textContent = couple.brideFirst;
    document.getElementById("hero-bride-full").textContent = couple.brideFull;
    document.getElementById("hero-groom-first").textContent = couple.groomFirst;
    document.getElementById("hero-groom-full").textContent = couple.groomFull;
    document.getElementById("hero-tagline").textContent = hero.tagline;
    document.getElementById("hero-date-city").textContent = `${couple.weddingDateDisplay} · ${couple.city}`;
    document.getElementById("hero-next-prompt").textContent = hero.nextPrompt;

    document.getElementById("invite-heading").textContent = invitation.heading;
    document.getElementById("invite-verse").textContent = invitation.poeticVerse;
    document.getElementById("invite-verse-ref").textContent = invitation.verseRef;

    const proseEl = document.getElementById("invite-prose");
    proseEl.innerHTML = invitation.bodyLines
      .map((line, i) => {
        const cls = i === 1 ? "invite-couple-highlight" : "invite-line";
        return `<p class="${cls}" data-foil data-seq="${5 + i}">${escapeHtml(line)}</p>`;
      })
      .join("");

    const famGrid = document.getElementById("families-grid");
    famGrid.innerHTML = [families.brideSide, families.groomSide]
      .map(
        (side, idx) => `
          <article class="family-card" data-foil data-seq="${8 + idx}">
            <span class="family-side-label">${escapeHtml(side.label)}</span>
            <h3>${escapeHtml(side.hosts)}</h3>
            <ul>
              ${side.members.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
            </ul>
          </article>
        `
      )
      .join("");

    document.getElementById("hospitality-note").textContent = families.hospitalityNote;

    document.getElementById("finale-eyebrow").textContent = finale.eyebrow;
    document.getElementById("finale-heading").textContent = finale.heading;
    document.getElementById("finale-arabic-dua").textContent = finale.arabicDua;
    document.getElementById("finale-urdu-dua").textContent = finale.urduBlessing;
    document.getElementById("finale-note").textContent = finale.closingNote;
    document.getElementById("finale-signature").textContent = finale.signature;
    document.getElementById("finale-fw-label").textContent = finale.fireworksButtonLabel;

    this.musicTrackName.textContent = audio.trackTitle;
  }

  _mountEventCards() {
    const mount = document.getElementById("events-mount");
    const totalEvents = WEDDING_CONFIG.events.length;

    mount.innerHTML = WEDDING_CONFIG.events
      .map((ev, idx) => {
        const cardIndex = 2 + idx;
        const isLastEvent = idx === totalEvents - 1;
        const nextIdx = cardIndex + 1;
        const nextBtnLabel = isLastEvent
          ? "Next · Duas & Fireworks"
          : `Next · Event 0${idx + 2}: ${WEDDING_CONFIG.events[idx + 1].title}`;

        return `
          <section
            class="invite-card card-event"
            id="card-${cardIndex}"
            data-card-index="${cardIndex}"
            data-label="${escapeHtml(ev.title)}"
          >
            <div class="royal-arch-card event-arch">
              <div class="arch-filigree-border"></div>
              <div class="card-scroll-inner event-inner">
                <div class="event-art-frame">
                  <img
                    src="${escapeHtml(ev.image)}"
                    alt="${escapeHtml(ev.title)} royal celebration venue decor"
                    class="event-art-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div class="event-art-vignette"></div>
                  <span class="event-order-pill" data-foil data-seq="1">${escapeHtml(ev.orderLabel)}</span>
                </div>

                <div class="event-details-body">
                  <h2 class="event-script-title" data-foil data-seq="2">${escapeHtml(ev.title)}</h2>
                  <p class="event-subtitle" data-foil data-seq="3">${escapeHtml(ev.scriptSubtitle)}</p>

                  <div class="event-meta-list">
                    <div class="meta-row" data-foil data-seq="4">
                      <span class="meta-icon" aria-hidden="true">✦</span>
                      <div class="meta-copy">
                        <small>Date &amp; Time</small>
                        <strong>${escapeHtml(ev.date)}</strong>
                        <span>${escapeHtml(ev.time)}</span>
                      </div>
                    </div>

                    <a
                      href="${escapeHtml(ev.mapUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="meta-row meta-row-clickable"
                      data-foil
                      data-seq="5"
                      title="Open ${escapeHtml(ev.venueName)} in Google Maps"
                    >
                      <span class="meta-icon" aria-hidden="true">📍</span>
                      <div class="meta-copy">
                        <small>Venue · Tap for Google Maps ↗</small>
                        <strong>${escapeHtml(ev.venueName)}</strong>
                        <span>${escapeHtml(ev.venueAddress)}</span>
                      </div>
                    </a>

                    <div class="meta-row" data-foil data-seq="6">
                      <span class="meta-icon" aria-hidden="true">❖</span>
                      <div class="meta-copy">
                        <small>Dress Code &amp; Highlights</small>
                        <strong>${escapeHtml(ev.dressCode)}</strong>
                        <span>${escapeHtml(ev.highlights)}</span>
                      </div>
                    </div>
                  </div>

                  <div class="event-actions" data-foil data-seq="7">
                    <a
                      href="${escapeHtml(ev.mapUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-royal-gold compact-btn"
                    >
                      <span>Open Google Maps ↗</span>
                    </a>
                    <button type="button" class="btn-sapphire-outline save-cal-btn" data-event-id="${escapeHtml(ev.id)}">
                      <span>+ Save Date</span>
                    </button>
                  </div>

                  <div class="card-inline-next">
                    <button type="button" class="btn-next-card" data-jump-card="${nextIdx}">
                      <span>${escapeHtml(nextBtnLabel)}</span>
                      <span aria-hidden="true">↓</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        `;
      })
      .join("");

    const sections = Array.from(mount.children);
    sections.forEach((sec) => mount.parentNode.insertBefore(sec, mount));
    mount.remove();
  }

  _collectCardsAndNav() {
    this.cards = Array.from(this.deck.querySelectorAll(".invite-card"));

    this.progressRail.innerHTML = this.cards
      .map(
        (c, i) => `
          <button
            type="button"
            class="rail-dot ${i === 0 ? "active" : ""}"
            data-jump-card="${i}"
            aria-label="Go to ${escapeHtml(c.dataset.label || `Card ${i + 1}`)}"
            title="${escapeHtml(c.dataset.label || `Card ${i + 1}`)}"
          ></button>
        `
      )
      .join("");

    if (this.desktopQuickLinks) {
      this.desktopQuickLinks.innerHTML = this.cards
        .map(
          (c, i) => `
            <button
              type="button"
              class="desktop-nav-pill ${i === 0 ? "active" : ""}"
              data-jump-card="${i}"
            >
              <span class="pill-num">0${i + 1}</span>
              <span class="pill-label">${escapeHtml(c.dataset.label || `Section ${i + 1}`)}</span>
            </button>
          `
        )
        .join("");
    }
  }

  _handleMainGateOpened() {
    this.audio.startOnMainDoorOpen();
    this.fireworks.launchShow(7000);
    this.stardust.start(18);

    this.deck.scrollTop = 0;
    this.foilReveal.revealCard(this.cards[0], true);
    this._setActiveCard(0);

    setTimeout(() => {
      this.isEnteredPalace = true;
      this.stage.classList.add("is-inside-palace");
      this.dock.classList.remove("is-hidden");
      this.progressRail.classList.remove("is-hidden");
    }, 850);
  }

  _initObservers() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.dataset.cardIndex || 0);
          this._setActiveCard(idx);
          if (this.isEnteredPalace) {
            this.foilReveal.revealCard(entry.target);
          }
        });
      },
      { root: this.deck, threshold: 0.52 }
    );

    this.cards.forEach((card) => io.observe(card));
  }

  _setActiveCard(idx) {
    this.activeIndex = idx;
    const total = this.cards.length;
    this.cardCounter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    this.prevBtn.disabled = idx === 0;

    if (idx >= total - 1) {
      this.dockNextLabel.textContent = "Top";
      this.nextBtn.dataset.mode = "top";
    } else {
      this.dockNextLabel.textContent = this.cards[idx + 1].dataset.label || "Next";
      this.nextBtn.dataset.mode = "next";
    }

    this.progressRail.querySelectorAll(".rail-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === idx);
    });

    if (this.desktopQuickLinks) {
      this.desktopQuickLinks.querySelectorAll(".desktop-nav-pill").forEach((pill, i) => {
        pill.classList.toggle("active", i === idx);
      });
    }
  }

  jumpToCard(idx) {
    const target = this.cards[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  _bindControls() {
    document.addEventListener("click", (e) => {
      const jumpBtn = e.target.closest("[data-jump-card]");
      if (jumpBtn) {
        this.jumpToCard(Number(jumpBtn.dataset.jumpCard));
        return;
      }

      const calBtn = e.target.closest(".save-cal-btn");
      if (calBtn) {
        const ev = WEDDING_CONFIG.events.find((x) => x.id === calBtn.dataset.eventId);
        if (ev) {
          downloadCalendarEvent(ev);
          const orig = calBtn.innerHTML;
          calBtn.innerHTML = "<span>✓ Date Saved</span>";
          setTimeout(() => {
            calBtn.innerHTML = orig;
          }, 1800);
        }
      }
    });

    this.prevBtn.addEventListener("click", () => {
      if (this.activeIndex > 0) {
        this.jumpToCard(this.activeIndex - 1);
      }
    });

    this.nextBtn.addEventListener("click", () => {
      if (this.nextBtn.dataset.mode === "top") {
        this.jumpToCard(0);
      } else {
        this.jumpToCard(this.activeIndex + 1);
      }
    });

    this.musicToggleBtn.addEventListener("click", () => {
      this.audio.toggleMusic();
    });

    window.addEventListener("keydown", (e) => {
      if (!this.isEnteredPalace) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        this.jumpToCard(Math.min(this.cards.length - 1, this.activeIndex + 1));
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        this.jumpToCard(Math.max(0, this.activeIndex - 1));
      }
    });

    // Finale: Grand Aerial Fireworks Button with Sound
    document.getElementById("launch-fireworks-btn").addEventListener("click", () => {
      this.audio.ensureSfxReady();
      this.fireworks.triggerCelebrationBurst();
      this._showFinaleToast("✨ Grand royal fireworks illuminating the skies for Alizeh & Shehryar!");
    });

    document.getElementById("share-invite-btn").addEventListener("click", async () => {
      const shareData = {
        title: `${WEDDING_CONFIG.couple.brideFirst} Weds ${WEDDING_CONFIG.couple.groomFirst}`,
        text: "Open the Shahi Bangla doors to celebrate the wedding of Alizeh & Shehryar!",
        url: window.location.href,
      };
      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else if (navigator.clipboard) {
          await navigator.clipboard.writeText(window.location.href);
          this._showFinaleToast("Invitation link copied to clipboard!");
        }
      } catch {
        this._showFinaleToast("Share this Shahi Bangla invite with your loved ones!");
      }
    });

    document.getElementById("replay-journey-btn").addEventListener("click", () => {
      this._replayGate();
    });
  }

  _replayGate() {
    this.isEnteredPalace = false;
    this.fireworks.stopAll();
    this.audio.resetForReplay();
    this.stage.classList.remove("is-inside-palace");
    this.dock.classList.add("is-hidden");
    this.progressRail.classList.add("is-hidden");
    this.deck.scrollTop = 0;
    this._setActiveCard(0);
    this.foilReveal.resetAll(this.deck);
    this.gate.resetToRoad();
  }

  _showFinaleToast(msg) {
    const toast = document.getElementById("finale-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("visible");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove("visible"), 3400);
  }

  _syncMusicUI(playing) {
    this.musicToggleBtn.classList.toggle("is-playing", playing);
    this.musicToggleBtn.setAttribute("aria-pressed", String(playing));
    this.musicStatusLabel.textContent = playing ? "Music On" : "Music Off";
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new ShahiBanglaWeddingApp();
});
