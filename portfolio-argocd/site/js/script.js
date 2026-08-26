/* ===================================================
   Portfolio — Logique & interactions
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ---- Année dynamique du footer ---- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---- Navbar : effet au scroll ---- */
    const navbar = document.getElementById('navbar');
    const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll);
    onScroll();

    /* ---- Menu mobile ---- */
    const toggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    toggle.addEventListener('click', () => {
        toggle.classList.toggle('open');
        navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('open');
            navLinks.classList.remove('open');
        });
    });

    /* ---- Effet machine à écrire (rôle) ---- */
    const typedEl = document.getElementById('typed-role');
    const roles = [
        'Administrateur Réseau & Systèmes',
        'Linux · Windows Server · Cisco',
        'Sécurité réseau & IDS/IPS',
        'VLAN · OSPF · DHCP · DNS · NAT'
    ];
    let rIndex = 0, cIndex = 0, deleting = false;
    function typeLoop() {
        const current = roles[rIndex];
        if (deleting) {
            cIndex--;
        } else {
            cIndex++;
        }
        typedEl.textContent = current.substring(0, cIndex);

        let delay = deleting ? 40 : 90;
        if (!deleting && cIndex === current.length) {
            delay = 1900;
            deleting = true;
        } else if (deleting && cIndex === 0) {
            deleting = false;
            rIndex = (rIndex + 1) % roles.length;
            delay = 400;
        }
        setTimeout(typeLoop, delay);
    }
    if (typedEl) typeLoop();

    /* ---- Reveal au scroll + barres de compétences ---- */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('visible');

            // Anime les barres si le bloc en contient
            entry.target.querySelectorAll('.skill').forEach(skill => {
                const level = skill.getAttribute('data-level');
                const fill = skill.querySelector('.bar-fill');
                if (fill && level) fill.style.width = level + '%';
            });

            revealObserver.unobserve(entry.target);
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* ---- Lien de navigation actif selon la section ---- */
    const sections = document.querySelectorAll('section[id]');
    const linkMap = {};
    document.querySelectorAll('.nav-link').forEach(l => {
        linkMap[l.getAttribute('href').slice(1)] = l;
    });
    const spy = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                Object.values(linkMap).forEach(l => l.classList.remove('active'));
                const active = linkMap[entry.target.id];
                if (active) active.classList.add('active');
            }
        });
    }, { threshold: 0.5 });
    sections.forEach(s => spy.observe(s));

    /* ---- Formulaire de contact (validation côté client) ---- */
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = form.name;
            const email = form.email;
            const message = form.message;
            let valid = true;

            const fieldOf = (el) => el.closest('.chat-field') || el;
            [name, email, message].forEach(f => fieldOf(f).classList.remove('invalid'));

            if (name.value.trim().length < 2) { fieldOf(name).classList.add('invalid'); valid = false; }
            const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRe.test(email.value.trim())) { fieldOf(email).classList.add('invalid'); valid = false; }
            if (message.value.trim().length < 10) { fieldOf(message).classList.add('invalid'); valid = false; }

            if (!valid) {
                feedback.textContent = 'Veuillez corriger les champs en surbrillance.';
                feedback.className = 'form-feedback error';
                return;
            }

            // Affiche le message envoyé sous forme de bulle dans le chat
            const chatBody = document.querySelector('.chat-body');
            if (chatBody) {
                const now = new Date();
                const time = now.getHours().toString().padStart(2, '0') + ':' +
                             now.getMinutes().toString().padStart(2, '0');
                const bubble = document.createElement('div');
                bubble.className = 'bubble out';
                bubble.innerHTML = message.value.trim().replace(/</g, '&lt;') +
                    '<span class="bubble-time">' + time + '</span>';
                chatBody.appendChild(bubble);

                const reply = document.createElement('div');
                reply.className = 'bubble in';
                reply.innerHTML = 'Merci ' + name.value.trim().replace(/</g, '&lt;') +
                    ' ! Je reviens vers vous très vite.' +
                    '<span class="bubble-time">' + time + '</span>';
                setTimeout(() => {
                    chatBody.appendChild(reply);
                    chatBody.scrollTop = chatBody.scrollHeight;
                }, 700);
                chatBody.scrollTop = chatBody.scrollHeight;
            }

            feedback.textContent = 'Message envoyé !';
            feedback.className = 'form-feedback success';
            form.reset();
            setTimeout(() => { feedback.textContent = ''; feedback.className = 'form-feedback'; }, 6000);
        });
    }

    /* ---- Fond animé : réseau de nœuds ---- */
    initNetworkBackground();
});


/* ===================================================
   Animation de fond : graphe réseau (canvas)
   =================================================== */
function initNetworkBackground() {
    const canvas = document.getElementById('network-bg');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    let width, height, nodes;
    const NODE_COUNT_BASE = 70;
    const MAX_DIST = 150;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        const count = Math.min(NODE_COUNT_BASE, Math.floor(width / 18));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: (Math.random() - 0.5) * 0.4,
            r: Math.random() * 1.8 + 0.8
        }));
    }

    const mouse = { x: null, y: null };
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            // Liens entre nœuds
            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const dx = n.x - m.x, dy = n.y - m.y;
                const dist = Math.hypot(dx, dy);
                if (dist < MAX_DIST) {
                    const op = (1 - dist / MAX_DIST) * 0.35;
                    ctx.strokeStyle = `rgba(34, 211, 238, ${op})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.stroke();
                }
            }

            // Lien vers la souris
            if (mouse.x !== null) {
                const dx = n.x - mouse.x, dy = n.y - mouse.y;
                const dist = Math.hypot(dx, dy);
                if (dist < MAX_DIST * 1.4) {
                    const op = (1 - dist / (MAX_DIST * 1.4)) * 0.5;
                    ctx.strokeStyle = `rgba(59, 130, 246, ${op})`;
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }

            // Nœud
            ctx.fillStyle = 'rgba(103, 232, 249, 0.8)';
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fill();
        }
        requestAnimationFrame(draw);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
    });

    resize();
    draw();
}
