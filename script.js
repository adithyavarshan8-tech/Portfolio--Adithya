/* ============================================================
   PORTFOLIO JAVASCRIPT
   Author: A. Adithya Varshan
   
   Handles: typing animation, scroll reveals, navbar state,
   mobile menu, form validation, active nav highlighting.
   
   No external dependencies — pure vanilla JS.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── CONSTANTS ────────────────────────────────────────────
  const TYPING_SPEED     = 65;   // ms per character
  const TYPING_PAUSE     = 1800; // ms pause between phrases
  const TYPING_DELETE    = 35;   // ms per character when deleting
  const SCROLL_THRESHOLD = 50;   // px before navbar gets glass effect

  const TYPING_PHRASES = [
    'Aspiring SOC Analyst',
    'Cybersecurity Student',
    'Threat Hunter in Training',
    'Python Scripter',
    'SIEM Enthusiast'
  ];

  // ── DOM REFERENCES ───────────────────────────────────────
  const navbar     = document.getElementById('navbar');
  const navToggle  = document.getElementById('navToggle');
  const navLinks   = document.getElementById('navLinks');
  const typingText = document.getElementById('typingText');
  const typingCursor = document.getElementById('typingCursor');
  const contactForm = document.getElementById('contactForm');

  // ── TYPING ANIMATION ────────────────────────────────────
  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;

  function typeEffect() {
    const currentPhrase = TYPING_PHRASES[phraseIndex];

    if (!isDeleting) {
      // Typing forward
      typingText.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentPhrase.length) {
        // Finished typing — pause, then start deleting
        isDeleting = true;
        setTimeout(typeEffect, TYPING_PAUSE);
        return;
      }
      setTimeout(typeEffect, TYPING_SPEED);
    } else {
      // Deleting
      typingText.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        // Finished deleting — move to next phrase
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
        setTimeout(typeEffect, 400);
        return;
      }
      setTimeout(typeEffect, TYPING_DELETE);
    }
  }

  // Start typing animation
  if (typingText) {
    setTimeout(typeEffect, 800);
  }

  // ── NAVBAR — Glass Effect on Scroll ──────────────────────
  function handleNavScroll() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // Initial check

  // ── NAVBAR — Active Link Highlighting ────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  function highlightActiveNav() {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navAnchors.forEach((a) => {
          a.classList.remove('active');
          if (a.getAttribute('href') === '#' + sectionId) {
            a.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightActiveNav, { passive: true });
  highlightActiveNav();

  // ── MOBILE MENU TOGGLE ───────────────────────────────────
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // ── SCROLL REVEAL ANIMATION ──────────────────────────────
  const revealElements = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right'
  );

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          revealObserver.unobserve(entry.target); // Animate once
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // ── CONTACT FORM VALIDATION ──────────────────────────────
  // Sanitize function — strips HTML tags and trims
  function sanitize(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML.trim();
  }

  // Validation rules
  function validateName(value) {
    const cleaned = value.trim();
    return cleaned.length >= 2 && cleaned.length <= 100 && /^[a-zA-Z\s.\-']+$/.test(cleaned);
  }

  function validateEmail(value) {
    const cleaned = value.trim();
    // RFC 5322-ish email regex
    return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/.test(cleaned)
      && cleaned.length <= 254;
  }

  function validateSubject(value) {
    const cleaned = value.trim();
    return cleaned.length >= 3 && cleaned.length <= 200;
  }

  function validateMessage(value) {
    const cleaned = value.trim();
    return cleaned.length >= 10 && cleaned.length <= 2000;
  }

  // Show/hide field errors
  function setFieldError(groupId, hasError) {
    const group = document.getElementById(groupId);
    if (group) {
      if (hasError) {
        group.classList.add('error');
      } else {
        group.classList.remove('error');
      }
    }
  }

  // Real-time validation on blur
  const fieldValidators = [
    { id: 'contactName',    group: 'nameGroup',    validator: validateName },
    { id: 'contactEmail',   group: 'emailGroup',   validator: validateEmail },
    { id: 'contactSubject', group: 'subjectGroup', validator: validateSubject },
    { id: 'contactMessage', group: 'messageGroup', validator: validateMessage }
  ];

  fieldValidators.forEach(({ id, group, validator }) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('blur', () => {
        if (input.value.trim() !== '') {
          setFieldError(group, !validator(input.value));
        }
      });
      // Clear error on input
      input.addEventListener('input', () => {
        setFieldError(group, false);
      });
    }
  });

  // Form submission
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name    = document.getElementById('contactName').value;
      const email   = document.getElementById('contactEmail').value;
      const subject = document.getElementById('contactSubject').value;
      const message = document.getElementById('contactMessage').value;

      let isValid = true;

      if (!validateName(name)) {
        setFieldError('nameGroup', true);
        isValid = false;
      }
      if (!validateEmail(email)) {
        setFieldError('emailGroup', true);
        isValid = false;
      }
      if (!validateSubject(subject)) {
        setFieldError('subjectGroup', true);
        isValid = false;
      }
      if (!validateMessage(message)) {
        setFieldError('messageGroup', true);
        isValid = false;
      }

      if (!isValid) return;

      // Sanitize values (front-end only — would be sent to backend in production)
      const sanitizedData = {
        name:    sanitize(name),
        email:   sanitize(email),
        subject: sanitize(subject),
        message: sanitize(message)
      };

      // Log sanitized data (no backend to send to)
      console.log('[Contact Form] Sanitized submission:', sanitizedData);

      // Show success state
      contactForm.style.display = 'none';
      const successEl = document.getElementById('formSuccess');
      if (successEl) {
        successEl.classList.add('show');
      }

      // Reset after 5 seconds
      setTimeout(() => {
        contactForm.reset();
        contactForm.style.display = '';
        if (successEl) successEl.classList.remove('show');
        // Clear all errors
        fieldValidators.forEach(({ group }) => setFieldError(group, false));
      }, 5000);
    });
  }

  // ── SMOOTH SCROLL FOR CTA BUTTONS ───────────────────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── CURRENT YEAR IN FOOTER ──────────────────────────────
  const yearEl = document.querySelector('.footer-copy');
  if (yearEl) {
    const currentYear = new Date().getFullYear();
    yearEl.innerHTML = yearEl.innerHTML.replace('2026', currentYear);
  }

  // ── CONSOLE EASTER EGG ─────────────────────────────────
  console.log(
    '%c🛡️ A. Adithya Varshan — Aspiring SOC Analyst',
    'color: #00d4ff; font-size: 14px; font-weight: bold;'
  );
  console.log(
    '%cThis site follows OWASP front-end security best practices.',
    'color: #00ff88; font-size: 11px;'
  );
});
