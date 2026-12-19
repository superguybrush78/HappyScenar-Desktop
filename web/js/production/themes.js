// HappyScenar — production/themes.js : thèmes auteur (visuel, auto macOS, placement, typo, largeur, confort & son) (ex-12 §6)
    // =========================================================================
    // V97 / V148 : SYSTÈME COMPLET DE THÈMES AUTEUR (VISUEL, AUTO MACOS, PLACEMENT, TYPO, LARGEUR, CONFORT & SON)
    // =========================================================================
    const UI_VISUAL_THEMES = {
        "auto": {
            id: "auto",
            tier: "essential",
            name: "🌗 Auto système (Jour / Nuit)",
            desc: "Suit automatiquement l'apparence système de l'appareil (clair le jour, sombre la nuit).",
            isAuto: true,
            swatches: ["#f7f8fa", "#1d4ed8", "#1e2636", "#38bdf8"]
        },
        "auto_time": {
            id: "auto_time",
            tier: "essential",
            name: "🕒 Auto selon l'heure (7h–19h)",
            desc: "Passe automatiquement en mode Jour de 7h à 19h, puis en mode Nuit de 19h à 7h (vérification continue).",
            isAuto: true,
            isTimeAuto: true,
            swatches: ["#f4f0e6", "#f59e0b", "#111824", "#38bdf8"]
        },
        "editorial": {
            id: "editorial",
            tier: "essential",
            name: "☀️ Atelier Clair (Éditorial)",
            desc: "Blanc cassé façon iA Writer / Notion, encre anthracite et bleu net pour écrire en plein jour.",
            isLight: true,
            vars: { bgDark: "#eceff4", bgPanel: "#f7f8fa", bgCard: "#ffffff", accent: "#1d4ed8", accentHover: "#1e40af", border: "#d4dbe5", textMain: "#181c24", textMuted: "#4b5563", paperBg: "#ffffff" },
            swatches: ["#eceff4", "#f7f8fa", "#ffffff", "#1d4ed8"]
        },
        "paper": {
            id: "paper",
            tier: "essential",
            name: "📜 Papier & Encre (Jour)",
            desc: "Mode clair manuscrit crème & encre noire (contraste AA+ renforcé) pour écrire en plein jour.",
            isLight: true,
            vars: { bgDark: "#ebe5d8", bgPanel: "#f5f0e6", bgCard: "#e8e1cf", accent: "#9a4006", accentHover: "#7c2d12", border: "#cfc5b2", textMain: "#1e242b", textMuted: "#57534e", paperBg: "#fffdf8" },
            swatches: ["#ebe5d8", "#f5f0e6", "#fffdf8", "#9a4006"]
        },
        "sepia": {
            id: "sepia",
            tier: "essential",
            name: "🍂 Sépia Manuscrit",
            desc: "Papier chaud légèrement ambré très doux pour les yeux en fin de journée et relecture.",
            isLight: true,
            vars: { bgDark: "#e3d6c1", bgPanel: "#efe4d2", bgCard: "#e5d8c3", accent: "#9a3412", accentHover: "#7c2d12", border: "#c7b69c", textMain: "#292018", textMuted: "#5c4d3c", paperBg: "#f9f1e4" },
            swatches: ["#e3d6c1", "#efe4d2", "#f9f1e4", "#9a3412"]
        },
        "slate": {
            id: "slate",
            tier: "essential",
            name: "🌊 Ardoise Douce (Nuit)",
            desc: "Gris bleuté velouté conçu pour écrire longtemps la nuit sans éblouissement.",
            isLight: false,
            vars: { bgDark: "#161b26", bgPanel: "#1e2636", bgCard: "#273145", accent: "#38bdf8", accentHover: "#7dd3fc", border: "#374663", textMain: "#e2e8f0", textMuted: "#94a3b8" },
            swatches: ["#161b26", "#1e2636", "#273145", "#38bdf8"]
        },
        "obsidian": {
            id: "obsidian",
            tier: "essential",
            name: "🌑 Cinéma Obsidienne & Or",
            desc: "Contraste cinéma classique sombre avec accents dorés, idéal pour le mode Prod.",
            isLight: false,
            vars: { bgDark: "#121417", bgPanel: "#1e2228", bgCard: "#282d35", accent: "#d4af37", accentHover: "#e5c158", border: "#363c46", textMain: "#e4e6eb", textMuted: "#9aa0a6" },
            swatches: ["#121417", "#1e2228", "#282d35", "#d4af37"]
        },
        "highcontrast": {
            id: "highcontrast",
            tier: "essential",
            name: "👁️ Haut Contraste (AAA)",
            desc: "Noir pur et bordures nettes pour une lisibilité maximale (contraste > 18:1).",
            isLight: false,
            isHighContrast: true,
            vars: { bgDark: "#050608", bgPanel: "#101216", bgCard: "#1a1e26", accent: "#facc15", accentHover: "#fde047", border: "#525b6e", textMain: "#ffffff", textMuted: "#cbd5e1" },
            swatches: ["#050608", "#101216", "#facc15", "#ffffff"]
        },
        "amber": {
            id: "amber",
            tier: "creative",
            name: "🥃 Cuir & Ambre Chaud",
            desc: "Tons brun espresso et ambre chaleureux façon cabinet d'auteur.",
            isLight: false,
            vars: { bgDark: "#17120e", bgPanel: "#231b15", bgCard: "#2f241c", accent: "#f59e0b", accentHover: "#fbbf24", border: "#47372b", textMain: "#f3ece4", textMuted: "#b3a496" },
            swatches: ["#17120e", "#231b15", "#2f241c", "#f59e0b"]
        },
        "forest": {
            id: "forest",
            tier: "creative",
            name: "🌲 Forêt & Émeraude",
            desc: "Verts profonds apaisants, idéal pour l'aventure et la fantasy.",
            isLight: false,
            vars: { bgDark: "#0f1714", bgPanel: "#16241f", bgCard: "#1f332c", accent: "#34d399", accentHover: "#6ee7b7", border: "#2d4a3f", textMain: "#e6f2ed", textMuted: "#93b0a4" },
            swatches: ["#0f1714", "#16241f", "#1f332c", "#34d399"]
        },
        "velvet": {
            id: "velvet",
            tier: "creative",
            name: "🎭 Velours & Bordeaux",
            desc: "Teintes prune et lie-de-vin feutrées pour l'écriture dramatique.",
            isLight: false,
            vars: { bgDark: "#171016", bgPanel: "#241822", bgCard: "#332130", accent: "#f472b6", accentHover: "#f9a8d4", border: "#4d3248", textMain: "#f5ebf3", textMuted: "#b59eb0" },
            swatches: ["#171016", "#241822", "#332130", "#f472b6"]
        },
        "neon": {
            id: "neon",
            tier: "creative",
            name: "🌌 Néon Nuit & Cyber",
            desc: "Noir profond d'encre avec accents cyan électrique et violet.",
            isLight: false,
            vars: { bgDark: "#0b0e17", bgPanel: "#131829", bgCard: "#1b2238", accent: "#22d3ee", accentHover: "#67e8f9", border: "#2c3657", textMain: "#f1f5f9", textMuted: "#94a3b8" },
            swatches: ["#0b0e17", "#131829", "#22d3ee", "#a855f7"]
        },
        "genre": {
            id: "genre",
            tier: "creative",
            name: "🎬 Auto selon le Genre",
            desc: "Adapte automatiquement les couleurs au genre du scénario choisi.",
            isLight: false,
            swatches: ["#121417", "#1e2228", "#d4af37", "#3b82f6"]
        }
    };

    const UI_LAYOUT_THEMES = {
        "standard": {
            id: "standard",
            name: "⚖️ Atelier Équilibré",
            desc: "Plan à gauche, zone d'écriture au centre, inspecteur à droite.",
            wire: `<i style="width:22%"></i><i style="width:52%; opacity:0.35"></i><i style="width:26%"></i>`
        },
        "focus": {
            id: "focus",
            name: "🧘 Écriture Focus",
            desc: "Tous les panneaux latéraux repliés, large feuille centrale sans distraction.",
            wire: `<i style="width:6%; opacity:0.3"></i><i style="width:88%"></i><i style="width:6%; opacity:0.3"></i>`
        },
        "leftonly": {
            id: "leftonly",
            name: "◧ Plan à Gauche seul",
            desc: "Garde le plan ouvert à gauche et replie l'inspecteur droit.",
            wire: `<i style="width:25%"></i><i style="width:69%; opacity:0.35"></i><i style="width:6%; opacity:0.25"></i>`
        },
        "rightonly": {
            id: "rightonly",
            name: "◨ Inspecteur à Droite seul",
            desc: "Replie le plan gauche en languette et garde l'inspecteur ouvert.",
            wire: `<i style="width:6%; opacity:0.25"></i><i style="width:66%; opacity:0.35"></i><i style="width:28%"></i>`
        },
        "inverse": {
            id: "inverse",
            name: "⇄ Miroir (Plan à droite)",
            desc: "Inverse l'écran : arborescence des étapes et languette sur la droite.",
            wire: `<i style="width:26%"></i><i style="width:52%; opacity:0.35"></i><i style="width:22%"></i>`
        },
        "compact": {
            id: "compact",
            name: "📐 Dense / Multi-cartes",
            desc: "Volets affinés et espacements resserrés pour afficher plus de contenu.",
            wire: `<i style="width:18%"></i><i style="width:64%; opacity:0.45"></i><i style="width:18%"></i>`
        },
        "airy": {
            id: "airy",
            name: "🍃 Aéré / Lecture",
            desc: "Marges généreuses et cartes espacées pour une relecture reposante.",
            wire: `<i style="width:16%; opacity:0.4"></i><i style="width:68%"></i><i style="width:16%; opacity:0.4"></i>`
        }
    };

    const UI_FONT_THEMES = {
        "literary": {
            id: "literary",
            name: "📖 Littéraire / Roman (Serif)",
            desc: "Police Georgia à empattements, confortable pour la narration longue.",
            family: "'Georgia', 'Iowan Old Style', 'Palatino Linotype', serif"
        },
        "screenplay": {
            id: "screenplay",
            name: "🎬 Cinéma / Script (Mono)",
            desc: "Police Courier à chasse fixe façon scénario Hollywood (1 page ≈ 1 min).",
            family: "'Courier Prime', 'Courier New', Courier, monospace"
        },
        "modern": {
            id: "modern",
            name: "💻 Atelier Moderne (Sans-Serif)",
            desc: "Caractères contemporains nets et fluides sur tous les écrans.",
            family: "'Segoe UI', system-ui, -apple-system, sans-serif"
        },
        "dyslexia": {
            id: "dyslexia",
            name: "♿ Confort & Lisibilité Max",
            desc: "Lettres bien distinctes (Verdana/Humaniste) avec espacement aéré anti-fatigue.",
            family: "'Atkinson Hyperlegible', 'Verdana', 'Geneva', sans-serif",
            isDyslexiaComfort: true
        }
    };

    const UI_PAGE_WIDTHS = {
        "narrow": "660px",
        "standard": "780px",
        "wide": "980px"
    };

    const UI_WORK_PROFILES = [
        {
            id: "prof_auto_mac",
            icon: "🌗",
            name: "Auto macOS (Jour / Nuit)",
            desc: "Suit votre Mac + Plan seul + Moderne",
            visual: "auto",
            layout: "leftonly",
            font: "modern",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("script"); }
        },
        {
            id: "prof_editorial_day",
            icon: "☀️",
            name: "Atelier Clair (Éditorial)",
            desc: "Blanc cassé net + Focus + Sans-Serif",
            visual: "editorial",
            layout: "focus",
            font: "modern",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("script"); }
        },
        {
            id: "prof_draft",
            icon: "✍️",
            name: "Brouillon Nuit Douce",
            desc: "Ardoise Douce + Focus + Serif",
            visual: "slate",
            layout: "focus",
            font: "literary",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("freewrite"); }
        },
        {
            id: "prof_day",
            icon: "📜",
            name: "Manuscrit Papier & Encre",
            desc: "Papier Crème + Focus + Serif",
            visual: "paper",
            layout: "focus",
            font: "literary",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("freewrite"); }
        },
        {
            id: "prof_script",
            icon: "🎞️",
            name: "Dialogues & Script",
            desc: "Obsidienne + Plan seul + Mono",
            visual: "obsidian",
            layout: "leftonly",
            font: "screenplay",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("script"); }
        },
        {
            id: "prof_read_sepia",
            icon: "📖",
            name: "Relecture Sépia",
            desc: "Sépia Manuscrit + Aéré + Lecture continue",
            visual: "sepia",
            layout: "airy",
            font: "literary",
            action: () => { if (typeof switchView === "function") switchView("write"); if (typeof setWsSubView === "function") setWsSubView("read"); }
        }
    ];

    let activeThemeModalTab = "profiles";

    function resolveEffectiveVisualTheme(themeId, prefsOpt) {
        const prefs = prefsOpt || getUiThemePrefs();
        const dayKey = (prefs.lastLight && UI_VISUAL_THEMES[prefs.lastLight] && UI_VISUAL_THEMES[prefs.lastLight].isLight) ? prefs.lastLight : "editorial";
        const nightKey = (prefs.lastDark && UI_VISUAL_THEMES[prefs.lastDark] && !UI_VISUAL_THEMES[prefs.lastDark].isLight && !UI_VISUAL_THEMES[prefs.lastDark].isAuto) ? prefs.lastDark : "slate";
        if (themeId === "auto") {
            const prefersDark = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
            return UI_VISUAL_THEMES[prefersDark ? nightKey : dayKey];
        }
        if (themeId === "auto_time") {
            const h = new Date().getHours();
            const isDay = (h >= 7 && h < 19);
            return UI_VISUAL_THEMES[isDay ? dayKey : nightKey];
        }
        return UI_VISUAL_THEMES[themeId] || UI_VISUAL_THEMES.slate;
    }

    function getUiThemePrefs() {
        try {
            const raw = JSON.parse(localStorage.getItem("hjUiThemePrefsV97") || localStorage.getItem("hjUiThemePrefsV96") || "{}");
            return {
                visual: UI_VISUAL_THEMES[raw.visual] ? raw.visual : ((appState && appState.uiVisualTheme && UI_VISUAL_THEMES[appState.uiVisualTheme]) ? appState.uiVisualTheme : "slate"),
                layout: UI_LAYOUT_THEMES[raw.layout] ? raw.layout : ((appState && appState.uiLayoutTheme) || "standard"),
                font: UI_FONT_THEMES[raw.font] ? raw.font : "literary",
                fontSize: raw.fontSize || "1.06rem",
                lineHeight: raw.lineHeight || "1.75",
                editorWidth: UI_PAGE_WIDTHS[raw.editorWidth] ? raw.editorWidth : "standard",
                lastLight: (raw.lastLight && UI_VISUAL_THEMES[raw.lastLight] && UI_VISUAL_THEMES[raw.lastLight].isLight) ? raw.lastLight : "editorial",
                lastDark: (raw.lastDark && UI_VISUAL_THEMES[raw.lastDark] && !UI_VISUAL_THEMES[raw.lastDark].isLight && !UI_VISUAL_THEMES[raw.lastDark].isAuto) ? raw.lastDark : "slate",
                autoCollapseFreewrite: raw.autoCollapseFreewrite !== false,
                comfortSilent: !!raw.comfortSilent,
                ambientAudio: raw.ambientAudio || "none"
            };
        } catch (e) {
            return {
                visual: "slate", layout: "standard", font: "literary",
                fontSize: "1.06rem", lineHeight: "1.75", editorWidth: "standard",
                lastLight: "editorial", lastDark: "slate",
                autoCollapseFreewrite: true, comfortSilent: false, ambientAudio: "none"
            };
        }
    }

    function saveUiThemePrefs(prefs) {
        try { localStorage.setItem("hjUiThemePrefsV97", JSON.stringify(prefs)); } catch (e) {}
        if (typeof appState === "object" && appState) {
            appState.uiVisualTheme = prefs.visual;
            appState.uiLayoutTheme = prefs.layout;
            if (typeof saveData === "function") saveData();
        }
    }

    function updateQuickDayNightButton(isLight, visualKey) {
        const btn = document.getElementById("btnQuickDayNight");
        if (!btn) return;
        const autoSuffix = visualKey === "auto_time" ? " — Auto horaire 7h–19h actif" : (visualKey === "auto" ? " — Auto système actif" : "");
        btn.textContent = isLight ? "🌙" : "☀️";
        btn.title = (isLight ? "Passer en thème Nuit douce (1 clic)" : "Passer en thème Jour clair (1 clic)") + autoSuffix;
        btn.setAttribute("aria-label", btn.title);
    }

    function applyUiVisualTheme(themeId, persist = true, notify = false) {
        const key = UI_VISUAL_THEMES[themeId] ? themeId : "slate";
        const prefs = getUiThemePrefs();
        prefs.visual = key;
        const selectedObj = UI_VISUAL_THEMES[key];
        const effectiveObj = resolveEffectiveVisualTheme(key, prefs);

        if (!selectedObj.isAuto) {
            if (selectedObj.isLight) prefs.lastLight = key;
            else prefs.lastDark = key;
        }
        if (persist) saveUiThemePrefs(prefs);

        const root = document.documentElement;
        document.body.classList.toggle("theme-light-mode", !!effectiveObj.isLight);
        document.body.classList.toggle("theme-high-contrast", !!effectiveObj.isHighContrast);
        document.body.dataset.uiTheme = effectiveObj.id;
        updateQuickDayNightButton(!!effectiveObj.isLight, key);

        if (effectiveObj.id === "genre") {
            root.style.setProperty("--border", "#363c46");
            root.style.setProperty("--text-main", "#e4e6eb");
            root.style.setProperty("--text-muted", "#9aa0a6");
            if (typeof applyGenreTheme === "function") {
                applyGenreTheme((appState && appState.genre) || "sf");
            }
        } else if (effectiveObj.vars) {
            root.style.setProperty("--bg-dark", effectiveObj.vars.bgDark);
            root.style.setProperty("--bg-panel", effectiveObj.vars.bgPanel);
            root.style.setProperty("--bg-card", effectiveObj.vars.bgCard);
            root.style.setProperty("--accent", effectiveObj.vars.accent);
            root.style.setProperty("--accent-hover", effectiveObj.vars.accentHover);
            root.style.setProperty("--border", effectiveObj.vars.border);
            root.style.setProperty("--text-main", effectiveObj.vars.textMain);
            root.style.setProperty("--text-muted", effectiveObj.vars.textMuted);
            if (effectiveObj.vars.paperBg) {
                root.style.setProperty("--paper-light-bg", effectiveObj.vars.paperBg);
            }
        }

        // Synchronise automatiquement le ton du Mode Lecture continue et du Mode Focus lors d'un choix explicite
        if (persist) {
            const matchedTone = effectiveObj.id === "sepia" ? "sepia" : (effectiveObj.isLight ? "paper" : "night");
            if (typeof window.setWsReadTone === "function") window.setWsReadTone(matchedTone);
            if (typeof window.setFocusPaperTone === "function") window.setFocusPaperTone(matchedTone);
        }

        renderThemeStudioModal();
        if (notify && typeof showToast === "function") {
            const extra = selectedObj.isAuto ? ` → ${effectiveObj.name}` : "";
            showToast(`🎨 Thème : ${selectedObj.name}${extra}`);
        }
    }

    window.toggleQuickDayNightTheme = function () {
        const prefs = getUiThemePrefs();
        const isLightNow = document.body.classList.contains("theme-light-mode");
        const target = isLightNow ? (prefs.lastDark || "slate") : (prefs.lastLight || "editorial");
        applyUiVisualTheme(target, true, true);
    };

    function applyUiLayoutTheme(layoutId, persist = true, notify = false) {
        const key = UI_LAYOUT_THEMES[layoutId] ? layoutId : "standard";
        const prefs = getUiThemePrefs();
        prefs.layout = key;
        if (persist) saveUiThemePrefs(prefs);

        document.body.classList.remove(
            "layout-standard", "layout-focus", "layout-leftonly",
            "layout-rightonly", "layout-inverse", "layout-compact", "layout-airy"
        );
        document.body.classList.add("layout-" + key);

        if (key === "focus") {
            if (typeof wsBinderOpen !== "undefined") wsBinderOpen = false;
            if (typeof wsInspectorOpen !== "undefined") wsInspectorOpen = false;
        } else if (key === "leftonly") {
            if (typeof wsBinderOpen !== "undefined" && window.innerWidth > 1020) wsBinderOpen = true;
            if (typeof wsInspectorOpen !== "undefined") wsInspectorOpen = false;
        } else if (key === "rightonly") {
            if (typeof wsBinderOpen !== "undefined") wsBinderOpen = false;
            if (typeof wsInspectorOpen !== "undefined" && window.innerWidth > 1020) wsInspectorOpen = true;
        } else {
            if (typeof wsBinderOpen !== "undefined" && window.innerWidth > 1020) wsBinderOpen = true;
        }
        if (typeof applyWsPaneVisibility === "function") applyWsPaneVisibility();

        renderThemeStudioModal();
        if (notify && typeof showToast === "function") {
            showToast(`📐 Agencement : ${UI_LAYOUT_THEMES[key].name}`);
        }
    }

    function applyUiTypographyAndComfort(persist = false) {
        const prefs = getUiThemePrefs();
        const fontObj = UI_FONT_THEMES[prefs.font] || UI_FONT_THEMES.literary;
        const root = document.documentElement;
        root.style.setProperty("--editor-font-family", fontObj.family);
        root.style.setProperty("--editor-font-size", prefs.fontSize || "1.06rem");
        root.style.setProperty("--editor-line-height", prefs.lineHeight || "1.75");
        root.style.setProperty("--editor-max-width", UI_PAGE_WIDTHS[prefs.editorWidth] || "780px");
        document.body.classList.toggle("comfort-silent", !!prefs.comfortSilent);
        document.body.classList.toggle("font-comfort-dyslexia", !!fontObj.isDyslexiaComfort);
        if (persist) saveUiThemePrefs(prefs);
        renderThemeStudioModal();
    }

    function setUiFontTheme(fontKey) {
        if (!UI_FONT_THEMES[fontKey]) return;
        const prefs = getUiThemePrefs();
        prefs.font = fontKey;
        saveUiThemePrefs(prefs);
        applyUiTypographyAndComfort(false);
        if (typeof showToast === "function") showToast(`✒️ Police : ${UI_FONT_THEMES[fontKey].name}`);
    }

    function setEditorFontSize(sizeVal) {
        const prefs = getUiThemePrefs();
        prefs.fontSize = sizeVal;
        saveUiThemePrefs(prefs);
        applyUiTypographyAndComfort(false);
    }

    function setEditorLineHeight(lhVal) {
        const prefs = getUiThemePrefs();
        prefs.lineHeight = lhVal;
        saveUiThemePrefs(prefs);
        applyUiTypographyAndComfort(false);
    }

    function setEditorPageWidth(widthKey) {
        if (!UI_PAGE_WIDTHS[widthKey]) return;
        const prefs = getUiThemePrefs();
        prefs.editorWidth = widthKey;
        saveUiThemePrefs(prefs);
        applyUiTypographyAndComfort(false);
        if (typeof showToast === "function") showToast(`↔️ Largeur de feuille : ${widthKey === "narrow" ? "Étroit (65c)" : widthKey === "wide" ? "Large" : "Confort (75c)"}`);
    }
    window.setEditorPageWidth = setEditorPageWidth;

    function toggleAutoCollapseFreewrite(enabled) {
        const prefs = getUiThemePrefs();
        prefs.autoCollapseFreewrite = !!enabled;
        saveUiThemePrefs(prefs);
    }

    function toggleComfortSilent(enabled) {
        const prefs = getUiThemePrefs();
        prefs.comfortSilent = !!enabled;
        saveUiThemePrefs(prefs);
        applyUiTypographyAndComfort(false);
    }

    function playThemeAmbientAudio(presetKey) {
        const prefs = getUiThemePrefs();
        prefs.ambientAudio = presetKey;
        saveUiThemePrefs(prefs);
        if (presetKey === "none") {
            if (typeof stopMbAudioPlayback === "function") stopMbAudioPlayback();
            return;
        }
        if (typeof startSynthAmbient === "function") {
            startSynthAmbient(presetKey, 0.35);
            if (typeof showToast === "function") showToast("🎧 Ambiance sonore d'atelier lancée");
        }
    }

    function applyWorkProfile(profileId) {
        const prof = UI_WORK_PROFILES.find(p => p.id === profileId);
        if (!prof) return;
        applyUiVisualTheme(prof.visual, true, false);
        applyUiLayoutTheme(prof.layout, true, false);
        if (prof.font) {
            const prefs = getUiThemePrefs();
            prefs.font = prof.font;
            prefs.comfortSilent = !!prof.silent;
            saveUiThemePrefs(prefs);
            applyUiTypographyAndComfort(false);
        }
        if (typeof prof.action === "function") prof.action();
        closeThemeStudioModal();
        if (typeof showToast === "function") {
            showToast(`${prof.icon} Profil « ${prof.name} » activé !`);
        }
    }

    function randomizeUiTheme() {
        const visKeys = Object.keys(UI_VISUAL_THEMES).filter(k => k !== "genre" && k !== "auto");
        const layKeys = Object.keys(UI_LAYOUT_THEMES);
        const rVis = visKeys[Math.floor(Math.random() * visKeys.length)];
        const rLay = layKeys[Math.floor(Math.random() * layKeys.length)];
        applyUiVisualTheme(rVis, true, false);
        applyUiLayoutTheme(rLay, true, false);
        if (typeof showToast === "function") {
            showToast(`🎲 ${UI_VISUAL_THEMES[rVis].name} + ${UI_LAYOUT_THEMES[rLay].name}`);
        }
    }

    function resetUiThemeAndLayout() {
        const defaults = {
            visual: "slate", layout: "standard", font: "literary",
            fontSize: "1.06rem", lineHeight: "1.75", editorWidth: "standard",
            lastLight: "editorial", lastDark: "slate",
            autoCollapseFreewrite: true, comfortSilent: false, ambientAudio: "none"
        };
        saveUiThemePrefs(defaults);
        applyUiVisualTheme("slate", false, false);
        applyUiLayoutTheme("standard", false, false);
        applyUiTypographyAndComfort(false);
        if (typeof stopMbAudioPlayback === "function") stopMbAudioPlayback();
        if (typeof showToast === "function") {
            showToast("↺ Apparence, placement et typo réinitialisés !");
        }
    }

    function setThemeModalTab(tabKey) {
        activeThemeModalTab = tabKey;
        ["profiles", "visual", "layout", "typo"].forEach(k => {
            const btn = document.getElementById("thTabBtn_" + k);
            const pane = document.getElementById("thPane_" + k);
            if (btn) btn.classList.toggle("active", k === tabKey);
            if (pane) pane.classList.toggle("hidden", k !== tabKey);
        });
    }

    function renderVisualThemeCardHtml(t, activeVisualId) {
        const isActive = activeVisualId === t.id;
        const bars = t.swatches.map(c => `<span style="background:${c};"></span>`).join("");
        return `
        <button type="button" class="theme-swatch-card ${isActive ? "active" : ""}" onclick="applyUiVisualTheme('${t.id}', true, true)">
            <div class="theme-mini-preview">${bars}</div>
            <strong style="font-size:0.84rem; color:${isActive ? "var(--accent)" : "var(--text-main)"};">${t.name}</strong>
            <span style="font-size:0.74rem; color:var(--text-muted); line-height:1.35;">${t.desc}</span>
        </button>`;
    }

    function renderThemeStudioModal() {
        const prefs = getUiThemePrefs();
        const profGrid = document.getElementById("themeProfilesGrid");
        const visGrid = document.getElementById("themeVisualGrid");
        const layGrid = document.getElementById("themeLayoutGrid");
        const fontGrid = document.getElementById("themeFontGrid");
        if (!profGrid || !visGrid || !layGrid) return;

        const visBadge = document.getElementById("activeVisualThemeBadge");
        const layBadge = document.getElementById("activeLayoutThemeBadge");
        const sumLine = document.getElementById("themeSummaryLine");
        if (visBadge && UI_VISUAL_THEMES[prefs.visual]) visBadge.textContent = "Actif : " + UI_VISUAL_THEMES[prefs.visual].name;
        if (layBadge && UI_LAYOUT_THEMES[prefs.layout]) layBadge.textContent = "Actif : " + UI_LAYOUT_THEMES[prefs.layout].name;
        if (sumLine && UI_VISUAL_THEMES[prefs.visual] && UI_LAYOUT_THEMES[prefs.layout]) {
            sumLine.innerHTML = `Configuration active : <strong style="color:var(--accent);">${UI_VISUAL_THEMES[prefs.visual].name}</strong> • <strong style="color:var(--accent);">${UI_LAYOUT_THEMES[prefs.layout].name}</strong> • <strong style="color:var(--text-main);">${(UI_FONT_THEMES[prefs.font] || UI_FONT_THEMES.literary).name}</strong>`;
        }

        profGrid.innerHTML = UI_WORK_PROFILES.map(p => {
            const isActive = prefs.visual === p.visual && prefs.layout === p.layout;
            return `
            <button type="button" class="theme-profile-card ${isActive ? "active" : ""}" onclick="applyWorkProfile('${p.id}')">
                <strong style="font-size:0.86rem; color:var(--accent);">${p.icon} ${p.name}</strong>
                <span style="font-size:0.74rem; color:var(--text-muted);">${p.desc}</span>
            </button>`;
        }).join("");

        const allThemes = Object.values(UI_VISUAL_THEMES);
        const essentials = allThemes.filter(t => t.tier !== "creative");
        const creatives = allThemes.filter(t => t.tier === "creative");
        const creativeIsActive = creatives.some(t => t.id === prefs.visual);

        visGrid.innerHTML = essentials.map(t => renderVisualThemeCardHtml(t, prefs.visual)).join("") + `
            <details class="theme-creative-details" style="grid-column: 1 / -1;" ${creativeIsActive ? "open" : ""}>
                <summary>✨ Ambiances créatives &amp; décoratives (${creatives.length})</summary>
                <div class="theme-visual-grid" style="margin-top:10px;">
                    ${creatives.map(t => renderVisualThemeCardHtml(t, prefs.visual)).join("")}
                </div>
            </details>
        `;

        layGrid.innerHTML = Object.values(UI_LAYOUT_THEMES).map(l => {
            const isActive = prefs.layout === l.id;
            return `
            <button type="button" class="theme-layout-card ${isActive ? "active" : ""}" onclick="applyUiLayoutTheme('${l.id}', true, true)">
                <div class="theme-layout-wire">${l.wire}</div>
                <div>
                    <strong style="display:block; font-size:0.84rem; color:${isActive ? "var(--accent)" : "var(--text-main)"}; margin-bottom:2px;">${l.name}</strong>
                    <span style="display:block; font-size:0.74rem; color:var(--text-muted); line-height:1.35;">${l.desc}</span>
                </div>
            </button>`;
        }).join("");

        if (fontGrid) {
            fontGrid.innerHTML = Object.values(UI_FONT_THEMES).map(f => {
                const isActive = prefs.font === f.id;
                return `
                <button type="button" class="theme-layout-card ${isActive ? "active" : ""}" onclick="setUiFontTheme('${f.id}')">
                    <div style="font-family:${f.family}; font-size:1.35rem; font-weight:700; color:var(--accent); width:46px; text-align:center; flex-shrink:0;">Aa</div>
                    <div>
                        <strong style="display:block; font-size:0.84rem; color:${isActive ? "var(--accent)" : "var(--text-main)"}; margin-bottom:2px;">${f.name}</strong>
                        <span style="display:block; font-size:0.74rem; color:var(--text-muted); line-height:1.35;">${f.desc}</span>
                    </div>
                </button>`;
            }).join("");
        }

        const chkAuto = document.getElementById("chkAutoCollapseFreewrite");
        if (chkAuto) chkAuto.checked = prefs.autoCollapseFreewrite !== false;
        const chkSilent = document.getElementById("chkComfortSilent");
        if (chkSilent) chkSilent.checked = !!prefs.comfortSilent;
        const selSize = document.getElementById("selEditorFontSize");
        if (selSize) selSize.value = prefs.fontSize || "1.06rem";
        const selLh = document.getElementById("selEditorLineHeight");
        if (selLh) selLh.value = prefs.lineHeight || "1.75";
        const selWidth = document.getElementById("selEditorPageWidth");
        if (selWidth) selWidth.value = prefs.editorWidth || "standard";
        const selAud = document.getElementById("selThemeAmbientAudio");
        if (selAud) selAud.value = prefs.ambientAudio || "none";
    }

    function openThemeStudioModal(tabKey = null) {
        if (tabKey) activeThemeModalTab = tabKey;
        setThemeModalTab(activeThemeModalTab);
        renderThemeStudioModal();
        const modal = document.getElementById("themeStudioModal");
        if (modal) modal.classList.remove("hidden");
    }

    function closeThemeStudioModal() {
        const modal = document.getElementById("themeStudioModal");
        if (modal) modal.classList.add("hidden");
    }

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


