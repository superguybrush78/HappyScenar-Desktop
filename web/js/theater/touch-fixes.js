// HappyScenar — theater/touch-fixes.js : correctifs tactiles & smartphone (tiroirs, PureRef, outils, liège) (ex-08b §4)
    // =========================================================================
    // V73.1 : CORRECTIFS TACTILES & SMARTPHONE (TIROIRS, PUREREF, OUTILS, LIÈGE)
    // =========================================================================
    function applyWsPaneVisibility() {
        const b = document.getElementById('wsBinder');
        const ins = document.getElementById('wsInspector');
        const bd = document.getElementById('wsMobileDrawerBackdrop');
        if (b) b.classList.toggle('hidden', !wsBinderOpen);
        if (ins) ins.classList.toggle('hidden', !wsInspectorOpen);
        if (bd) {
            const showBackdrop = window.innerWidth <= 1020 && (wsBinderOpen || wsInspectorOpen);
            bd.classList.toggle('hidden', !showBackdrop);
        }
    }

    function closeWsMobileDrawers() {
        wsBinderOpen = false;
        wsInspectorOpen = false;
        applyWsPaneVisibility();
    }

    function wsMoveSceneToStep(fromStepId, sceneId, toStepId) {
        if (fromStepId === toStepId) return;
        const srcArr = appState.scenes[fromStepId] || [];
        const idx = srcArr.findIndex(s => s.id === sceneId);
        if (idx === -1) return;
        const [moved] = srcArr.splice(idx, 1);
        if (!appState.scenes[toStepId]) appState.scenes[toStepId] = [];
        appState.scenes[toStepId].push(moved);
        wsActiveStepId = toStepId;
        wsActiveSceneId = moved.id;
        saveData();
        renderWsBinder();
        renderWsCorkboard();
        renderWsInspector();
        const destLabel = toStepId === 0 ? 'Non classé' : `l'Étape ${toStepId}`;
        showToast(`📌 Scène déplacée vers ${destLabel} !`);
    }

    // Ferme automatiquement le menu 🛠️ Outils après un clic sur smartphone
    (function initMobileToolsAutoClose() {
        const drawer = document.getElementById('headerActionsDrawer');
        if (!drawer) return;
        drawer.addEventListener('click', (e) => {
            if (window.innerWidth > 950) return;
            const btn = e.target.closest('button');
            if (!btn) return;
            drawer.classList.remove('mobile-open');
            const toggleBtn = document.getElementById('mobileToolsBtn');
            if (toggleBtn) {
                toggleBtn.classList.remove('open');
                toggleBtn.setAttribute('aria-expanded', 'false');
                toggleBtn.textContent = '🎬 Studios ▾';
            }
        });
    })();

    // Support tactile (touchstart/touchmove/touchend) pour la fenêtre flottante PureRef
    (function initPureRefTouchDrag() {
        const win = document.getElementById('pureRefFloat');
        const handle = document.getElementById('pureRefDragHandle');
        if (!win || !handle) return;
        let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
        handle.addEventListener('touchstart', (e) => {
            if (e.target.tagName === 'BUTTON' || !e.touches || !e.touches[0]) return;
            dragging = true;
            const t = e.touches[0];
            const r = win.getBoundingClientRect();
            origLeft = r.left; origTop = r.top;
            startX = t.clientX; startY = t.clientY;
            win.style.right = 'auto'; win.style.bottom = 'auto';
            win.style.left = origLeft + 'px'; win.style.top = origTop + 'px';
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            if (!dragging || !e.touches || !e.touches[0]) return;
            e.preventDefault();
            const t = e.touches[0];
            win.style.left = Math.max(4, Math.min(window.innerWidth - 120, origLeft + (t.clientX - startX))) + 'px';
            win.style.top = Math.max(4, Math.min(window.innerHeight - 120, origTop + (t.clientY - startY))) + 'px';
        }, { passive: false });
        window.addEventListener('touchend', () => { dragging = false; });
    })();


