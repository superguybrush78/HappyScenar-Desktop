// HappyScenar — bible/story-doctor.js : Story Doctor V2 (score /100, 3 gravités) & auto-tests intégrés (ex-08a §5)
    // =========================================================================
    // V71 : STORY DOCTOR V2 (SCORE /100 & 3 GRAVITÉS) + AUTO-TESTS INTÉGRÉS
    // =========================================================================
    const _v70_renderAnalytics = renderAnalytics;
    renderAnalytics = function() {
        _v70_renderAnalytics();
        const alertsBox = document.getElementById('diagnosticAlerts');
        if (!alertsBox) return;

        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let totalScenes = 0, totalDurationSec = 0;
        let actCounts = { 1: 0, 2: 0, 3: 0 };
        let emptyContentScenes = 0, unlinkedLocScenes = 0;

        HERO_STEPS.forEach(step => {
            const list = appState.scenes[step.id] || [];
            totalScenes += list.length;
            actCounts[step.act] += list.length;
            list.forEach(sc => {
                totalDurationSec += Number(sc.durationSec) || 15;
                if (!(sc.synopsis || '').trim() && !(sc.dialogue || '').trim()) emptyContentScenes++;
                if (!sc.locationId) unlinkedLocScenes++;
            });
        });
        const inboxCount = (appState.scenes[0] || []).length;

        const items = [];
        let score = 100;
        const addItem = (sev, text, penalty = 0) => {
            items.push({ sev, text });
            score = Math.max(0, score - penalty);
        };

        // Critiques
        if (totalScenes === 0) {
            addItem('crit', "Aucune scène classée dans les 12 étapes du Voyage du Héros.", 40);
        } else {
            if (actCounts[2] === 0) addItem('crit', "L'Acte II (L'Initiation) ne contient aucune scène.", 18);
            if ((appState.scenes[8] || []).length === 0) addItem('crit', "L'Étape 8 (L'Épreuve Suprême / Point Médian) est vide : c'est le pivot central du récit.", 15);
        }
        const hasHero = (appState.characters || []).some(c => c.archetype === "Héros");
        if (!hasHero) addItem('crit', "Aucun personnage « Héros » n'est défini dans la Bible.", 15);

        // Avertissements
        const hasShadow = (appState.characters || []).some(c => c.archetype === "Ombre");
        const hasMentor = (appState.characters || []).some(c => c.archetype === "Mentor");
        if (!hasShadow) addItem('warn', "Archétype manquant : aucune « Ombre » (antagoniste ou blocage majeur).", 8);
        if (!hasMentor) addItem('warn', "Archétype manquant : aucun « Mentor » (guide ou déclencheur).", 6);

        const mentorIds = (appState.characters || []).filter(c => c.archetype === "Mentor").map(c => c.id);
        const mentorInStep8 = (appState.scenes[8] || []).some(s => (s.characterIds || []).some(id => mentorIds.includes(id)));
        if (mentorInStep8) {
            addItem('warn', "Étape 8 : un « Mentor » intervient dans l'Épreuve Suprême. Vérifiez qu'il ne résout pas la crise à la place du Héros.", 6);
        }
        if (inboxCount > 0) {
            addItem('warn', `${inboxCount} scène(s) restent dans « 📥 Non classé (Brouillon) » : pensez à les glisser vers vos 12 étapes.`, 5);
        }
        if (emptyContentScenes > 0) {
            addItem('warn', `${emptyContentScenes} scène(s) n'ont encore ni action/synopsis ni dialogue.`, 5);
        }

        // Personnages et Lieux inutilisés
        const usedCharIds = new Set();
        const usedLocIds = new Set();
        HERO_STEPS.forEach(st => (appState.scenes[st.id] || []).forEach(sc => {
            (sc.characterIds || []).forEach(id => usedCharIds.add(id));
            if (sc.locationId) usedLocIds.add(sc.locationId);
        }));
        const unusedChars = (appState.characters || []).filter(c => !usedCharIds.has(c.id));
        if (unusedChars.length > 0) {
            addItem('warn', `Personnage(s) non utilisé(s) dans les scènes : ${unusedChars.map(c => escapeHtml(c.name)).join(', ')}.`, Math.min(10, unusedChars.length * 3));
        }
        const unusedLocs = (appState.locations || []).filter(l => !usedLocIds.has(l.id));
        if (unusedLocs.length > 0) {
            addItem('info', `Lieu(x) catalogué(s) mais non lié(s) à une scène : ${unusedLocs.map(l => escapeHtml(l.name)).join(', ')}.`, 2);
        }

        // Suggestions
        if (!(appState.logline || '').trim()) addItem('info', "Logline non renseignée (onglet Moodboard).", 4);
        if (!(appState.theme || '').trim()) addItem('info', "Thème & Direction Artistique non renseignés.", 3);
        if (totalScenes > 0 && unlinkedLocScenes > 0 && (appState.locations || []).length > 0) {
            addItem('info', `${unlinkedLocScenes} scène(s) utilisent un lieu libre au lieu d'un lieu de votre Bible.`, 2);
        }
        if (totalScenes > 0) {
            const p1 = Math.round((actCounts[1] / totalScenes) * 100);
            const p2 = Math.round((actCounts[2] / totalScenes) * 100);
            const p3 = Math.round((actCounts[3] / totalScenes) * 100);
            const mins = Math.floor(totalDurationSec / 60), secs = totalDurationSec % 60;
            items.push({ sev: 'ok', text: `${genreProfile.icon} ${genreProfile.label} • Équilibre : Acte I ${p1}% (~25%), Acte II ${p2}% (~50%), Acte III ${p3}% (~25%) • Durée estimée : ${mins}m${String(secs).padStart(2, '0')}s.` });
        }

        const nCrit = items.filter(i => i.sev === 'crit').length;
        const nWarn = items.filter(i => i.sev === 'warn').length;
        const nInfo = items.filter(i => i.sev === 'info').length;
        const scoreColor = score >= 80 ? '#34d399' : (score >= 55 ? '#fbbf24' : '#f87171');

        const headerHtml = `
            <div class="sd-score-card">
                <div>
                    <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.8px; color:var(--text-muted); font-weight:700;">Score de Cohérence Story Doctor</div>
                    <div class="sd-score-ring" style="color:${scoreColor};">${score}<small>/100</small></div>
                    <div class="sd-severity-badges">
                        <span class="sd-sev-pill sd-sev-crit">🔴 ${nCrit} Critique${nCrit > 1 ? 's' : ''}</span>
                        <span class="sd-sev-pill sd-sev-warn">🟠 ${nWarn} Avertissement${nWarn > 1 ? 's' : ''}</span>
                        <span class="sd-sev-pill sd-sev-info">🔵 ${nInfo} Suggestion${nInfo > 1 ? 's' : ''}</span>
                    </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button type="button" class="btn btn-secondary" onclick="runManualStateRepair()" title="Vérifier les doublons d'IDs et nettoyer les références orphelines">🔧 Vérifier &amp; Réparer l'intégrité</button>
                    <button type="button" class="btn btn-secondary" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="openSelfTestsModal()">🧪 Auto-Tests</button>
                </div>
            </div>
        `;

        const clsMap = { crit: 'alert-crit', warn: 'alert-warn', info: 'alert-info', ok: 'alert-ok' };
        const icoMap = { crit: '🔴', warn: '🟠', info: '🔵', ok: '✅' };
        alertsBox.innerHTML = headerHtml + items.map(a =>
            `<div class="alert-item ${clsMap[a.sev] || 'alert-ok'}">${icoMap[a.sev] || ''} ${a.text}</div>`
        ).join('');
    };

    function runManualStateRepair() {
        const rep = validateAndRepairState(appState);
        saveData();
        renderCharactersSidebar();
        renderLocationsSidebar();
        renderWsBinder();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();
        if (rep.fixedCount === 0) {
            showToast("✅ Intégrité vérifiée : aucune anomalie détectée !");
        } else {
            showToast(`🔧 ${rep.fixedCount} anomalie(s) réparée(s) automatiquement !`, 3500);
        }
    }

    function openSelfTestsModal() {
        document.getElementById('selfTestsModal').classList.remove('hidden');
        runSelfTestsSuite();
    }

    function closeSelfTestsModal() {
        document.getElementById('selfTestsModal').classList.add('hidden');
    }

    function runSelfTestsSuite() {
        const results = [];
        const test = (name, fn) => {
            try {
                const detail = fn();
                results.push({ name, ok: true, detail: detail || 'OK' });
            } catch (err) {
                results.push({ name, ok: false, detail: err.message || String(err) });
            }
        };

        // Test 1: ID uniqueness (500 IDs in tight loop)
        test("Unicité des identifiants (createUID × 500)", () => {
            const set = new Set();
            for (let i = 0; i < 500; i++) set.add(createUID());
            if (set.size !== 500) throw new Error(`Collision détectée (${set.size}/500)`);
            return "500/500 IDs uniques sans collision";
        });

        // Test 2: UUID format
        test("Génération UUID projet (createUUID)", () => {
            const u1 = createUUID(), u2 = createUUID();
            if (!u1 || u1 === u2 || u1.length < 12) throw new Error("UUID invalide");
            return `Valide (${u1.slice(0, 14)}…)`;
        });

        // Test 3: State validation & orphan cleanup on a synthetic corrupted clone
        test("Validation & réparation appState (liens orphelins & doublons)", () => {
            const dummy = {
                title: "", genre: "inexistant",
                characters: [{ id: 1, name: "A" }, { id: 1, name: "B" }],
                locations: [{ id: 10, name: "Gare" }, { id: 10, name: "Port" }],
                scenes: { 1: [{ id: 99, heading: "INT. TEST", characterIds: [1, 999999], locationId: 888888 }] },
                moodboard: [{ id: 5 }, { id: 5 }]
            };
            const rep = validateAndRepairState(dummy);
            if (rep.fixedCount < 5) throw new Error(`Trop peu de réparations (${rep.fixedCount})`);
            if (dummy.scenes[1][0].characterIds.includes(999999)) throw new Error("Perso orphelin non nettoyé");
            if (dummy.scenes[1][0].locationId !== null) throw new Error("Lieu orphelin non nettoyé");
            return `${rep.fixedCount} anomalies réparées sur clone test`;
        });

        // Test 4: French accented word recognition (Feuille Blanche)
        test("Reconnaissance mots accentués (Élodie, Café, Hôtel)", () => {
            const m1 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Élodie");
            const m2 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Café");
            const m3 = fwFindWordMatches("Élodie entre dans le Café de l'Hôtel.", "Hôtel");
            if (m1.length !== 1 || m2.length !== 1 || m3.length !== 1) throw new Error("Échec détection accents");
            return "3/3 correspondances exactes";
        });

        // Test 5: Markdown export integrity
        test("Export Markdown complet (buildMarkdownContent)", () => {
            const md = buildMarkdownContent();
            if (!md || !md.includes("# ")) throw new Error("Markdown vide ou mal formé");
            return `${md.length} caractères générés`;
        });

        // Test 6: Studio Lieu Canvas rendering
        test("Rendu atmosphérique hors-ligne Studio Lieu (Canvas 16:9)", () => {
            const dataUrl = renderLocRealisticCanvas({ name: "Test", s3dPreset: { env: "street", light: "noir" }, weatherKey: "rain" }, 320, 180);
            if (!dataUrl || !dataUrl.startsWith("data:image/jpeg")) throw new Error("Échec rendu Canvas");
            return "Image JPEG 16:9 générée";
        });

        // Test 7: Step 0 (Non classé) scene lookup
        test("Recherche scène étape 0 Non classé (getSceneByIdAnyStep)", () => {
            if (typeof getSceneByIdAnyStep !== "function") throw new Error("getSceneByIdAnyStep absente");
            const prev0 = Array.isArray(appState.scenes[0]) ? appState.scenes[0] : null;
            const probeId = -999991;
            appState.scenes[0] = prev0 ? prev0.concat([{ id: probeId, heading: "INT. TEST INBOX" }]) : [{ id: probeId, heading: "INT. TEST INBOX" }];
            try {
                const found = getSceneByIdAnyStep(probeId);
                if (!found || found.id !== probeId) throw new Error("Scène étape 0 introuvable");
                return "Scène étape 0 résolue correctement";
            } finally {
                if (prev0) appState.scenes[0] = prev0;
                else delete appState.scenes[0];
            }
        });

        // Test 8: Security sanitization (XSS / protocol blocking)
        test("Assainissement HTML & URLs médias (escapeHtml / safe*Src)", () => {
            if (escapeHtml(`<img onerror="x">`).includes("<img")) throw new Error("escapeHtml incomplet");
            if (safeImageSrc("javascript:alert(1)") !== "") throw new Error("safeImageSrc autorise javascript:");
            if (safeAudioSrc("javascript:alert(1)") !== "") throw new Error("safeAudioSrc autorise javascript:");
            if (safeVideoSrc("data:text/html,<script>") !== "") throw new Error("safeVideoSrc autorise data:text/html");
            return "Protocoles dangereux bloqués (4/4)";
        });

        // Test 9: HJStore persistence API surface
        test("API Persistance HJStore (Blob natif + KV)", () => {
            if (!window.HJStore) throw new Error("HJStore absent");
            if (typeof HJStore.saveBlob !== "function" || typeof HJStore.getKV !== "function") {
                throw new Error("Méthodes saveBlob/getKV manquantes");
            }
            return HJStore.ok ? "IndexedDB active (Blob + KV prêts)" : "Repli localStorage actif";
        });

        // Test 10: V147 Author Readability (Lecture continue, Menu Outils, Fil d'Ariane)
        test("Lisibilité Auteur V147 (Lecture continue, Outils, Fil d'Ariane)", () => {
            if (!document.getElementById("wsViewRead") || !document.getElementById("wsToolsDropdown") || !document.getElementById("wsScriptBreadcrumb")) {
                throw new Error("Conteneurs V147 manquants dans le DOM");
            }
            if (typeof window.renderWsReadView !== "function" || typeof window.toggleWsToolsMenu !== "function") {
                throw new Error("Fonctions V147 absentes");
            }
            return "Lecture continue, Outils & Fil d'Ariane prêts";
        });

        // Test 11: V148 Author Themes (Auto macOS, Atelier Clair, Jour/Nuit 1-clic & Largeur)
        test("Thèmes Auteur V148 (Auto macOS, Atelier Clair, Jour/Nuit, Largeur)", () => {
            if (typeof window.toggleQuickDayNightTheme !== "function" || typeof window.setEditorPageWidth !== "function") {
                throw new Error("Fonctions thèmes V148 absentes");
            }
            if (!document.getElementById("btnQuickDayNight") || !document.getElementById("selEditorPageWidth")) {
                throw new Error("Contrôles thèmes V148 absents du DOM");
            }
            return "Auto macOS, Atelier Clair & Jour/Nuit prêts";
        });

        // Test 12: V149 Precision Prompts & 1-Click Copy
        test("Prompts IA Précis V149 (Sans bruit narratif & Copie 1-clic)", () => {
            if (typeof window.buildPrecisionPromptsForScene !== "function" || typeof window.copyActiveScenePrecisionPrompt !== "function") {
                throw new Error("Moteur V149 absent");
            }
            const sample = { id: -1, heading: "INT. CAFÉ PARISIEN - NUIT", synopsis: "Léo observe la lettre posée sur le comptoir.", soundAmbience: "Pluie sur la vitre" };
            const res = window.buildPrecisionPromptsForScene(sample, 1, { lang: "fr", engine: "banana" });
            if (!res.imagePrompt || !res.videoPrompt || !res.negativePrompt || !res.audioPrompt) throw new Error("Un des 4 prompts est vide");
            if (res.imagePrompt.includes("Pluie sur la vitre") || res.imagePrompt.includes("Le Monde Ordinaire")) {
                throw new Error("Bruit audio ou étape présent dans le prompt Image");
            }
            return `4 prompts générés proprement (précision ${res.precisionScore}%)`;
        });

        // Test 13: V150 Bible Prompts (Persos, Lieux, Objets, Faits) & Hub Fin de Chaîne
        test("Prompts Bible & Hub Fin de Chaîne V150 (Persos/Lieux/Objets/Faits)", () => {
            if (typeof window.buildPrecisionPromptsForCharacter !== "function" || typeof window.buildPrecisionPromptsForLocation !== "function" || typeof window.openEndOfChainPromptsHub !== "function") {
                throw new Error("Fonctions Bible Prompts V150 absentes");
            }
            const cp = window.buildPrecisionPromptsForCharacter({ id: -2, name: "Léo", appearance: "35 ans, manteau sombre" }, { lang: "fr", engine: "midjourney" });
            const lp = window.buildPrecisionPromptsForLocation({ id: -3, prefix: "EXT.", name: "Quai de Seine", atmosphere: "Brume matinale" }, { lang: "fr", engine: "banana" });
            const ip = window.buildPrecisionPromptsForItem({ id: -4, name: "Clé en laiton", description: "Usée et gravée" }, { lang: "fr" });
            const fp = window.buildPrecisionPromptsForFact({ id: -5, title: "L'horloge s'est arrêtée en 1999", description: "Ville figée" }, { lang: "fr" });
            if (!cp.imagePrompt.includes("--v 6.1") || !lp.imagePrompt || !ip.imagePrompt || !fp.imagePrompt) {
                throw new Error("Un prompt Bible généré est incomplet");
            }
            if (!document.getElementById("endOfChainPromptsModal")) throw new Error("Modale Hub Fin de Chaîne absente");
            return "Persos, Lieux, Objets, Faits & Hub Fin de Chaîne OK";
        });

        const passed = results.filter(r => r.ok).length;
        const sumEl = document.getElementById('selfTestsSummary');
        if (sumEl) {
            sumEl.style.color = passed === results.length ? '#34d399' : '#f87171';
            sumEl.textContent = passed === results.length
                ? `✅ Tous les tests sont passés (${passed}/${results.length})`
                : `⚠️ ${passed}/${results.length} tests réussis`;
        }
        const listEl = document.getElementById('selfTestsList');
        if (listEl) {
            listEl.innerHTML = results.map(r => `
                <div class="selftest-row">
                    <div>
                        <strong>${escapeHtml(r.name)}</strong>
                        <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(r.detail)}</div>
                    </div>
                    <span class="${r.ok ? 'selftest-pass' : 'selftest-fail'}">${r.ok ? '✅ PASS' : '❌ FAIL'}</span>
                </div>
            `).join('');
        }
    }

