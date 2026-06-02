/* ============================================
   AZZURA — main.js
   ============================================ */

(function () {
  'use strict';

  /* ---------- NAVBAR: scroll behaviour ---------- */
  const navbar = document.getElementById('navbar');

  function handleNavScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run on load in case page is already scrolled

  /* ---------- NAVBAR: mobile hamburger ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', function () {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);

    // Animate hamburger lines
    const spans = hamburger.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });

  // Close mobile menu when a nav link is clicked
  navLinks.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    });
  });

  /* ---------- ACCORDION ---------- */
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(function (item) {
    const btn = item.querySelector('.accordion-btn');

    btn.addEventListener('click', function () {
      const isOpen = item.classList.contains('accordion-item--open');

      // Close all
      accordionItems.forEach(function (el) {
        el.classList.remove('accordion-item--open');
        el.querySelector('.accordion-btn').setAttribute('aria-expanded', 'false');
      });

      // Open clicked if it was closed
      if (!isOpen) {
        item.classList.add('accordion-item--open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- YACHT SCROLL BUTTONS ---------- */
  const scrollContainer = document.getElementById('yachtsScroll');
  const prevBtn = document.getElementById('scrollPrev');
  const nextBtn = document.getElementById('scrollNext');

  const CARD_WIDTH = 300 + 20; // card width + gap

  function updateScrollButtons() {
    if (!scrollContainer) return;
    const atStart = scrollContainer.scrollLeft <= 10;
    const atEnd =
      scrollContainer.scrollLeft + scrollContainer.clientWidth >=
      scrollContainer.scrollWidth - 10;
    prevBtn.style.opacity = atStart ? '0.35' : '1';
    prevBtn.style.pointerEvents = atStart ? 'none' : 'auto';
    nextBtn.style.opacity = atEnd ? '0.35' : '1';
    nextBtn.style.pointerEvents = atEnd ? 'none' : 'auto';
  }

  if (nextBtn && prevBtn && scrollContainer) {
    nextBtn.addEventListener('click', function () {
      scrollContainer.scrollBy({ left: CARD_WIDTH, behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', function () {
      scrollContainer.scrollBy({ left: -CARD_WIDTH, behavior: 'smooth' });
    });

    scrollContainer.addEventListener('scroll', updateScrollButtons, { passive: true });
    updateScrollButtons();
  }

  /* ---------- YACHT FILTER ---------- */
  const yachtFilter = document.getElementById('yachtFilter');
  const yachtCards = document.querySelectorAll('.yacht-card');

  if (yachtFilter) {
    yachtFilter.addEventListener('change', function () {
      const val = this.value;
      const cardsArray = Array.from(yachtCards);

      // Extract price from card
      function getPrice(card) {
        const priceText = card.querySelector('.price-amount');
        if (!priceText) return 0;
        return parseInt(priceText.textContent.replace(/[^0-9]/g, ''), 10);
      }

      if (val === 'price-low') {
        cardsArray.sort(function (a, b) { return getPrice(a) - getPrice(b); });
      } else if (val === 'price-high') {
        cardsArray.sort(function (a, b) { return getPrice(b) - getPrice(a); });
      } else if (val === 'newest') {
        // Reverse DOM order as a proxy for "newest"
        cardsArray.reverse();
      } else {
        // Recommended — restore original DOM order by data attribute
        cardsArray.sort(function (a, b) {
          return (parseInt(a.dataset.order) || 0) - (parseInt(b.dataset.order) || 0);
        });
      }

      // Store original order if not already set
      cardsArray.forEach(function (card, i) {
        if (!card.dataset.order) card.dataset.order = i;
      });

      const container = scrollContainer;
      if (container) {
        cardsArray.forEach(function (card) { container.appendChild(card); });
        container.scrollTo({ left: 0, behavior: 'smooth' });
        updateScrollButtons();
      }
    });

    // Store initial order on page load
    yachtCards.forEach(function (card, i) {
      card.dataset.order = i;
    });
  }

  /* ---------- BOOKMARK TOGGLE ---------- */
  document.querySelectorAll('.yacht-bookmark').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      this.classList.toggle('bookmarked');
      const svg = this.querySelector('svg');
      if (this.classList.contains('bookmarked')) {
        svg.setAttribute('fill', 'currentColor');
        this.style.background = 'var(--navy)';
        this.style.color = 'var(--white)';
      } else {
        svg.setAttribute('fill', 'none');
        this.style.background = '';
        this.style.color = '';
      }
    });
  });

  /* ---------- DESTINATION CARD subtle entrance ---------- */
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.dest-card, .yacht-card, .recent-item').forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
    el.style.transition = 'opacity 0.45s ease, transform 0.45s ease';
    observer.observe(el);
  });

  document.addEventListener('animationend', function () {}, { once: true });

  // Apply in-view class via mutation or direct style
  const styleTag = document.createElement('style');
  styleTag.textContent = '.in-view { opacity: 1 !important; transform: translateY(0) !important; }';
  document.head.appendChild(styleTag);

})();

