// Mengatur menu navigasi agar otomatis menyala (.active) sesuai posisi scroll
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        // Menentukan section mana yang sedang dilihat user saat ini
        if (pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

// =====================
// ACCORDION
// =====================
document.querySelectorAll('.accordion-header').forEach(btn => {
    btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const isOpen = item.classList.contains('open');

        // Tutup semua item dulu
        document.querySelectorAll('.accordion-item.open').forEach(openItem => {
            openItem.classList.remove('open');
        });

        // Kalau tadi belum open, buka item ini
        if (!isOpen) {
            item.classList.add('open');
        }
    });
});

// ========================
// SCROLL FADE-UP ANIMATION
// ========================
const fadeEls = document.querySelectorAll('.fade-up');

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            // Delay bertahap tiap card
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, i * 100);
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

fadeEls.forEach(el => observer.observe(el));

// ========================
// FLIP CARD (klik mobile)
// ========================
document.querySelectorAll('.cert-flip-wrap').forEach(card => {
    card.addEventListener('click', () => {
        card.classList.toggle('flipped');
    });
});

// ========================
// PARTICLE NETWORK
// ========================
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
const PARTICLE_COUNT = 70;
const MAX_DIST = 140;
const PARTICLE_COLOR = '78, 168, 222';

function resizeCanvas() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
}

window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.6,
            vy: (Math.random() - 0.5) * 0.6,
            r: Math.random() * 2 + 1.5
        });
    }
}

function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Gambar garis antar partikel yang berdekatan
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < MAX_DIST) {
                const opacity = 1 - dist / MAX_DIST;
                ctx.beginPath();
                ctx.strokeStyle = `rgba(${PARTICLE_COLOR}, ${opacity * 0.4})`;
                ctx.lineWidth = 0.8;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    // Gambar titik partikel
    particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${PARTICLE_COLOR}, 0.85)`;
        ctx.fill();
    });
}

function updateParticles() {
    particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        // Pantul di tepi
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    });
}

function animate() {
    updateParticles();
    drawParticles();
    requestAnimationFrame(animate);
}

resizeCanvas();
initParticles();
animate();

// ========================
// PROJECT SLIDER
// ========================
let currentSlide = 0;
const totalSlides = 7;

function updateSlider() {
    const track = document.getElementById('projectTrack');
    const dotsContainer = document.getElementById('projectDots');
    if (!track) return;

    const perView = window.innerWidth <= 768 ? 1 : 2;
    const gap = 24;
    const slideWidth = track.parentElement.offsetWidth;
    const cardWidth = (slideWidth - gap * (perView - 1)) / perView;
    const maxSlide = totalSlides - perView;
    currentSlide = Math.min(currentSlide, maxSlide);
    const offset = currentSlide * (cardWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    // Generate dots
    if (dotsContainer.children.length === 0) {
        for (let i = 0; i <= maxSlide; i++) {
            const dot = document.createElement('span');
            dot.className = 'dot' + (i === 0 ? ' active' : '');
            dot.onclick = () => goToSlide(i);
            dotsContainer.appendChild(dot);
        }
    }

    document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === currentSlide));
}

function slideProject(dir) {
    const perView = window.innerWidth <= 768 ? 1 : 2;
    const maxSlide = totalSlides - perView;
    currentSlide = Math.max(0, Math.min(currentSlide + dir, maxSlide));
    updateSlider();
}

function goToSlide(index) {
    currentSlide = index;
    updateSlider();
}

window.addEventListener('resize', updateSlider);
window.addEventListener('load', updateSlider);

// ========================
// LIGHTBOX
// ========================
function openLightbox(src, caption) {
    const lb = document.getElementById('lightbox');
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox-caption').textContent = caption || '';
    lb.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    document.getElementById('lightbox').classList.remove('active');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
});

// ========================
// DRAG TO SCROLL (Project)
// ========================
const scrollWrapper = document.querySelector('.project-scroll-wrapper');
if (scrollWrapper) {
    let isDown = false;
    let startX;
    let scrollLeft;

    scrollWrapper.addEventListener('mousedown', (e) => {
        isDown = true;
        startX = e.pageX - scrollWrapper.offsetLeft;
        scrollLeft = scrollWrapper.scrollLeft;
    });

    scrollWrapper.addEventListener('mouseleave', () => isDown = false);
    scrollWrapper.addEventListener('mouseup', () => isDown = false);

    scrollWrapper.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - scrollWrapper.offsetLeft;
        const walk = (x - startX) * 1.5;
        scrollWrapper.scrollLeft = scrollLeft - walk;
    });
}
