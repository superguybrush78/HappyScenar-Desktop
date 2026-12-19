// HappyScenar — writing/coach-drawer.js : tiroir Coach & Aides (4 onglets) + accueil unifié 3 portes (ex-07 §3)
    // =========================================================================
    // V65 : TIROIR UNIQUE 💡 COACH & AIDES (4 ONGLETS) + ACCUEIL UNIFIÉ (3 PORTES)
    // =========================================================================
    var coachDrawerTab = 'step';
    var unifiedWelcomeDismissedSession = false;

    function openCoachDrawer(tab) {
        const drawer = document.getElementById('coachDrawer');
        const backdrop = document.getElementById('coachDrawerBackdrop');
        if (!drawer) return;
        if (tab) coachDrawerTab = tab;
        drawer.classList.remove('hidden');
        if (backdrop) backdrop.classList.remove('hidden');
        setCoachDrawerTab(coachDrawerTab);
        const sel = document.getElementById('coachStepSelect');
        if (sel) sel.value = String(appState.currentStepId || 1);
        renderStepCoach();
        renderHeroWheel();
        renderPremiseWizard();
    }

    function closeCoachDrawer() {
        const drawer = document.getElementById('coachDrawer');
        const backdrop = document.getElementById('coachDrawerBackdrop');
        if (drawer) drawer.classList.add('hidden');
        if (backdrop) backdrop.classList.add('hidden');
    }

    function toggleCoachDrawer(tab) {
        const drawer = document.getElementById('coachDrawer');
        if (!drawer) return;
        if (drawer.classList.contains('hidden')) openCoachDrawer(tab || coachDrawerTab);
        else closeCoachDrawer();
    }

    function setCoachDrawerTab(tab) {
        coachDrawerTab = ['step', 'examples', 'wheel', 'premise'].includes(tab) ? tab : 'step';
        ['step', 'examples', 'wheel', 'premise'].forEach(t => {
            const btn = document.getElementById('coachTabBtn_' + t);
            const panel = document.getElementById('coachPanel_' + t);
            if (btn) btn.classList.toggle('active', t === coachDrawerTab);
            if (panel) panel.classList.toggle('hidden', t !== coachDrawerTab);
        });
        const stepBar = document.getElementById('coachStepSelectorBar');
        if (stepBar) stepBar.classList.toggle('hidden', coachDrawerTab === 'premise');
        if (coachDrawerTab === 'wheel') renderHeroWheel();
        if (coachDrawerTab === 'premise') renderPremiseWizard();
        if (coachDrawerTab === 'step' || coachDrawerTab === 'examples') renderStepCoach();
    }

    function syncBrainstormToZenIfOpen() {
        const vw = document.getElementById('viewWrite');
        if (vw && !vw.classList.contains('hidden') && typeof openZenWriteView === 'function') {
            openZenWriteView();
        }
    }

    function updateUnifiedWelcomeUI() {
        const card = document.getElementById('unifiedWelcomeCard');
        if (!card) return;
        const totalScenes = Object.values(appState.scenes || {}).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
        const hasFreeDraft = !!(appState.freeDraft && appState.freeDraft.trim().length > 0);
        const shouldShow = (totalScenes === 0) && !hasFreeDraft && !unifiedWelcomeDismissedSession;
        card.classList.toggle('hidden', !shouldShow);
    }

    function dismissUnifiedWelcome(focusEditor = false) {
        unifiedWelcomeDismissedSession = true;
        updateUnifiedWelcomeUI();
        if (focusEditor) {
            const ta = document.getElementById('zenScriptTextarea');
            if (ta) ta.focus();
        }
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'a') {
            e.preventDefault();
            toggleCoachDrawer();
            return;
        }
        if (e.key === 'Escape') {
            const drawer = document.getElementById('coachDrawer');
            if (drawer && !drawer.classList.contains('hidden')) {
                closeCoachDrawer();
            }
        }
    });


