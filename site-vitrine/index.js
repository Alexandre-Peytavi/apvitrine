(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduced ? 'auto' : 'smooth';
    const cleanPath = () => window.location.pathname.replace(/index\.html$/, '') + window.location.search;

    // Navigation sans # dans l'URL
    document.addEventListener('click', e => {
        const link = e.target.closest('a[href^="#"], a[href^="index.html#"]');
        if (!link) return;
        const target = document.getElementById(link.getAttribute('href').split('#')[1]);
        if (!target) return;
        e.preventDefault();
        history.replaceState(null, '', cleanPath());
        target.scrollIntoView({ behavior, block: 'start' });
    }, true);

    // Arrivée depuis une autre page
    window.addEventListener('load', () => {
        const id = window.location.hash.slice(1);
        const target = id && document.getElementById(id);
        if (target) target.scrollIntoView();
        history.replaceState(null, '', cleanPath());
    });

    // Menu mobile
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav-mobile');
    const setMenu = open => {
        nav.classList.toggle('open', open);
        burger.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', open);
    };
    burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    // Animations au défilement
    if ('IntersectionObserver' in window && !reduced) {
        const io = new IntersectionObserver(
            entries => entries.forEach(e => e.target.classList.toggle('in', e.isIntersecting)),
            { rootMargin: '0px 0px -6% 0px' }
        );
        document.querySelectorAll('.section-inner, .cat-title, .produit-card').forEach(el => {
            el.classList.add('reveal', 'pending');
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
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior }));
    updateToTop();

    // Formulaire (démo : aucun envoi)
    const form = document.getElementById('form');
    if (form) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            form.reset();
            document.getElementById('retour').textContent = 'Démo : aucun message n’est envoyé.';
        });
    }
})();