(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile nav toggle ---------- */
  function initNavToggle() {
    const toggle = document.getElementById('nav-toggle');
    const links = document.getElementById('nav-links');
    if (!toggle || !links) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Άνοιγμα μενού');
      links.classList.remove('is-open');
    }
    function openMenu() {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Κλείσιμο μενού');
      links.classList.add('is-open');
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeMenu(); else openMenu();
    });

    links.addEventListener('click', (e) => {
      if (e.target instanceof HTMLElement && e.target.tagName === 'A') closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      const target = e.target;
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        target instanceof Node &&
        !links.contains(target) &&
        !toggle.contains(target)
      ) {
        closeMenu();
      }
    });
  }

  /* ---------- IntersectionObserver scroll reveals (one-shot baseline for .reveal) ----------
     threshold 0 + a POSITIVE bottom rootMargin only: a negative margin can leave elements
     permanently hidden when the page loads scrolled (e.g. a #hash deep link) because the
     target never crosses a shrunk viewport band. Positive margin fires slightly before the
     element enters, never traps it. Covers both plain .reveal (fade-up) and .reveal--words
     (the "Σήμερα στον πάγκο" chalkboard list — CSS reads the same .is-visible class to
     stagger its inner .w word-spans via transition-delay). */
  function initReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px 20% 0px' });

    targets.forEach((t) => io.observe(t));
  }

  /* ---------- Magnetic button (fine pointers only) ---------- */
  function initMagnetic() {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches || prefersReducedMotion) return;

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      let raf = null;

      btn.addEventListener('pointerenter', () => btn.classList.remove('is-releasing'));

      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.3;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          btn.style.transform = `translate(${x}px, ${y}px)`;
          raf = null;
        });
      });

      btn.addEventListener('pointerleave', () => {
        btn.classList.add('is-releasing');
        btn.style.transform = '';
      });
    });
  }

  /* ---------- Re-settle deep-link scroll position after late layout shifts (webfont swap) ----------
     A hash like #trapezi jumps instantly on load, before Caudex/Gentium Plus swap in. The
     fallback-to-webfont reflow can leave the page scrolled to a stale position. Re-align once
     fonts settle. */
  function initHashScrollFix() {
    if (!location.hash) return;
    let target;
    try {
      target = document.querySelector(location.hash);
    } catch (err) {
      return;
    }
    if (!target) return;

    const settled = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    settled.then(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          target.scrollIntoView({ block: 'start', behavior: 'auto' });
        });
      });
    });
  }

  /* ---------- Reservation demo success state (no backend) ---------- */
  function initReservationForm() {
    const form = document.getElementById('reservation-form');
    const success = document.getElementById('form-success');
    const successName = document.getElementById('form-success-name');
    const successCode = document.getElementById('form-success-code');
    const resetBtn = document.getElementById('form-reset');
    if (!form || !success) return;

    const SPOTS = ['δίπλα στο κύμα', 'κάτω από τη συκιά', 'με θέα το ηλιοβασίλεμα', 'στην άκρη της αυλής'];

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const nameField = form.elements.namedItem('name');
      const name = nameField && 'value' in nameField ? nameField.value.trim() : '';
      if (successName) successName.textContent = name ? `, ${name}` : '';

      if (successCode) {
        const table = Math.floor(Math.random() * 24) + 1;
        const spot = SPOTS[Math.floor(Math.random() * SPOTS.length)];
        successCode.textContent = `Τραπέζι Νο. ${table}, ${spot}`;
      }

      form.hidden = true;
      success.hidden = false;
      success.focus();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        success.hidden = true;
        form.hidden = false;
        const nameInput = document.getElementById('f-name');
        if (nameInput) nameInput.focus();
      });
    }
  }

  initNavToggle();
  initReveal();
  initMagnetic();
  initHashScrollFix();
  initReservationForm();
})();
