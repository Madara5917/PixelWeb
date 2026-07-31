/* =========================================================
   PIXELFORGE — script.js
   Vanilla JS only. No dependencies.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     1. LOADING SCREEN
  --------------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
    }, 1200);
  });

  /* ---------------------------------------------------------
     2. CUSTOM CURSOR
  --------------------------------------------------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    };
    animateRing();

    const hoverTargets = document.querySelectorAll('a, button, input, textarea, .service-card, .project-card, .price-card, .about-card, .testimonial-card');
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('hovered'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('hovered'));
    });
  }

  /* ---------------------------------------------------------
     3. SCROLL PROGRESS BAR
  --------------------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  const updateScrollProgress = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  };

  /* ---------------------------------------------------------
     4. NAVBAR — scroll state, active link, mobile toggle
  --------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navLinkItems = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const updateNavbar = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('open');
  });

  navLinkItems.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
    });
  });

  const setActiveLink = () => {
    let current = sections[0]?.id;
    const scrollPos = window.scrollY + 140;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop) current = sec.id;
    });
    navLinkItems.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  };

  /* ---------------------------------------------------------
     5. BACK TO TOP BUTTON
  --------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  const toggleBackToTop = () => {
    backToTop.classList.toggle('visible', window.scrollY > 600);
  };
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------
     6. COMBINED SCROLL HANDLER (perf: rAF-throttled)
  --------------------------------------------------------- */
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        updateScrollProgress();
        updateNavbar();
        setActiveLink();
        toggleBackToTop();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  });
  // Initial call
  updateScrollProgress(); updateNavbar(); setActiveLink(); toggleBackToTop();

  /* ---------------------------------------------------------
     7. SCROLL-TRIGGERED REVEAL ANIMATIONS (IntersectionObserver)
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------------------------------------------------
     8. ANIMATED COUNTERS (stat cards)
  --------------------------------------------------------- */
  const counters = document.querySelectorAll('.stat-num');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  /* ---------------------------------------------------------
     9. TYPING ANIMATION FOR HERO HEADING
  --------------------------------------------------------- */
  const typeLine1 = document.getElementById('typeLine1');
  const typeLine2 = document.getElementById('typeLine2');

  const typeText = (el, text, speed, callback) => {
    el.textContent = '';
    el.style.opacity = '1';
    let i = 0;
    const type = () => {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(type, speed);
      } else if (callback) {
        callback();
      }
    };
    type();
  };

  const runTypingSequence = () => {
    const line1Text = typeLine1.textContent.trim();
    const line2Text = typeLine2.textContent.trim();
    typeText(typeLine1, line1Text, 45, () => {
      typeText(typeLine2, line2Text, 45);
    });
  };

  // Start typing shortly after loader hides
  setTimeout(runTypingSequence, 1300);

  /* ---------------------------------------------------------
     10. FLOATING PARTICLES (hero background)
  --------------------------------------------------------- */
  const particlesContainer = document.getElementById('particles');
  const PARTICLE_COUNT = 30;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    const size = Math.random() * 2 + 2;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-10px';
    p.style.animationDuration = (Math.random() * 10 + 10) + 's';
    p.style.animationDelay = (Math.random() * 10) + 's';
    particlesContainer.appendChild(p);
  }

  /* ---------------------------------------------------------
     11. PARALLAX HERO BACKGROUND (mouse move)
  --------------------------------------------------------- */
  const heroVisual = document.querySelector('.hero-visual');
  const glowBlue = document.querySelector('.glow-blue');
  const glowPurple = document.querySelector('.glow-purple');

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelector('.hero')?.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const xPct = (e.clientX / innerWidth - 0.5);
      const yPct = (e.clientY / innerHeight - 0.5);

      if (heroVisual) {
        heroVisual.style.transform = `translate(${xPct * 18}px, ${yPct * 18}px)`;
      }
      if (glowBlue) glowBlue.style.transform = `translate(${xPct * -30}px, ${yPct * -30}px)`;
      if (glowPurple) glowPurple.style.transform = `translate(${xPct * 30}px, ${yPct * 30}px)`;
    });
  }

  /* ---------------------------------------------------------
     12. RIPPLE EFFECT ON BUTTONS
  --------------------------------------------------------- */
  document.querySelectorAll('.ripple').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------------------------------------------------------
     13. CONTACT FORM VALIDATION + FAKE SUBMISSION
  --------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const submitLabel = document.getElementById('submitLabel');

  const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    const fields = ['name', 'email', 'subject', 'message'];
    fields.forEach(id => {
      const input = document.getElementById(id);
      const group = input.closest('.form-group');
      const value = input.value.trim();
      let fieldValid = value.length > 0;

      if (id === 'email' && fieldValid) {
        fieldValid = isValidEmail(value);
      }

      group.classList.toggle('error', !fieldValid);
      if (!fieldValid) isValid = false;
    });

    if (!isValid) return;

    submitLabel.textContent = 'Sending...';
    contactForm.querySelector('button[type="submit"]').style.pointerEvents = 'none';

    setTimeout(() => {
      submitLabel.textContent = 'Message Sent ✓';
      contactForm.reset();
      setTimeout(() => {
        submitLabel.textContent = 'Send Message';
        contactForm.querySelector('button[type="submit"]').style.pointerEvents = '';
      }, 2200);
    }, 900);
  });

  // Clear error state as the user types
  contactForm.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('input', () => {
      field.closest('.form-group').classList.remove('error');
    });
  });

  /* ---------------------------------------------------------
     14. NEWSLETTER FORM (footer)
  --------------------------------------------------------- */
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input');
    const btn = newsletterForm.querySelector('button');
    if (!input.value.trim()) return;
    const original = btn.innerHTML;
    btn.innerHTML = '✓';
    input.value = '';
    setTimeout(() => { btn.innerHTML = original; }, 1800);
  });

  /* ---------------------------------------------------------
     15. FOOTER YEAR
  --------------------------------------------------------- */
  document.getElementById('year').textContent = new Date().getFullYear();

});
