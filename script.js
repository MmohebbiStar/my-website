// ===== Optimized High-Performance Script =====
(function() {
    'use strict';

    const isMobile = window.innerWidth < 768 || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.getElementById('header');
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');

    let scrollY = 0, ticking = false;
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let ringX = mouseX, ringY = mouseY;

    // ===== Cursor (desktop only) =====
    if (!isMobile) {
        document.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });
        document.querySelectorAll('a, button, .feature-card, .gallery-item').forEach(el => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
        });
    } else {
        cursorDot.style.display = 'none';
        cursorRing.style.display = 'none';
        document.body.style.cursor = 'auto';
        document.querySelectorAll('a, button').forEach(el => el.style.cursor = 'pointer');
    }

    // ===== Mobile Menu =====
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const spans = hamburger.querySelectorAll('span');
            const open = navMenu.classList.contains('active');
            spans[0].style.transform = open ? 'rotate(45deg) translate(5px,5px)' : '';
            spans[1].style.opacity = open ? '0' : '';
            spans[2].style.transform = open ? 'rotate(-45deg) translate(5px,-5px)' : '';
        });
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                closeMenu();
            });
        });

        function closeMenu() {
            navMenu.classList.remove('active');
            hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }

        // Close menu when clicking outside of it (on backdrop / main page)
        document.addEventListener('click', (e) => {
            if (!navMenu.classList.contains('active')) return;
            if (navMenu.contains(e.target) || hamburger.contains(e.target)) return;
            closeMenu();
        });

        // Close menu when scrolling
        window.addEventListener('scroll', () => {
            if (navMenu.classList.contains('active')) closeMenu();
        }, { passive: true });
    }

    // ===== Reveal =====
    const revealObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

    // ===== Counter =====
    const counterObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                const tgt = parseInt(e.target.dataset.target);
                const pd = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
                let cur = 0;
                const step = Math.max(1, tgt / 40);
                const t = setInterval(() => {
                    cur += step;
                    if (cur >= tgt) { e.target.textContent = tgt.toString().replace(/\d/g, d => pd[d]); clearInterval(t); }
                    else e.target.textContent = Math.floor(cur).toString().replace(/\d/g, d => pd[d]);
                }, 30);
                counterObs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-number[data-target]').forEach(s => counterObs.observe(s));

    // ===== Smooth Scroll =====
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (ev) => {
            ev.preventDefault();
            const href = a.getAttribute('href');
            if (href === '#' || href === '#home') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
            const t = document.querySelector(href);
            if (t) window.scrollTo({ top: t.offsetTop - header.offsetHeight, behavior: 'smooth' });
        });
    });

    // ===== Scroll handler =====
    function onScroll() {
        scrollY = window.scrollY;
        header.classList.toggle('scrolled', scrollY > 50);
        let current = '';
        document.querySelectorAll('section[id]').forEach(sec => {
            if (scrollY >= sec.offsetTop - 200) current = sec.id;
        });
        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
        const orbs = document.querySelectorAll('.orb');
        orbs.forEach((orb, i) => { orb.style.transform = `translateY(${scrollY * (i + 1) * 0.02}px)`; });
        ticking = false;
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });

    // ===== Single RAF loop for cursor =====
    function tick() {
        if (!isMobile) {
            cursorDot.style.transform = `translate(${mouseX - 4}px, ${mouseY - 4}px)`;
            ringX += (mouseX - ringX) * 0.2;
            ringY += (mouseY - ringY) * 0.2;
            cursorRing.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;
        }
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

})();

