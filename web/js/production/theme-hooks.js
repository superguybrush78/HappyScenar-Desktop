// HappyScenar — production/theme-hooks.js : hooks setWsSubView, garde du thème visuel, suivi auto macOS/heure & restauration au démarrage (ex-12 §6b)
    // Hook setWsSubView pour replier le panneau gauche sur la Feuille Blanche si activé
    if (typeof window.setWsSubView === "function" && !window.__v97WsSubPatched) {
        window.__v97WsSubPatched = true;
        const origSetWsSubView = window.setWsSubView;
        window.setWsSubView = function (sub) {
            const prefs = getUiThemePrefs();
            if (prefs.autoCollapseFreewrite && sub === "freewrite" && window.innerWidth > 1020) {
                if (typeof wsBinderOpen !== "undefined") wsBinderOpen = false;
                if (typeof applyWsPaneVisibility === "function") applyWsPaneVisibility();
            } else if (sub === "script" && prefs.layout !== "focus" && prefs.layout !== "rightonly" && window.innerWidth > 1020) {
                if (typeof wsBinderOpen !== "undefined") wsBinderOpen = true;
                if (typeof applyWsPaneVisibility === "function") applyWsPaneVisibility();
            }
            return origSetWsSubView.apply(this, arguments);
        };
    }

    // Empêcher changeProjectGenre d'écraser un thème visuel personnalisé
    if (typeof window.applyGenreTheme === "function" && !window.__v96GenreThemePatched) {
        window.__v96GenreThemePatched = true;
        const origApplyGenreTheme = window.applyGenreTheme;
        window.applyGenreTheme = function (genreKey) {
            const prefs = getUiThemePrefs();
            if (prefs.visual !== "genre") return;
            return origApplyGenreTheme.apply(this, arguments);
        };
    }

    // Suivi dynamique du mode clair/sombre macOS si le thème "auto" est actif
    if (window.matchMedia) {
        try {
            const mq = window.matchMedia("(prefers-color-scheme: dark)");
            const onSysChange = () => {
                const prefs = getUiThemePrefs();
                if (prefs.visual === "auto") applyUiVisualTheme("auto", false, false);
            };
            if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSysChange);
            else if (typeof mq.addListener === "function") mq.addListener(onSysChange);
        } catch (e) {}
    }

    // Suivi dynamique selon l'heure (7h–19h Jour / 19h–7h Nuit) si le thème "auto_time" est actif
    (function () {
        if (window.__v156AutoTimeThemeWatcher) return;
        window.__v156AutoTimeThemeWatcher = true;
        const checkAutoTimeTheme = () => {
            try {
                const prefs = getUiThemePrefs();
                if (prefs.visual !== "auto_time") return;
                const eff = resolveEffectiveVisualTheme("auto_time", prefs);
                const curIsLight = document.body.classList.contains("theme-light-mode");
                if (curIsLight !== !!eff.isLight) {
                    applyUiVisualTheme("auto_time", false, false);
                }
            } catch (e) {}
        };
        setInterval(checkAutoTimeTheme, 60000);
        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) checkAutoTimeTheme();
        });
    })();

    // Restauration complète au démarrage
    (function () {
        const prefs = getUiThemePrefs();
        applyUiVisualTheme(prefs.visual, false, false);
        applyUiLayoutTheme(prefs.layout, false, false);
        applyUiTypographyAndComfort(false);
    })();


