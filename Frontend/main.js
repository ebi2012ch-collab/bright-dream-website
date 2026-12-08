'use strict';

(function () {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  const header = document.querySelector('.site-header');

  if (toggle && menu && header) {
    function setMenuOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      menu.classList.toggle('is-open', isOpen);
    }

    toggle.addEventListener('click', function () {
      const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isExpanded);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (
        toggle.getAttribute('aria-expanded') === 'true' &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  // Keep fixed brand legible over both dark and light sections
  if (header) {
    const sections = document.querySelectorAll('main > section');
    function updateHeaderContrast() {
      let onLight = false;
      for (let i = 0; i < sections.length; i += 1) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= 64 && rect.bottom > 64) {
          const isDark =
            sections[i].classList.contains('hero') ||
            sections[i].classList.contains('band--dark') ||
            sections[i].classList.contains('stats-strip') ||
            sections[i].classList.contains('cta-band') ||
            sections[i].classList.contains('page-hero--dark');
          onLight = !isDark;
          break;
        }
      }
      header.classList.toggle('site-header--on-light', onLight);
    }

    window.addEventListener('scroll', updateHeaderContrast, { passive: true });
    window.addEventListener('resize', updateHeaderContrast, { passive: true });
    updateHeaderContrast();
  }

  // Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  // Contact Inquiry Form Validation & Feedback (Frontend-only)
  const form = document.getElementById('inquiry-form');
  if (form) {
    const statusBox = document.getElementById('form-status');

    function setFieldError(id, message) {
      const errorEl = document.getElementById(id + '-error');
      const inputEl = document.getElementById(id);
      if (errorEl) {
        errorEl.textContent = message;
      }
      if (inputEl) {
        inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      let hasErrors = false;

      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const service = form.elements.service.value.trim();
      const message = form.elements.message.value.trim();

      setFieldError('name', '');
      setFieldError('email', '');
      setFieldError('service', '');
      setFieldError('message', '');

      if (!name) {
        setFieldError('name', 'Please enter your full name.');
        hasErrors = true;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError('email', 'Please enter a valid business email address.');
        hasErrors = true;
      }

      if (!service) {
        setFieldError('service', 'Please select a service of interest.');
        hasErrors = true;
      }

      if (!message || message.length < 10) {
        setFieldError('message', 'Please provide a brief overview of your requirements (at least 10 characters).');
        hasErrors = true;
      }

      if (statusBox) {
        statusBox.hidden = false;
        if (hasErrors) {
          statusBox.className = 'form-status form-status--error';
          statusBox.textContent = 'Please review the highlighted fields before submitting your inquiry.';
        } else {
          const submitButton = form.querySelector('button[type="submit"]');
          const replyTo = document.getElementById('replyto');
          if (replyTo) {
            replyTo.value = email;
          }
          if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
          }

          try {
            const response = await fetch('https://formsubmit.co/ajax/Joonadhugaa@gmail.com', {
              method: 'POST',
              headers: {
                'Accept': 'application/json'
              },
              body: new FormData(form)
            });

            if (!response.ok) {
              throw new Error('The inquiry could not be submitted.');
            }

            statusBox.className = 'form-status form-status--success';
            statusBox.textContent = 'Thank you, ' + name + '. Your consultation request has been sent successfully.';
            form.reset();
            if (replyTo) {
              replyTo.value = '';
            }
          } catch (error) {
            statusBox.className = 'form-status form-status--error';
            statusBox.textContent = 'We could not send your inquiry. Please try again or email Joonadhugaa@gmail.com directly.';
          } finally {
            if (submitButton) {
              submitButton.disabled = false;
              submitButton.textContent = 'Request Consultation';
            }
          }
        }
      }
    });
  }

  // Multilingual i18n System (en, am, om)
  const dictionaries = window.BDC_TRANSLATIONS;
  const supportedLangs = ['en', 'am', 'om'];

  function normalizeLang(value) {
    if (!value || typeof value !== 'string') {
      return null;
    }
    const base = value.toLowerCase().split('-')[0];
    return supportedLangs.indexOf(base) !== -1 ? base : null;
  }

  function detectInitialLanguage() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = normalizeLang(params.get('lang'));
      if (fromQuery) {
        return fromQuery;
      }
    } catch (e) {
      // Ignore malformed URL search params
    }

    try {
      const stored = normalizeLang(window.localStorage.getItem('bdc_lang'));
      if (stored) {
        return stored;
      }
    } catch (e) {
      // localStorage may be unavailable in restricted contexts
    }

    const browserLangs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'en'];
    for (let i = 0; i < browserLangs.length; i += 1) {
      const matched = normalizeLang(browserLangs[i]);
      if (matched) {
        return matched;
      }
    }

    return 'en';
  }

  function applyLanguage(lang) {
    if (!dictionaries) {
      return;
    }
    const targetLang = supportedLangs.indexOf(lang) !== -1 ? lang : 'en';
    const dict = dictionaries[targetLang] || dictionaries.en;

    document.documentElement.lang = targetLang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      const spec = el.getAttribute('data-i18n-attr');
      if (!spec) {
        return;
      }
      spec.split(',').forEach(function (pair) {
        const parts = pair.split(':');
        if (parts.length !== 2) {
          return;
        }
        const attrName = parts[0].trim();
        const key = parts[1].trim();
        if (attrName && key && Object.prototype.hasOwnProperty.call(dict, key)) {
          el.setAttribute(attrName, dict[key]);
        }
      });
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === targetLang));
    });

    try {
      window.localStorage.setItem('bdc_lang', targetLang);
    } catch (e) {
      // Ignore storage errors
    }
  }

  if (dictionaries) {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextLang = btn.getAttribute('data-lang');
        if (nextLang) {
          applyLanguage(nextLang);
        }
      });
    });

    applyLanguage(detectInitialLanguage());
  }

  // Experience Stats Count-Up (once on viewport entry, respects reduced motion)
  const statsStrip = document.querySelector('.stats-strip');
  const statValues = document.querySelectorAll('.stats-strip__value[data-count-target]');
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (statsStrip && statValues.length && !prefersReducedMotion && typeof IntersectionObserver === 'function') {
    const durationMs = 800;

    function animateStats() {
      const startTime = performance.now();

      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        statValues.forEach(function (el) {
          const target = Number(el.getAttribute('data-count-target')) || 0;
          const suffix = el.getAttribute('data-count-suffix') || '';
          const current = Math.round(eased * target);
          el.textContent = progress >= 1 ? String(target) + suffix : String(current);
        });

        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      }

      window.requestAnimationFrame(step);
    }

    const statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          statsObserver.disconnect();
          animateStats();
        }
      });
    }, { threshold: 0.35 });

    statsObserver.observe(statsStrip);
  }
})();
