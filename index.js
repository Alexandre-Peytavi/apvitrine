
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Navigation sans # dans l'URL
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const id = this.getAttribute('href').substring(1);
            const target = document.getElementById(id);

            if (!target) return;

            e.preventDefault();

            target.scrollIntoView({
                behavior: reduced ? 'auto' : 'smooth',
                block: 'start'
            });

            history.replaceState(null, '', window.location.pathname);
        });
    });

    // Menu mobile
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav-mobile');

    const closeMenu = () => {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
    };

    burger.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
    });

    nav.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeMenu();
    });

    // Animations
    if ('IntersectionObserver' in window && !reduced) {
        const io = new IntersectionObserver(
            entries => entries.forEach(e => {
                e.target.classList.toggle('in', e.isIntersecting);
            }),
            { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
        );

        document.querySelectorAll('.reveal').forEach(el => {
            el.classList.add('pending');
            io.observe(el);
        });
    }

    // Retour en haut
    const toTop = document.getElementById('to-top');
    let ticking = false;

    const updateToTop = () => {
        toTop.classList.toggle('show', window.scrollY > 600);
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateToTop);
        }
    }, { passive: true });

    toTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: reduced ? 'auto' : 'smooth'
        });
    });

    updateToTop();

    // Formulaire
    const form = document.getElementById('contact-form');
    const status = document.getElementById('status');

    const FORM_ID = 'xzegrgyr';
    const FORM_ENDPOINT = 'https://formspree.io/f/' + FORM_ID;

    if (FORM_ID) form.action = FORM_ENDPOINT;

    const BESOINS = [
        "Plaque d'avis Google",
        "Site vitrine HTML",
        "Site vitrine WordPress",
        "Plaque + site vitrine",
        "Autre demande"
    ];

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const MIN_FILL_MS = 3000;
    const COOLDOWN_MS = 30000;

    const loadedAt = Date.now();
    let lastSent = 0;

    // Boutons devis
    document.querySelectorAll('[data-devis]').forEach(a => {
        a.addEventListener('click', () => {
            form.elements.type.value = 'Demande de devis';

            if (a.dataset.besoin) {
                form.elements.besoin.value = a.dataset.besoin;
            }
        });
    });

    const show = (msg, cls) => {
        status.className = 'status ' + (cls || '');
        status.textContent = msg;
    };

    form.addEventListener('submit', async e => {
        e.preventDefault();

        const f = form.elements;

        // Anti-spam
        if (f._gotcha.value || Date.now() - loadedAt < MIN_FILL_MS) return;

        if (Date.now() - lastSent < COOLDOWN_MS) {
            show('Merci de patienter quelques secondes avant un nouvel envoi.', 'error');
            return;
        }

        const data = {
            nom: f.name.value.trim().slice(0, 100),
            email: f.email.value.trim().slice(0, 254),
            besoin: f.besoin.value,
            message: f.message.value.trim().slice(0, 2000),
            type: f.type.value === 'Demande de devis'
                ? 'Demande de devis'
                : 'Contact'
        };

        if (data.nom.length < 2 || data.message.length < 10) {
            form.reportValidity();
            show('Merci de compléter votre nom et votre message.', 'error');
            return;
        }

        if (!EMAIL_RE.test(data.email)) {
            show('Adresse e-mail invalide.', 'error');
            return;
        }

        if (!BESOINS.includes(data.besoin)) {
            show('Besoin invalide.', 'error');
            return;
        }

        const btn = document.getElementById('send');
        btn.disabled = true;

        show('Envoi en cours…');

        try {
            if (!FORM_ID) throw new Error('config');

            const r = await fetch(FORM_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    ...data,
                    _subject: data.type + ' – APVitrine'
                })
            });

            if (!r.ok) {
                const err = new Error('http');
                err.status = r.status;
                throw err;
            }

            lastSent = Date.now();
            form.reset();
            f.type.value = 'Contact';

            show(
                'Merci, votre message a bien été envoyé. Je reviens vers vous rapidement.',
                'ok'
            );

        } catch (err) {
            console.error('Formulaire APVitrine :', err.message, err.status || '');

            const why = err.message === 'config'
                ? 'ID Formspree non renseigné dans index.js'
                : err.message === 'http'
                    ? 'Formspree a répondu ' + err.status
                    : 'requête bloquée ou réseau (voir la console, F12)';

            show(
                "L'envoi a échoué (" + why + "). Vous pouvez réessayer ou écrire à apvitrine.pro@gmail.com.",
                'error'
            );

        } finally {
            btn.disabled = false;
        }
    });
})();
