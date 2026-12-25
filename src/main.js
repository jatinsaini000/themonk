import './style.css';

// ============================================================
// 0. Opening Preloader (Light Paper · Black-Ink Monk Curtain)
// ============================================================
const preloader = document.getElementById('monk-preloader');

if (preloader) {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seenKey = 'monk_preloader_seen';
  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(seenKey) === '1';
  } catch (_) {}

  const finishPreloader = (instant = false) => {
    try {
      sessionStorage.setItem(seenKey, '1');
    } catch (_) {}
    if (preloader.classList.contains('done')) return;
    if (instant) {
      preloader.style.display = 'none';
      document.body.classList.remove('is-loading');
      return;
    }
    preloader.classList.add('done');
    document.body.classList.remove('is-loading');
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 900);
  };

  if (prefersReduced || alreadySeen) {
    finishPreloader(true);
  } else {
    const timer = setTimeout(() => finishPreloader(false), 1850);
    preloader.addEventListener(
      'click',
      () => {
        clearTimeout(timer);
        finishPreloader(false);
      },
      { once: true }
    );
  }
}

// ============================================================
// 1. Navbar Scroll Effect & Active Pill Tracking
// ============================================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-pill-link');
const sections = ['hero', 'services', 'packages', 'our-work', 'contact']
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
const activeRoleEmail = document.getElementById('active-role-email');
const creatorExtraFields = document.getElementById('creator-extra-fields');
const messageField = document.getElementById('message');
const emailField = document.getElementById('email');

const syncRoleUI = (role) => {
  const isCreator = role === 'creator';
  roleCards.forEach((c) => c.classList.toggle('active', c.getAttribute('data-role') === role));
  if (roleInput) roleInput.value = role;
  if (activeRoleEmail) {
    const email = isCreator ? 'hire@themonkmarketing.in' : 'connect@themonkmarketing.in';
    activeRoleEmail.textContent = email;
    activeRoleEmail.href = `mailto:${email}`;
  }
  if (creatorExtraFields) {
    creatorExtraFields.classList.toggle('hidden', !isCreator);
  }
  if (messageField) {
    messageField.placeholder = isCreator
      ? 'Share your city, average reel views, engagement rate, and past brand collabs...'
      : 'Tell us about your brand, target cities, and ROAS goals...';
  }
  if (emailField) {
    emailField.placeholder = isCreator ? 'Your Email Address' : 'Business Email';
  }
};

roleCards.forEach((card) => {
  card.addEventListener('click', () => {
    const role = card.getAttribute('data-role') || 'brand';
    syncRoleUI(role);
    if (packageDropdown) {
      if (role === 'creator' && !packageDropdown.value.startsWith('creator-')) {
        packageDropdown.value = 'creator-micro';
      } else if (role === 'brand' && packageDropdown.value.startsWith('creator-')) {
        packageDropdown.value = 'growth';
      }
    }
  });
});

if (packageDropdown) {
  packageDropdown.addEventListener('change', () => {
    if (packageDropdown.value.startsWith('creator-')) {
      syncRoleUI('creator');
    } else {
      syncRoleUI('brand');
    }
  });
}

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
// 9. Video-Matched Scroll Parallax Engine (Single rAF Loop)
// ============================================================
const masonryStage = document.getElementById('masonry-stage');
const masonryCols = masonryStage ? Array.from(masonryStage.querySelectorAll('.masonry-col')) : [];

const scatterStage = document.getElementById('scatter-stage');
const scatterCards = scatterStage ? Array.from(scatterStage.querySelectorAll('.scatter-card')) : [];
const scatterCenterText = document.getElementById('scatter-center-text');

const expandShowcase = document.getElementById('expand-showcase');

const footerCardsStage = document.getElementById('footer-cards-stage');
const footerPopCards = footerCardsStage ? Array.from(footerCardsStage.querySelectorAll('.footer-pop-card')) : [];

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));

