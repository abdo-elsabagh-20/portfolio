

/* ── Typed text effect ── */
const typedEl = document.getElementById('typed-text');
const phrases = ['Full-Stack Developer', 'UI/UX Enthusiast', 'Problem Solver', 'Open Source Contributor'];
let phraseIdx = 0, charIdx = 0, isDeleting = false;

function type() {
    const current = phrases[phraseIdx];
    if (isDeleting) {
        typedEl.textContent = current.substring(0, charIdx--);
    } else {
        typedEl.textContent = current.substring(0, charIdx++);
    }

    let delay = isDeleting ? 50 : 100;
    if (!isDeleting && charIdx === current.length + 1) { delay = 2000; isDeleting = true; }
    if (isDeleting && charIdx === -1) { isDeleting = false; charIdx = 0; phraseIdx = (phraseIdx + 1) % phrases.length; delay = 500; }

    setTimeout(type, delay);
}
document.addEventListener('DOMContentLoaded', () => { if (typedEl) type(); });

/* ── Navbar scroll behaviour ── */
const navbar = document.getElementById('navbar');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    navbar.classList.toggle('scrolled', scrollY > 50);
    // hide/show navbar on scroll direction
    if (scrollY > lastScrollY && scrollY > 150) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }
    lastScrollY = scrollY;

    highlightNav();
    toggleBackTop();
}, { passive: true });

/* ── Active nav link highlighting ── */
function highlightNav() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 120;
    sections.forEach(sec => {
        const link = document.querySelector(`.nav-links a[href="#${sec.id}"]`);
        if (!link) return;
        const top = sec.offsetTop, bottom = top + sec.offsetHeight;
        link.classList.toggle('active', scrollPos >= top && scrollPos < bottom);
    });
}

/* ── Hamburger menu ── */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');
hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
});
document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
    });
});

/* ── Back-to-top ── */
const backTop = document.getElementById('back-top');
function toggleBackTop() {
    backTop?.classList.toggle('visible', window.scrollY > 400);
}
backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── Scroll-reveal (IntersectionObserver) ── */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});

/* ── Skills orbit — distribute icons on an ellipse ── */
function layoutOrbit() {
    const orbit = document.querySelector('.orbit-ring');
    if (!orbit) return;
    const items = orbit.querySelectorAll('.orbit-item');
    const count = items.length;
    const rx = orbit.offsetWidth / 2 - 36;   // horizontal radius
    const ry = orbit.offsetHeight / 2 - 36;   // vertical radius
    const cx = orbit.offsetWidth / 2;
    const cy = orbit.offsetHeight / 2;

    items.forEach((item, i) => {
        const angle = (2 * Math.PI * i) / count - Math.PI / 2;
        const x = cx + rx * Math.cos(angle) - 36;
        const y = cy + ry * Math.sin(angle) - 36;
        item.style.left = `${x}px`;
        item.style.top = `${y}px`;
    });
}

window.addEventListener('DOMContentLoaded', layoutOrbit);
window.addEventListener('resize', layoutOrbit);

/* ── Smooth scroll for anchor links ── */
document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

/* ── Canvas particle background for hero ── */
(function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    function resize() {
        W = canvas.width = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.r = Math.random() * 1.5 + 0.4;
            this.vx = (Math.random() - 0.5) * 0.3;
            this.vy = (Math.random() - 0.5) * 0.3;
            this.a = Math.random() * 0.5 + 0.1;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(94,234,212,${this.a})`;
            ctx.fill();
        }
    }

    function init() {
        resize();
        particles = Array.from({ length: 90 }, () => new Particle());
    }

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(94,234,212,${0.08 * (1 - dist / 120)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        drawLines();
        requestAnimationFrame(loop);
    }

    window.addEventListener('DOMContentLoaded', () => { init(); loop(); });
    window.addEventListener('resize', init, { passive: true });
})();
