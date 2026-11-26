// ---- Typing Effect ----
const roles = [
    'Cloud Computing & Backend Specialist',
    'Fullstack & PWA Developer (Node.js & Hapi)',
    'Bangkit Academy 2024 Graduate (Top 50 Capstone)',
    'Coding Camp 2025 DBS Foundation (Top 3.9%)',
    'Technical Operator Staff (Zero Downtime)',
    'Creative & Digital Presentation Specialist',
];
let roleIdx = 0, charIdx = 0, deleting = false;
const typingEl = document.getElementById('typingText');

function typeEffect() {
    const current = roles[roleIdx];
    if (!deleting) {
        typingEl.textContent = current.slice(0, ++charIdx);
        if (charIdx === current.length) {
            deleting = true;
            setTimeout(typeEffect, 1800);
            return;
        }
    } else {
        typingEl.textContent = current.slice(0, --charIdx);
        if (charIdx === 0) {
            deleting = false;
            roleIdx = (roleIdx + 1) % roles.length;
        }
    }
    setTimeout(typeEffect, deleting ? 50 : 85);
}
typeEffect();

// ---- Scroll Reveal ----
const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            observer.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });
reveals.forEach(el => observer.observe(el));

// ---- Count Up Animation ----
function countUp(el, target, duration = 1800) {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
        start = Math.min(start + step, target);
        el.textContent = Math.floor(start).toLocaleString();
        if (start >= target) clearInterval(timer);
    }, 16);
}
const countEls = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            countUp(e.target, parseInt(e.target.dataset.count));
            countObserver.unobserve(e.target);
        }
    });
}, { threshold: 0.5 });
countEls.forEach(el => countObserver.observe(el));

// ---- Navbar Scroll ----
const nav = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// ---- Mobile Menu ----
function toggleMenu() {
    document.getElementById('navLinks').classList.toggle('open');
}
document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('open');
    });
});

// ---- Active Nav Highlight ----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
        if (window.scrollY >= s.offsetTop - 140) current = s.id;
    });
    navLinks.forEach(a => {
        if (a.getAttribute('href') === '#' + current) {
            a.style.color = 'var(--clr-text)';
            a.style.fontWeight = '700';
        } else {
            a.style.color = '';
            a.style.fontWeight = '';
        }
    });
});