const updateScrollAnimations = () => {
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const isMobile = window.innerWidth < 768;

  // 1) Opposite-direction scrolling masonry columns in yellow section
  if (masonryStage && masonryCols.length > 0) {
    const rect = masonryStage.getBoundingClientRect();
    const progress = clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    const centered = (progress - 0.5) * 2; // -1 to +1
    const factor = isMobile ? 0.45 : 1;
    masonryCols.forEach((col) => {
      const speed = parseFloat(col.getAttribute('data-speed') || '0');
      col.style.transform = `translate3d(0, ${(centered * speed * factor).toFixed(1)}px, 0)`;
    });
  }

  // 2) "Proven Impact. Measured Success." — starts animating immediately on entering view
  if (scatterStage && scatterCards.length > 0) {
    const rect = scatterStage.getBoundingClientRect();
    // Start when top hits 75% of viewport height, finish smoothly over 75% viewport scroll
    const startOffset = vh * 0.75;
    const totalScroll = vh * 0.75;
    const raw = clamp((startOffset - rect.top) / totalScroll, 0, 1);
    const eased = 1 - Math.pow(1 - raw, 2.2);
    const vwUnit = window.innerWidth / 100;
    const vhUnit = vh / 100;
    const mobileScale = isMobile ? 0.68 : 1;

    scatterCards.forEach((card) => {
      const sx = parseFloat(card.getAttribute('data-sx') || '0') * (isMobile ? 0.35 : 0.48);
      const sy = parseFloat(card.getAttribute('data-sy') || '0') * (isMobile ? 0.42 : 0.52);
      const srot = parseFloat(card.getAttribute('data-srot') || '0');
      const ex = parseFloat(card.getAttribute('data-ex') || '0');
      const ey = parseFloat(card.getAttribute('data-ey') || '0');
      const erot = parseFloat(card.getAttribute('data-erot') || '0');

      const tx = (sx + (ex - sx) * eased) * vwUnit;
      const ty = (sy + (ey - sy) * eased) * vhUnit;
      const rot = srot + (erot - srot) * eased;
      const scale = (1.06 - eased * 0.08) * (isMobile ? 0.88 : 1);

      card.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) rotate(${rot.toFixed(1)}deg) scale(${(scale / (isMobile ? 1 : mobileScale)).toFixed(3)})`;
    });

    if (scatterCenterText) {
      const textReveal = clamp((eased - 0.08) / 0.5, 0, 1);
      scatterCenterText.style.opacity = textReveal.toFixed(3);
      scatterCenterText.style.transform = `scale(${(0.86 + textReveal * 0.14).toFixed(3)})`;
    }
  }

  // 3) Scroll-expanding showcase card
  if (expandShowcase) {
    const rect = expandShowcase.getBoundingClientRect();
    const progress = clamp((vh - rect.top) / (vh * 0.85), 0, 1);
    const scale = 0.84 + progress * 0.16;
    expandShowcase.style.transform = `scale(${scale.toFixed(3)})`;
  }

  // 4) Footer overlapping team cards subtle parallax rise
  if (footerCardsStage && footerPopCards.length > 0) {
    const rect = footerCardsStage.getBoundingClientRect();
    const progress = clamp((vh - rect.top) / (vh * 0.75), 0, 1);
    footerPopCards.forEach((card) => {
      const baseRot = parseFloat(card.getAttribute('data-rot') || '0');
      const rise = parseFloat(card.getAttribute('data-rise') || '24');
      const y = (1 - progress) * rise;
      card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${baseRot}deg)`;
    });
  }
};

let scrollAnimTicking = false;
window.addEventListener(
  'scroll',
  () => {
    if (!scrollAnimTicking) {
      requestAnimationFrame(() => {
        updateScrollAnimations();
        scrollAnimTicking = false;
      });
      scrollAnimTicking = true;
    }
  },
  { passive: true }
);
window.addEventListener('resize', updateScrollAnimations, { passive: true });
updateScrollAnimations();

// ============================================================
// 10. Interactive Cursor-Tracking Blinking Eyes in "boost"
// ============================================================
const boostEyes = Array.from(document.querySelectorAll('.boost-eye'));
const boostPupils = Array.from(document.querySelectorAll('.boost-pupil'));

