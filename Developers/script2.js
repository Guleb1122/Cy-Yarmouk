// تكملة لملف script.js بعد جزء تأثيرات Pixi.js

// تأثيرات الكتابة (Typing Effect)
const heroText = 'فريق الامن السيبراني للإبداع الرقمي';
const devNames = [
  ' رواسي',
  'طيبه',
  '  غالب',
  'حيدر',
];

function typeEffect(element, text, speed = 100) {
  let i = 0;
  const typing = setInterval(() => {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
    } else {
      clearInterval(typing);
    }
  }, speed);
}

// تطبيق تأثير الكتابة على النصوص
document.addEventListener('DOMContentLoaded', () => {
  const heroHeading = document.querySelector('.hero-content h1');
  heroHeading.textContent = '';
  typeEffect(heroHeading, heroText, 150);

  // تأثير الكتابة على أسماء المطورين (يعمل إذا كانت الحقول فارغة)
  const devNameElements = document.querySelectorAll('.dev-info h3');
  devNameElements.forEach((el, index) => {
    if (!el.textContent.trim()) {
      setTimeout(() => {
        typeEffect(el, devNames[index], 90);
      }, 500 * (index + 1));
    }
  });

  // Prepare modal container (lazy create if not present)
  let modal = document.querySelector('.dev-detail-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'dev-detail-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="dev-detail-panel" role="document">
        <button class="dev-modal-close" aria-label="إغلاق">✕</button>
        <div class="dev-detail-image"><img src="" alt=""></div>
        <div class="dev-detail-info">
          <h2 class="modal-name"></h2>
          <h3 class="modal-role"></h3>
          <div class="dev-experience"><div class="experience-bar" data-experience="80"></div><span class="exp-text"></span></div>
          <p class="modal-bio"></p>
          <div class="dev-skills modal-skills"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const openModal = (card) => {
    const id = card.getAttribute('data-dev');
    const cardName = (card.querySelector('h3')?.textContent || '').trim();
    console.log('openModal requested for card', { id, cardName });
    let detail = document.getElementById(`dev-${id}-details`);
    // fallback: if detail not found or h2 mismatch, search by name match
    if (!detail) {
      detail = Array.from(document.querySelectorAll('.dev-detail-section')).find(s => {
        const h2 = s.querySelector('h2')?.textContent?.trim();
        return h2 && cardName && h2 === cardName;
      }) || null;
    } else {
      // validate name matches expected section
      const detailName = detail.querySelector('h2')?.textContent?.trim();
      if (detailName && cardName && detailName !== cardName) {
        // mismatch - try to find by name
        const found = Array.from(document.querySelectorAll('.dev-detail-section')).find(s => s.querySelector('h2')?.textContent?.trim() === cardName);
        if (found) detail = found;
      }
    }
    if (!detail) {
      console.warn('No matching detail section found for', { id, cardName });
      return;
    }

    // fill modal from detail section
    const img = detail.querySelector('img')?.src || card.querySelector('img')?.src;
    const name = detail.querySelector('h2')?.textContent || card.querySelector('h3')?.textContent;
    const role = detail.querySelector('h3')?.textContent || card.querySelector('.dev-role')?.textContent;
    const bio = detail.querySelector('p')?.textContent || '';
    const exp = detail.querySelector('.experience-bar')?.getAttribute('data-experience') || '75';
    const skills = Array.from(detail.querySelectorAll('.dev-skills li')).map(li => li.textContent.trim());

    modal.querySelector('.dev-detail-image img').src = img;
  modal.querySelector('.dev-detail-image img').setAttribute('loading','lazy');
    modal.querySelector('.dev-detail-image img').alt = name || 'Developer';
    modal.querySelector('.modal-name').textContent = name || '';
    modal.querySelector('.modal-role').textContent = role || '';
    modal.querySelector('.modal-bio').textContent = bio || '';
    modal.querySelector('.experience-bar').setAttribute('data-experience', exp);
    modal.querySelector('.exp-text').textContent = exp + '% خبرة';

    const skillsContainer = modal.querySelector('.modal-skills');
    skillsContainer.innerHTML = '';
    skills.forEach(s => {
      const span = document.createElement('span');
      span.className = 'skill-pill';
      span.textContent = s;
      skillsContainer.appendChild(span);
    });

    // render social links from data attributes on the card (if present)
    const insta = card.getAttribute('data-instagram');
    const tg = card.getAttribute('data-telegram');
    // ensure there's a social container inside modal
    let modalSocial = modal.querySelector('.dev-social');
    if (!modalSocial) {
      modalSocial = document.createElement('div');
      modalSocial.className = 'dev-social';
      modal.querySelector('.dev-detail-info').appendChild(modalSocial);
    }
    modalSocial.innerHTML = '';
    if (insta) {
      const a = document.createElement('a');
      a.href = insta;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `Instagram ${name}`);
      a.innerHTML = '<i class="fab fa-instagram"></i>';
      modalSocial.appendChild(a);
    }
    if (tg) {
      const a = document.createElement('a');
      a.href = tg;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `Telegram ${name}`);
      a.innerHTML = '<i class="fab fa-telegram"></i>';
      modalSocial.appendChild(a);
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    card.setAttribute('aria-expanded', 'true');

    // animate experience bar
    const expBar = modal.querySelector('.experience-bar');
    expBar.style.width = '0%';
    setTimeout(() => {
      expBar.style.transition = 'width 1.6s ease';
      expBar.style.width = exp + '%';
    }, 50);
    // focus close button
    modal.querySelector('.dev-modal-close').focus();
  };

  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    // reset aria-expanded on cards
    document.querySelectorAll('.dev-card').forEach(c => c.setAttribute('aria-expanded', 'false'));
  };

  // attach listeners to cards
  document.querySelectorAll('.dev-card').forEach(card => {
    card.addEventListener('click', (e) => {
      openModal(card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  // close button and backdrop
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.classList.contains('dev-modal-close')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
});

// Mobile hamburger / menu toggle (works for Developers page)
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (!menuToggle || !navLinks) return;

  menuToggle.setAttribute('role', 'button');
  menuToggle.setAttribute('aria-label', 'قائمة التنقل');
  menuToggle.setAttribute('aria-expanded', 'false');

  const toggleNav = () => {
    const isOpen = navLinks.classList.toggle('active');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  };

  menuToggle.addEventListener('click', toggleNav);
  // close when a nav link is clicked
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // close when clicking outside the menu on small screens
  document.addEventListener('click', (e) => {
    if (!navLinks.classList.contains('active')) return;
    if (menuToggle.contains(e.target) || navLinks.contains(e.target)) return;
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll progress bar
(() => {
  const progress = document.querySelector('.scroll-progress');
  if (!progress) return;
  const update = () => {
    const doc = document.documentElement;
    const scrollTop = window.pageYOffset || doc.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    progress.style.width = pct + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

// Simulated live visitor counter (client-side simulation)
(() => {
  const el = document.querySelector('.visitor-number');
  if (!el) return;

  // starting base (small sites) — you can adjust or fetch real value from backend
  let current = Math.floor(8 + Math.random() * 12);
  el.textContent = current;

  // animate numeric changes smoothly using GSAP if available
  const animateTo = (to) => {
    if (window.gsap) {
      gsap.to({ val: current }, {
        val: to,
        duration: 0.8,
        roundProps: 'val',
        onUpdate: function() { el.textContent = this.targets()[0].val; }
      });
    } else {
      el.textContent = to;
    }
    current = to;
  };

  // every 4-8 seconds, random walk the visitor count (+/- 0..3)
  setInterval(() => {
    const delta = Math.floor(Math.random() * 4) - 1; // -1..+2
    const next = Math.max(1, current + delta);
    animateTo(next);
  }, 4000 + Math.random() * 4000);
})();

// تأثيرات ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// 1. تأثيرات شريط التنقل (Navbar)
gsap.to('#navbar', {
  backgroundColor: 'rgba(255, 255, 255, 0.98)',
  boxShadow: '0 5px 20px rgba(0, 0, 0, 0.1)',
  padding: '10px 0',
  duration: 0.3,
  scrollTrigger: {
    trigger: 'body',
    start: '50px top',
    toggleActions: 'play none none reverse',
    markers: false,
  },
});

// 2. تأثيرات قسم "من نحن"
gsap.utils.toArray('.stat-item').forEach((item, i) => {
  gsap.from(item, {
    y: 50,
    opacity: 0,
    duration: 0.8,
    delay: i * 0.2,
    scrollTrigger: {
      trigger: '#about',
      start: 'top 70%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات الأرقام المتزايدة
const statNumbers = document.querySelectorAll('.stat-number');
statNumbers.forEach((number) => {
  const target = +number.getAttribute('data-count');
  const countUp = gsap.to(number, {
    innerText: target,
    duration: 2,
    snap: { innerText: 1 },
    scrollTrigger: {
      trigger: number,
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });
});

// 3. تأثيرات بطاقات المطورين
gsap.utils.toArray('.dev-card').forEach((card, i) => {
  gsap.from(card, {
    x: i % 2 === 0 ? 100 : -100,
    opacity: 0,
    duration: 0.8,
    delay: i * 0.2,
    scrollTrigger: {
      trigger: '#developers',
      start: 'top 70%',
      toggleActions: 'play none none none',
    },
  });
});

// 4. تأثيرات تفاصيل المطورين
gsap.utils.toArray('.dev-detail-section').forEach((section, i) => {
  // تأثير الصورة
  gsap.from(section.querySelector('.dev-detail-image'), {
    x: i % 2 === 0 ? -100 : 100,
    opacity: 0,
    duration: 1,
    scrollTrigger: {
      trigger: section,
      start: 'top 70%',
      toggleActions: 'play none none none',
    },
  });

  // تأثير النص
  gsap.from(section.querySelector('.dev-detail-info'), {
    y: 50,
    opacity: 0,
    duration: 1,
    delay: 0.3,
    scrollTrigger: {
      trigger: section,
      start: 'top 70%',
      toggleActions: 'play none none none',
    },
  });

  // تأثير شريط الخبرة
  const expBar = section.querySelector('.experience-bar');
  gsap.to(expBar, {
    width: expBar.getAttribute('data-experience') + '%',
    duration: 2,
    scrollTrigger: {
      trigger: expBar,
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });
});

// 5. تأثيرات قسم المشاريع
gsap.utils.toArray('.project-card').forEach((card, i) => {
  gsap.from(card, {
    y: 50,
    opacity: 0,
    duration: 0.8,
    delay: i * 0.15,
    scrollTrigger: {
      trigger: '#projects',
      start: 'top 70%',
      toggleActions: 'play none none none',
    },
  });
});

// 6. تأثيرات قسم التواصل
gsap.from('.contact-info', {
  x: -50,
  opacity: 0,
  duration: 1,
  scrollTrigger: {
    trigger: '#contact',
    start: 'top 70%',
    toggleActions: 'play none none none',
  },
});

gsap.from('.contact-form', {
  x: 50,
  opacity: 0,
  duration: 1,
  scrollTrigger: {
    trigger: '#contact',
    start: 'top 70%',
    toggleActions: 'play none none none',
  },
});

// 7. تأثيرات الفوتر
gsap.from('.footer-content', {
  y: 50,
  opacity: 0,
  duration: 1,
  scrollTrigger: {
    trigger: 'footer',
    start: 'top 80%',
    toggleActions: 'play none none none',
  },
});

// تأثيرات إضافية للتمرير السلس
gsap.utils.toArray('section').forEach((section) => {
  gsap.from(section, {
    opacity: 0,
    y: 50,
    duration: 0.8,
    scrollTrigger: {
      trigger: section,
      start: 'top 80%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات للعناوين
gsap.utils.toArray('.section-title').forEach((title) => {
  gsap.from(title, {
    y: -30,
    opacity: 0,
    duration: 0.8,
    scrollTrigger: {
      trigger: title,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات للعناوين الفرعية
gsap.utils.toArray('.section-subtitle').forEach((subtitle) => {
  gsap.from(subtitle, {
    y: -20,
    opacity: 0,
    duration: 0.8,
    delay: 0.3,
    scrollTrigger: {
      trigger: subtitle,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات خاصة للبطاقات عند التمرير
gsap.utils.toArray('.dev-card').forEach((card) => {
  ScrollTrigger.create({
    trigger: card,
    start: 'top 80%',
    onEnter: () => {
      gsap.to(card, {
        scale: 1.05,
        boxShadow: '0 15px 30px rgba(108, 99, 255, 0.3)',
        duration: 0.5,
      });
    },
    onLeaveBack: () => {
      gsap.to(card, {
        scale: 1,
        boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
        duration: 0.5,
      });
    },
  });
});

// تأثيرات القسم البطولي (Hero) عند التمرير
ScrollTrigger.create({
  trigger: '.hero',
  start: 'top top',
  end: 'bottom top',
  onLeave: () => {
    gsap.to('.hero-content', {
      y: -50,
      opacity: 0,
      duration: 0.5,
    });
  },
  onEnterBack: () => {
    gsap.to('.hero-content', {
      y: 0,
      opacity: 1,
      duration: 0.5,
    });
  },
});

// تأثيرات القوائم عند التمرير
gsap.utils.toArray('.footer-links ul li').forEach((item, i) => {
  gsap.from(item, {
    x: 30,
    opacity: 0,
    duration: 0.5,
    delay: i * 0.1,
    scrollTrigger: {
      trigger: item,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات الأيقونات الاجتماعية
gsap.utils.toArray('.dev-social a').forEach((icon, i) => {
  gsap.from(icon, {
    y: 20,
    opacity: 0,
    duration: 0.5,
    delay: i * 0.1,
    scrollTrigger: {
      trigger: icon,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات شريط المهارات
gsap.utils.toArray('.dev-skills li').forEach((skill, i) => {
  gsap.from(skill, {
    x: i % 2 === 0 ? 30 : -30,
    opacity: 0,
    duration: 0.5,
    delay: i * 0.1,
    scrollTrigger: {
      trigger: skill,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});

// تأثيرات النصوص البرمجية
gsap.utils.toArray('.dev-detail-info p').forEach((para, i) => {
  gsap.from(para, {
    y: 20,
    opacity: 0,
    duration: 0.8,
    delay: i * 0.2,
    scrollTrigger: {
      trigger: para,
      start: 'top 90%',
      toggleActions: 'play none none none',
    },
  });
});
