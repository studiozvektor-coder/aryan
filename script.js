/* ==========================================================================
   VEKTOR — Light Editorial Portfolio Controller (Image-Free Cards)
   Synchronous category filtering across pre-rendered editorial cards,
   videos.json sync on HTTP, Quick-Pitch DM & Gmail/Mailto builder, and
   toast notifications.
   ========================================================================== */

(() => {
  "use strict";

  const STUDIO_IG_URL = "https://instagram.com/vektor.studioz";
  const STUDIO_EMAIL = "studiozvektor@gmail.com";

  const workGrid = document.getElementById("workGrid");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toastEl = document.getElementById("toast");

  const pitchRadios = Array.from(document.querySelectorAll('input[name="pitchFormat"]'));
  const creatorHandleInput = document.getElementById("creatorHandle");
  const pitchPreviewEl = document.getElementById("pitchPreview");
  const copyOpenIgBtn = document.getElementById("copyOpenIgBtn");
  const sendGmailPitchBtn = document.getElementById("sendGmailPitchBtn");
  const sendEmailPitchBtn = document.getElementById("sendEmailPitchBtn");

  let activeFilter = "All Work";
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildGmailComposeUrl(subject, body) {
    const params = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: STUDIO_EMAIL,
      su: subject,
      body: body
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  function buildMailtoUrl(subject, body) {
    return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* ------------------------------------------------------------------------
     Portfolio Category Filtering (Image-Free Editorial Cards)
     ------------------------------------------------------------------------ */
  function updateFilterCounts() {
    const cards = workGrid ? Array.from(workGrid.querySelectorAll(".work-card")) : [];
    filterTabs.forEach((tab) => {
      const filter = tab.dataset.filter;
      const countEl = tab.querySelector("[data-count]");
      if (!countEl) return;
      const count =
        filter === "All Work"
          ? cards.length
          : cards.filter((card) => card.dataset.category === filter).length;
      countEl.textContent = String(count);
    });
  }

  function applyFilter(filter) {
    if (!workGrid) return;
    const cards = Array.from(workGrid.querySelectorAll(".work-card"));
    cards.forEach((card) => {
      const match = filter === "All Work" || card.dataset.category === filter;
      card.hidden = !match;
    });
  }

  function initFilters() {
    updateFilterCounts();
    applyFilter(activeFilter);

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const nextFilter = tab.dataset.filter;
        if (!nextFilter || nextFilter === activeFilter) return;

        activeFilter = nextFilter;
        filterTabs.forEach((t) => {
          const isActive = t.dataset.filter === activeFilter;
          t.classList.toggle("is-active", isActive);
          t.setAttribute("aria-selected", String(isActive));
        });

        applyFilter(activeFilter);
      });
    });
  }

  function renderEditorialCard(item) {
    const isBeforeAfter = item.category === "Before & After";
    const deliverables = Array.isArray(item.deliverables) ? item.deliverables : [];

    return `
      <article class="work-card" data-category="${escapeHtml(item.category)}">
        <div class="work-card__top">
          <span class="cat-badge ${isBeforeAfter ? "cat-badge--emerald" : ""}">${escapeHtml(item.category)}</span>
          <span class="niche-tag">${escapeHtml(item.niche || "")}</span>
        </div>
        <div class="work-card__middle">
          <h3 class="work-card__title">${escapeHtml(item.title)}</h3>
          <p class="work-card__desc">${escapeHtml(item.breakdown)}</p>
          ${
            deliverables.length
              ? `<div class="work-card__tags">
                  ${deliverables.map((tag) => `<span class="deliverable-tag">${escapeHtml(tag)}</span>`).join("")}
                </div>`
              : ""
          }
        </div>
        <div class="work-card__footer">
          <span class="format-meta">${escapeHtml(item.format || "")}</span>
          <a
            href="${escapeHtml(item.youtubeUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="watch-link"
          >
            Watch Edit ↗
          </a>
        </div>
      </article>
    `;
  }

  async function syncVideosJsonIfHosted() {
    if (!window.location.protocol.startsWith("http") || !workGrid) return;
    try {
      const response = await fetch("videos.json", { cache: "no-store" });
      if (!response.ok) return;
      const items = await response.json();
      if (!Array.isArray(items) || items.length === 0) return;

      workGrid.innerHTML = items.map(renderEditorialCard).join("");
      updateFilterCounts();
      applyFilter(activeFilter);
    } catch (_) {
      // Keep pre-rendered HTML cards intact
    }
  }

  /* ------------------------------------------------------------------------
     Quick-Pitch Builder & Reliable Email / Gmail Actions
     ------------------------------------------------------------------------ */
  function getSelectedFormat() {
    const selected = document.querySelector('input[name="pitchFormat"]:checked');
    return selected ? selected.value : "Short-Form Reels";
  }

  function buildPitchMessage() {
    const format = getSelectedFormat();
    const handle = creatorHandleInput ? creatorHandleInput.value.trim() : "";
    const intro = handle ? `Hey Aryan / Vektor team — I'm ${handle}.` : "Hey Aryan / Vektor team,";
    return `${intro} I'd like to claim a Free Trial Edit for ${format}. Let me know where I can drop my raw footage link!`;
  }

  function syncPitchPreview() {
    const format = getSelectedFormat();
    const message = buildPitchMessage();
    const subject = `VEKTOR Free Trial Edit — ${format}`;

    if (pitchPreviewEl) {
      pitchPreviewEl.textContent = message;
    }
    if (sendEmailPitchBtn) {
      sendEmailPitchBtn.href = buildMailtoUrl(subject, message);
    }
  }

  function initPitchAndEmail() {
    syncPitchPreview();

    pitchRadios.forEach((radio) => {
      radio.addEventListener("change", syncPitchPreview);
    });

    if (creatorHandleInput) {
      creatorHandleInput.addEventListener("input", syncPitchPreview);
    }

    if (copyOpenIgBtn) {
      copyOpenIgBtn.addEventListener("click", async () => {
        const message = buildPitchMessage();
        try {
          await navigator.clipboard.writeText(message);
          showToast("DM copied! Opening @vektor.studioz on Instagram...");
        } catch (_) {
          showToast("Opening @vektor.studioz on Instagram...");
        }
        window.open(STUDIO_IG_URL, "_blank", "noopener,noreferrer");
      });
    }

    if (sendGmailPitchBtn) {
      sendGmailPitchBtn.addEventListener("click", async () => {
        const format = getSelectedFormat();
        const message = buildPitchMessage();
        const subject = `VEKTOR Free Trial Edit — ${format}`;
        try {
          await navigator.clipboard.writeText(message);
          showToast("Brief copied! Opening Gmail compose...");
        } catch (_) {
          showToast("Opening Gmail compose...");
        }
        window.open(buildGmailComposeUrl(subject, message), "_blank", "noopener,noreferrer");
      });
    }

    document.querySelectorAll("[data-email-action]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const subject = "VEKTOR Free Trial Edit";
        const body = buildPitchMessage();
        try {
          await navigator.clipboard.writeText(STUDIO_EMAIL);
          showToast(`Copied ${STUDIO_EMAIL} & opening Gmail...`);
        } catch (_) {
          showToast(`Opening Gmail for ${STUDIO_EMAIL}...`);
        }
        window.open(buildGmailComposeUrl(subject, body), "_blank", "noopener,noreferrer");
      });
    });

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", async () => {
        const email = copyEmailBtn.dataset.copy || STUDIO_EMAIL;
        try {
          await navigator.clipboard.writeText(email);
          showToast(`Copied ${email} to clipboard`);
        } catch (_) {
          window.location.href = `mailto:${email}`;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal & Mobile Navigation
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    const revealIfInView = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh + 40) {
          el.classList.add("is-visible");
        }
      });
    };

    revealIfInView();

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -16px 0px" }
    );

    targets.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });
  }

  function initMobileNav() {
    if (!navToggle || !mobileMenu) return;

    const setMenuState = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.hidden = !open;
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });
  }

  // Boot synchronously first
  initFilters();
  initPitchAndEmail();
  initScrollReveal();
  initMobileNav();
  syncVideosJsonIfHosted();

  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