if (boostEyes.length > 0 && boostPupils.length > 0) {
  let lastMouseMove = 0;

  const movePupils = (clientX, clientY) => {
    boostEyes.forEach((eye, idx) => {
      const pupil = boostPupils[idx];
      if (!pupil) return;
      const rect = eye.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const angle = Math.atan2(dy, dx);
      const maxDist = rect.width * 0.21;
      const dist = Math.min(maxDist, Math.hypot(dx, dy) * 0.12);
      const px = Math.cos(angle) * dist;
      const py = Math.sin(angle) * dist;
      pupil.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
    });
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      lastMouseMove = performance.now();
      movePupils(e.clientX, e.clientY);
    },
    { passive: true }
  );

  // Subtle idle glance on touch/mobile when mouse hasn't moved recently
  setInterval(() => {
    if (performance.now() - lastMouseMove < 2500) return;
    const angle = Math.random() * Math.PI * 2;
    boostEyes.forEach((eye, idx) => {
      const pupil = boostPupils[idx];
      if (!pupil) return;
      const maxDist = eye.getBoundingClientRect().width * 0.15;
      pupil.style.transform = `translate3d(${(Math.cos(angle) * maxDist).toFixed(1)}px, ${(Math.sin(angle) * maxDist).toFixed(1)}px, 0)`;
    });
  }, 2600);

  // Natural blinking loop (with occasional double blink)
  const triggerBlink = () => {
    boostEyes.forEach((eye) => eye.classList.add('blink'));
    setTimeout(() => {
      boostEyes.forEach((eye) => eye.classList.remove('blink'));
    }, 130);
  };

  const scheduleBlink = () => {
    const delay = 2200 + Math.random() * 2800;
    setTimeout(() => {
      triggerBlink();
      if (Math.random() < 0.28) {
        setTimeout(triggerBlink, 240);
      }
      scheduleBlink();
    }, delay);
  };
  scheduleBlink();
}

// ============================================================
// 10B. Interactive Draggable / Click-to-Cycle #Our Work. Deck
// ============================================================
const deckEl = document.getElementById('drag-deck');
const deckNextBtn = document.getElementById('deck-next-btn');

if (deckEl) {
  let cards = Array.from(deckEl.querySelectorAll('.drag-deck-card'));
  const slots = [
    { x: 0, y: 0, rot: 0, scale: 1, z: 40, opacity: 1 },
    { x: 66, y: 10, rot: 9, scale: 0.9, z: 30, opacity: 0.96 },
    { x: -66, y: 10, rot: -9, scale: 0.9, z: 28, opacity: 0.96 },
    { x: 118, y: 22, rot: 16, scale: 0.82, z: 20, opacity: 0.85 },
    { x: -118, y: 22, rot: -16, scale: 0.82, z: 18, opacity: 0.85 },
    { x: 0, y: 28, rot: 4, scale: 0.76, z: 10, opacity: 0.55 },
  ];

  const layoutDeck = () => {
    const mobileSpread = window.innerWidth < 640 ? 0.52 : 1;
    cards.forEach((card, i) => {
      const s = slots[Math.min(i, slots.length - 1)];
      card.style.zIndex = String(s.z);
      card.style.opacity = String(s.opacity);
      card.style.transform = `translate3d(${s.x * mobileSpread}px, ${s.y}px, 0) rotate(${s.rot}deg) scale(${s.scale})`;
    });
  };

  const cycleDeck = () => {
    const first = cards.shift();
    if (first) cards.push(first);
    layoutDeck();
  };

  let startX = 0;
  let deltaX = 0;
  let dragging = false;

  deckEl.addEventListener('pointerdown', (e) => {
    if (!cards[0]) return;
    dragging = true;
    startX = e.clientX;
    deltaX = 0;
    cards[0].classList.add('dragging');
    deckEl.setPointerCapture?.(e.pointerId);
  });

  deckEl.addEventListener('pointermove', (e) => {
    if (!dragging || !cards[0]) return;
    deltaX = e.clientX - startX;
    cards[0].style.transform = `translate3d(${deltaX}px, ${Math.abs(deltaX) * 0.08}px, 0) rotate(${deltaX * 0.07}deg) scale(1.02)`;
  });

  const endDrag = () => {
    if (!dragging || !cards[0]) return;
    dragging = false;
    cards[0].classList.remove('dragging');
    if (Math.abs(deltaX) > 65 || Math.abs(deltaX) < 6) {
      cycleDeck();
    } else {
      layoutDeck();
    }
    deltaX = 0;
  };

  deckEl.addEventListener('pointerup', endDrag);
  deckEl.addEventListener('pointercancel', endDrag);
  if (deckNextBtn) deckNextBtn.addEventListener('click', cycleDeck);
  window.addEventListener('resize', layoutDeck, { passive: true });
  layoutDeck();
}

// ============================================================
// 11. Contact Form Submission State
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
