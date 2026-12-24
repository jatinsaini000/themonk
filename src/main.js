import './style.css';

// ============================================================
// 1. Navbar Scroll Effect & Active Pill Tracking
// ============================================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-pill-link');
const sections = ['hero', 'services', 'packages', 'network', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

const handleNavScroll = () => {
  if (!navbar) return;
  if (window.scrollY > 30) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
};

window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll();

const setActiveNav = (id) => {
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === `#${id}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
};

if ('IntersectionObserver' in window && sections.length > 0) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
  );

  sections.forEach((sec) => navObserver.observe(sec));
}

// ============================================================
// 2. Mobile Menu Toggle
// ============================================================
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

// ============================================================
// 3. Scroll-Reveal Word-by-Word Manifesto (Signature Effect)
// ============================================================
const manifesto = document.getElementById('manifesto-text');
const manifestoWords = manifesto ? Array.from(manifesto.querySelectorAll('.reveal-word')) : [];

const updateManifestoReveal = () => {
  if (!manifesto || manifestoWords.length === 0) return;

  const rect = manifesto.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const start = vh * 0.88;
  const end = vh * 0.2;
  const rawProgress = (start - rect.top) / (start - end + rect.height * 0.35);
  const progress = Math.max(0, Math.min(1, rawProgress));
  const litCount = Math.ceil(progress * manifestoWords.length);

  manifestoWords.forEach((word, index) => {
    if (index < litCount) {
      word.classList.add('lit');
    } else {
      word.classList.remove('lit');
    }
  });
};

let ticking = false;
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateManifestoReveal();
        ticking = false;
      });
      ticking = true;
    }
  },
  { passive: true }
);
updateManifestoReveal();

// ============================================================
// 4. General Section Reveal (.cm-reveal)
// ============================================================
const revealEls = document.querySelectorAll('.cm-reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('visible'));
}

// ============================================================
// 5. Animated Stat Counters
// ============================================================
const counters = document.querySelectorAll('.stat-counter');

const animateCounter = (el) => {
  const target = parseInt(el.getAttribute('data-target') || '0', 10);
  const duration = 1400;
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString('en-IN');

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = target.toLocaleString('en-IN');
    }
  };

  requestAnimationFrame(step);
};

if ('IntersectionObserver' in window && counters.length > 0) {
  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

// ============================================================
// 6. Package Selection Auto-Sync
// ============================================================
const packageDropdown = document.getElementById('package-select');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

const showToast = (msg) => {
  if (!toast || !toastMessage) return;
  toastMessage.textContent = msg;
  toast.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
  }, 3200);
};

document.querySelectorAll('.package-select-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const selectedPkg = btn.getAttribute('data-select-package');
    if (packageDropdown && selectedPkg) {
      packageDropdown.value = selectedPkg;
      packageDropdown.classList.add('ring-2', 'ring-[#9929ea]');
      setTimeout(() => packageDropdown.classList.remove('ring-2', 'ring-[#9929ea]'), 1600);
      const label = selectedPkg.charAt(0).toUpperCase() + selectedPkg.slice(1);
      showToast(`${label} package selected! Complete the form below.`);
    }
  });
});

// ============================================================
// 7. Interactive Role Toggle (Creator / Brand)
// ============================================================
const roleInput = document.getElementById('role-input');
const roleCards = document.querySelectorAll('.role-card');

roleCards.forEach((card) => {
  card.addEventListener('click', () => {
    const role = card.getAttribute('data-role') || 'brand';
    roleCards.forEach((c) => c.classList.remove('active'));
    card.classList.add('active');
    if (roleInput) roleInput.value = role;
  });
});

// ============================================================
// 8. Interactive FAQ Accordion
// ============================================================
const faqItems = document.querySelectorAll('.faq-item');
faqItems.forEach((item) => {
  const toggle = item.querySelector('.faq-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    faqItems.forEach((other) => other.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ============================================================
// 9. Contact Form Submission State
// ============================================================
const contactForm = document.getElementById('campaign-form');
if (contactForm) {
  contactForm.addEventListener('submit', () => {
    showToast('Sending your request to The Monk team...');
    const submitBtn = contactForm.querySelector('button[type="submit"] span:first-child');
    if (submitBtn) {
      submitBtn.textContent = 'Submitting...';
    }
  });
}
