import './style.css';

// ============================================================
// 0. Opening Logo Preloader (Curtain Reveal)
// ============================================================
const preloader = document.getElementById('monk-preloader');
const preloaderFill = document.getElementById('preloader-fill');
const preloaderPercent = document.getElementById('preloader-percent');

if (preloader) {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finishPreloader = () => {
    preloader.classList.add('done');
    document.body.classList.remove('is-loading');
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 900);
  };

  if (prefersReduced) {
    finishPreloader();
  } else {
    const duration = 1650;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      // Smooth ease-out curve so it feels snappy and editorial
      const eased = 1 - Math.pow(1 - raw, 2.4);
      const pct = Math.round(eased * 100);

      if (preloaderFill) preloaderFill.style.width = `${pct}%`;
      if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;

      if (raw < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(finishPreloader, 180);
      }
    };

    requestAnimationFrame(tick);
    // Allow users to tap anywhere to skip
    preloader.addEventListener('click', finishPreloader, { once: true });
  }
}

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
// 6. Interactive 10L+ Budget Slider & Auto-Sync to Form
// ============================================================
const packageDropdown = document.getElementById('package-select');
const selectedBudgetInput = document.getElementById('selected-budget-input');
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

const budgetSteps = [
  {
    label: '₹5,000',
    badge: 'Starter Plan',
    badgeBg: '#d0e957',
    badgeText: '#3a4510',
    pkg: 'starter',
    creators: 'Proof of Concept',
    window: '7 Days',
    tagline: 'Low-risk spark to test audience response & see our tracking live.',
    features: ['Handpicked niche-fit talent', 'Scroll-stopping content rights', 'Brand-safe 2-round approval', 'Full UTM tracking report'],
  },
  {
    label: '₹15,000',
    badge: 'Starter Plan',
    badgeBg: '#d0e957',
    badgeText: '#3a4510',
    pkg: 'starter',
    creators: 'Local Spark',
    window: '7 Days',
    tagline: 'Build immediate local trust and verify real audience demand.',
    features: ['High-trust local positioning', 'Conversion-focused content brief', '2-round brand safety approval', 'Clear post-campaign analytics'],
  },
  {
    label: '₹25,000',
    badge: 'Growth Plan',
    badgeBg: '#9929ea',
    badgeText: '#ffffff',
    pkg: 'growth',
    creators: 'Fast-Track Launch',
    window: '14 Days',
    tagline: 'Kickstart organic buzz backed by targeted paid amplification.',
    features: ['Curated buyer-matched talent', 'Top content boosted via Meta Ads', 'Smart audience targeting setup', 'Weekly performance clarity'],
  },
  {
    label: '₹50,000',
    badge: 'Growth Plan',
    badgeBg: '#9929ea',
    badgeText: '#ffffff',
    pkg: 'growth',
    creators: 'Momentum & Sales',
    window: '14 Days',
    tagline: 'Turn real attention into trackable clicks, leads & repeat buyers.',
    features: ['Curated creator mix matched to buyers', 'Paid retargeting so zero traffic is lost', '2-round brand safety & approval', 'Live weekly ROAS & revenue clarity'],
  },
  {
    label: '₹1,00,000',
    badge: 'Scale Plan',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'scale',
    creators: 'High-ROAS Engine',
    window: '30 Days',
    tagline: 'Full-funnel visibility so your brand stays top-of-mind everywhere.',
    features: ['Multi-tier strategic coverage', 'Meta + Google retargeting loop', 'Lookalike buyer acquisition', 'Full Pixel + GA4 ROAS setup'],
  },
  {
    label: '₹1,75,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: 'Category Authority',
    window: '30 Days',
    tagline: 'Own your niche feed while competitors guess what works.',
    features: ['Dedicated strategy lead', 'Multi-city brand awareness push', 'High-converting ad creative variants', 'Full-funnel conversion tracking'],
  },
  {
    label: '₹2,50,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: 'Full-Funnel Takeover',
    window: '45 Days',
    tagline: 'High-velocity seeding backed by aggressive paid scaling.',
    features: ['Cross-niche market penetration', 'Always-on retargeting engine', 'Studio ad creative support', 'Weekly founder strategy call'],
  },
  {
    label: '₹3,50,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: 'Multi-Platform Edge',
    window: '45 Days',
    tagline: 'Command attention across Instagram, YouTube & paid search.',
    features: ['Omnichannel discovery & trust', 'YouTube + Instagram synergy', 'Full attribution dashboard', 'Priority turnaround SLA'],
  },
  {
    label: '₹5,00,000',
    badge: 'Enterprise',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'enterprise',
    creators: 'National Buzz',
    window: '60 Days',
    tagline: 'High-velocity pan-India push engineered to scale sales fast.',
    features: ['Pan-India cultural reach', 'Brand shoot + ad creative suite', 'Omnichannel Meta, Google & YT', 'Direct founder-led execution'],
  },
  {
    label: '₹7,50,000',
    badge: 'Enterprise',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'enterprise',
    creators: 'Founder-Led Pod',
    window: '60–90 Days',
    tagline: 'Relentless national blitz with daily conversion optimization.',
    features: ['Dedicated campaign pod', 'Full creative studio support', 'Landing page CRO recommendations', 'Executive-level revenue reporting'],
  },
  {
    label: '₹10,00,000+',
    badge: '10L+ Flagship',
    badgeBg: '#d0e957',
    badgeText: '#3a4510',
    pkg: 'flagship',
    creators: 'Market Dominance',
    window: 'Custom Retainer',
    tagline: 'Always-on cultural presence with priority VIP founder execution.',
    features: ['VIP white-glove brand takeover', 'Full-scale production & shoots', 'Always-on revenue scaling engine', 'Priority founder & pod access'],
  },
];

