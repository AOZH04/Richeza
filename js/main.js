// Hero swiper
new Swiper('.hero_swiper', {
  effect: 'fade',
  fadeEffect: { crossFade: true },
  loop: true,
  autoplay: {
    delay: 3500,
    disableOnInteraction: false,
  },
  speed: 900,
});

// Header scroll effect + deco parallax
const header = document.querySelector('.header');
const decoCircles = document.querySelectorAll('.deco_circle');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 20);
  decoCircles.forEach(circle => {
    const speed = parseFloat(circle.dataset.speed);
    const offsetTop = circle.getBoundingClientRect().top + y - parseFloat(circle.style.transform.match(/translateY\(([^p]+)/) ?.[1] || '0');
    const localY = y - offsetTop;
    const scaleSpeed = parseFloat(circle.dataset.scale || '0');
    const scale = 1 + Math.abs(localY) * scaleSpeed;
    circle.style.transform = `translateY(${localY * speed}px) scale(${scale})`;
  });
}, { passive: true });

// Burger menu
const burgerBtn = document.querySelector('.burger_btn');
const headerNav = document.querySelector('.header_nav');

burgerBtn?.addEventListener('click', () => {
  const isOpen = burgerBtn.classList.toggle('open');
  headerNav.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close mobile nav on link click
headerNav?.querySelectorAll('.nav_link').forEach(link => {
  link.addEventListener('click', () => {
    burgerBtn.classList.remove('open');
    headerNav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Scroll animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade_in').forEach(el => observer.observe(el));

// Active nav link on scroll
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav_link[href^="#"]');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 100) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}, { passive: true });
