// HappyScenar — audio/mobile-behaviors.js : comportements smartphone (ex-05 §2)
    // =========================================================================
    // V30 : COMPORTEMENTS SMARTPHONE
    // =========================================================================
    (function setupMobileEnhancements() {
        const mq = window.matchMedia('(max-width: 950px)');

        // 1. En-tête masqué quand on descend, réaffiché quand on remonte
        const header = document.querySelector('header');
        if (header) {
            let lastY = window.scrollY, ticking = false;
            window.addEventListener('scroll', () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    ticking = false;
                    const y = window.scrollY, d = y - lastY;
                    if (!mq.matches || y < 80) { header.classList.remove('header-hidden'); lastY = y; return; }
                    if (Math.abs(d) < 8) return;
                    const ae = document.activeElement;
                    const typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
                    const drawer = document.getElementById('headerActionsDrawer');
                    const drawerOpen = drawer && drawer.classList.contains('mobile-open');
                    if (d > 0 && !typing && !drawerOpen) header.classList.add('header-hidden');
                    else if (d < 0) header.classList.remove('header-hidden');
                    lastY = y;
                });
            }, { passive: true });
        }

        // 2. Bouton flottant « Scènes ↓ » / « ↑ Haut »
        const anchor = document.getElementById('scenesContainer');
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'mobile-jump-fab hidden';
        fab.setAttribute('aria-label', 'Aller aux scènes ou remonter');
        document.body.appendChild(fab);

        const sectionHead = () => (anchor && anchor.previousElementSibling) || anchor;
        const reached = () => anchor && anchor.getBoundingClientRect().top < window.innerHeight * 0.6;
        function updateFab() {
            const structure = document.getElementById('viewStructure');
            const onStructure = structure && !structure.classList.contains('hidden');
            const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
            fab.classList.toggle('hidden', !(mq.matches && onStructure && anchor) || typing);
            fab.textContent = reached() ? '⬆ Haut' : '🎬 Scènes ↓';
        }
        fab.addEventListener('click', () => {
            if (reached()) window.scrollTo({ top: 0, behavior: 'smooth' });
            else sectionHead().scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        window.addEventListener('scroll', updateFab, { passive: true });
        window.addEventListener('resize', updateFab);
        document.addEventListener('focusin', updateFab);
        document.addEventListener('focusout', () => setTimeout(updateFab, 50));
        if (typeof window.switchView === 'function') {
            const original = window.switchView;
            window.switchView = function () {
                const r = original.apply(this, arguments);
                updateFab();
                return r;
            };
        }
        updateFab();

        // 3. Sur mobile : roue repliée par défaut, aide préliminaire repliée si le projet est déjà entamé
        if (mq.matches) {
            // v90 : le tiroir Coach est fermé par défaut (toggleHeroWheel l'ouvrait au démarrage sur mobile)
            const started = (appState.logline || '').trim() !== '' ||
                Object.values(appState.scenes || {}).some(a => a && a.length);
            if (started && typeof isPremiseWizardOpen !== 'undefined' && isPremiseWizardOpen) togglePremiseWizard();
        }
    })();