/* ===== Review Modal & Submission ===== */
(function() {
    const modal = document.getElementById('reviewModal');
    if (!modal) return;
    const form = document.getElementById('reviewForm');
    const stars = document.querySelectorAll('#ratingStars button');
    const ratingInput = document.getElementById('ratingValue');
    const grid = document.getElementById('reviewsGrid');
    let currentRating = 5;

    function highlightStars(v) {
        stars.forEach(s => {
            const sv = parseInt(s.dataset.v);
            s.classList.toggle('hovered', sv <= v);
        });
    }
    function setActiveStars(v) {
        stars.forEach(s => {
            const sv = parseInt(s.dataset.v);
            s.classList.toggle('active', sv <= v);
        });
    }

    window.setRating = function(v) {
        currentRating = v;
        ratingInput.value = v;
        setActiveStars(v);
    };

    stars.forEach(s => {
        s.addEventListener('mouseenter', () => highlightStars(parseInt(s.dataset.v)));
        s.addEventListener('mouseleave', () => setActiveStars(currentRating));
    });

    window.openReviewModal = function() {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => form.querySelector('input[name="name"]').focus(), 300);
    };
    window.closeReviewModal = function() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        form.reset();
        currentRating = 5;
        setActiveStars(5);
    };

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeReviewModal();
    });

    // Avatar color palette
    const palette = [
        ['#a78bfa','#6366f1'], ['#f472b6','#ec4899'], ['#fbbf24','#f59e0b'],
        ['#34d399','#10b981'], ['#60a5fa','#3b82f6'], ['#f87171','#ef4444'],
        ['#fb923c','#f97316'], ['#38bdf8','#0ea5e9']
    ];
    function pickColor(name) {
        let h = 0; for (let i=0;i<name.length;i++) h = (h*31 + name.charCodeAt(i)) & 0xff;
        return palette[h % palette.length];
    }

    function renderReview(r) {
        const el = document.createElement('div');
        el.className = 'review-card reveal';
        const [c1,c2] = pickColor(r.name);
        const initial = r.name.charAt(0);
        const starsStr = '★'.repeat(r.rating);
        el.innerHTML = `
            <div class="review-stars">${starsStr}</div>
            <p class="review-text"></p>
            <div class="review-author">
                <div class="review-avatar" style="background: linear-gradient(135deg,${c1},${c2})">${initial}</div>
                <div>
                    <div class="review-name"></div>
                    <div class="review-role">${r.role ? '' : ''}</div>
                </div>
            </div>`;
        el.querySelector('.review-text').textContent = r.text;
        el.querySelector('.review-name').textContent = r.name;
        el.querySelector('.review-role').textContent = r.role || 'کارفرما';
        grid.appendChild(el);
    }

    // Load reviews from localStorage
    function loadReviews() {
        try {
            const stored = JSON.parse(localStorage.getItem('mohebbiReviews') || '[]');
            stored.forEach(renderReview);
        } catch(e){}
    }
    loadReviews();

    window.submitReview = function(e) {
        e.preventDefault();
        const fd = new FormData(form);
        const review = {
            name: fd.get('name').trim(),
            role: fd.get('role').trim(),
            text: fd.get('text').trim(),
            rating: parseInt(ratingInput.value) || 5,
            date: Date.now()
        };
        if (!review.name || !review.text) return;

        // Save to localStorage
        try {
            const stored = JSON.parse(localStorage.getItem('mohebbiReviews') || '[]');
            stored.unshift(review);
            localStorage.setItem('mohebbiReviews', JSON.stringify(stored));
        } catch(e){}

        renderReview(review);
        closeReviewModal();

        // Simple success toast
        const toast = document.createElement('div');
        toast.textContent = '✓ نظر شما با موفقیت ثبت شد';
        Object.assign(toast.style, {
            position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg,#22c55e,#16a34a)', color: '#fff',
            padding: '0.8rem 1.4rem', borderRadius: '12px', fontSize: '0.9rem',
            zIndex: 10001, boxShadow: '0 10px 30px rgba(34,197,94,0.3)',
            opacity: '0', transition: 'opacity 0.3s ease, transform 0.3s ease'
        });
        document.body.appendChild(toast);
        requestAnimationFrame(() => { toast.style.opacity='1'; });
        setTimeout(() => {
            toast.style.opacity='0'; toast.style.transform='translateX(-50%) translateY(10px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };

    // Init stars to 5
    setActiveStars(5);
})();
