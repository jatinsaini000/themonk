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
    creators: '1–2 Micro',
    window: '7 Days',
    tagline: 'Low-barrier proof of concept to test local traction.',
    features: ['1–2 Micro Influencers', '1–2 Instagram Reels', 'Content brief + approval', 'UTM tracking report'],
  },
  {
    label: '₹15,000',
    badge: 'Starter Plan',
    badgeBg: '#d0e957',
    badgeText: '#3a4510',
    pkg: 'starter',
    creators: '2–3 Micro',
    window: '7 Days',
    tagline: 'Ideal first campaign with local creators & clean attribution.',
    features: ['2–3 Micro Influencers', '2–3 High-Quality Reels', '2-round content approval', 'UTM & analytics report'],
  },
  {
    label: '₹25,000',
    badge: 'Growth Plan',
    badgeBg: '#9929ea',
    badgeText: '#ffffff',
    pkg: 'growth',
    creators: '3–4 Creators',
    window: '14 Days',
    tagline: 'Kickstart organic reach plus light Meta Ad boosts.',
    features: ['3–4 Vetted Creators', 'Meta Ad boost on top reel', 'Audience targeting setup', 'Weekly performance summary'],
  },
  {
    label: '₹50,000',
    badge: 'Growth Plan',
    badgeBg: '#9929ea',
    badgeText: '#ffffff',
    pkg: 'growth',
    creators: '5 Creators',
    window: '14 Days',
    tagline: 'Organic creator reels + paid ad boosts engineered for rapid sales.',
    features: ['5 Influencers (Micro + Macro)', '5 Reels + Meta Ad Boost', 'Targeted ad setup & tracking', 'Weekly revenue dashboard'],
  },
  {
    label: '₹1,00,000',
    badge: 'Scale Plan',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'scale',
    creators: '8–10 Creators',
    window: '30 Days',
    tagline: 'Complete Meta + Google Ads & retargeting ecosystem.',
    features: ['8–10 Multi-Tier Creators', '10 Reels + Meta & Google Ads', 'Lookalike retargeting setup', 'Full Pixel + GA4 ROAS setup'],
  },
  {
    label: '₹1,75,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: '12–18 Creators',
    window: '30 Days',
    tagline: 'Multi-city awareness with full-funnel paid conversion loops.',
    features: ['12–18 Vetted Creators', 'Meta + Google retargeting', 'Dedicated strategy lead', 'Custom ad creative variants'],
  },
  {
    label: '₹2,50,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: '20–25 Creators',
    window: '45 Days',
    tagline: 'High-volume creator seeding backed by aggressive ad scaling.',
    features: ['20–25 Cross-Niche Creators', 'Full-funnel paid retargeting', 'Studio ad creative support', 'Weekly founder strategy call'],
  },
  {
    label: '₹3,50,000',
    badge: 'Authority Plan',
    badgeBg: '#f2b2b7',
    badgeText: '#5e2c31',
    pkg: 'authority',
    creators: '30+ Creators',
    window: '45 Days',
    tagline: 'Category dominance across Instagram, YouTube & paid search.',
    features: ['30+ Local & National Creators', 'YouTube + Instagram campaigns', 'Full attribution dashboard', 'Priority turnaround SLA'],
  },
  {
    label: '₹5,00,000',
    badge: 'Enterprise',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'enterprise',
    creators: '45–60 Creators',
    window: '60 Days',
    tagline: 'Pan-India launch power across Nano, Micro, Macro & Mega tiers.',
    features: ['45–60 Vetted Creators', 'Brand shoot + ad creatives', 'Omnichannel Meta/Google/YT', 'Direct founder management'],
  },
  {
    label: '₹7,50,000',
    badge: 'Enterprise',
    badgeBg: '#ffbc01',
    badgeText: '#0a0a0a',
    pkg: 'enterprise',
    creators: '75+ Creators',
    window: '60–90 Days',
    tagline: 'High-impact national blitz with continuous daily optimization.',
    features: ['75+ Pan-India Creators', 'Full creative studio support', 'Custom landing page CRO tips', 'Dedicated account pod'],
  },
  {
    label: '₹10,00,000+',
    badge: '10L+ Flagship',
    badgeBg: '#d0e957',
    badgeText: '#3a4510',
    pkg: 'flagship',
    creators: '100+ Creators',
    window: 'Custom Retainer',
    tagline: 'Flagship pan-India brand takeover tailored to your revenue goals.',
    features: ['100+ Nano to Mega Creators', 'Full-scale production & shoots', 'Always-on retargeting engine', 'Executive ROAS reporting'],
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