const budgetRange = document.getElementById('budget-range');
const budgetDisplay = document.getElementById('budget-display');
const budgetTierBadge = document.getElementById('budget-tier-badge');
const budgetCreators = document.getElementById('budget-creators');
const budgetWindow = document.getElementById('budget-window');
const budgetTagline = document.getElementById('budget-tagline');
const budgetFeatures = document.getElementById('budget-features');
const budgetPresets = document.querySelectorAll('.budget-preset');
const lockBudgetBtn = document.getElementById('lock-budget-btn');

const updateBudgetUI = (stepIndex) => {
  const idx = Math.max(0, Math.min(budgetSteps.length - 1, parseInt(stepIndex, 10) || 0));
  const data = budgetSteps[idx];
  const pct = (idx / (budgetSteps.length - 1)) * 100;

  if (budgetRange) {
    budgetRange.value = String(idx);
    budgetRange.style.setProperty('--pct', `${pct}%`);
  }
  if (budgetDisplay) budgetDisplay.textContent = data.label;
  if (budgetTierBadge) {
    budgetTierBadge.textContent = data.badge;
    budgetTierBadge.style.backgroundColor = data.badgeBg;
    budgetTierBadge.style.color = data.badgeText;
  }
  if (budgetCreators) budgetCreators.textContent = data.creators;
  if (budgetWindow) budgetWindow.textContent = data.window;
  if (budgetTagline) budgetTagline.textContent = data.tagline;
  if (budgetFeatures) {
    budgetFeatures.innerHTML = data.features
      .map(
        (feat) =>
          `<li class="flex items-center gap-2"><span class="text-[#d0e957] font-bold">✓</span><span>${feat}</span></li>`
      )
      .join('');
  }
  budgetPresets.forEach((btn) => {
    btn.classList.toggle('active', parseInt(btn.getAttribute('data-step'), 10) === idx);
  });
};

if (budgetRange) {
  budgetRange.addEventListener('input', (e) => updateBudgetUI(e.target.value));
  updateBudgetUI(budgetRange.value);
}

budgetPresets.forEach((btn) => {
  btn.addEventListener('click', () => {
    updateBudgetUI(btn.getAttribute('data-step'));
  });
});

if (lockBudgetBtn && budgetRange) {
  lockBudgetBtn.addEventListener('click', () => {
    const idx = parseInt(budgetRange.value, 10) || 0;
    const data = budgetSteps[idx];
    if (packageDropdown) {
      packageDropdown.value = data.pkg;
      packageDropdown.classList.add('ring-2', 'ring-[#9929ea]');
      setTimeout(() => packageDropdown.classList.remove('ring-2', 'ring-[#9929ea]'), 1600);
    }
    if (selectedBudgetInput) {
      selectedBudgetInput.value = data.label;
    }
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
    showToast(`${data.label} (${data.badge}) locked in! Fill the form below.`);
  });
}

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
