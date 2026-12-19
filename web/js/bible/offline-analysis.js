// HappyScenar — bible/offline-analysis.js : Consolidation runFwOfflineAnalysis & extension auto-tests V141 (ex-08a §7)
    // =========================================================================
    // V141 : RÉPARATION SYNTAXIQUE & CONSOLIDATION RUNFWOFFLINEANALYSIS / COMMIT
    // =========================================================================
    function v141CleanPlace(raw) {
        let s = String(raw || '').trim();
        if (!s) return '';
        s = s.replace(/^(INT\.\/EXT\.|INT\/EXT\.|EXT\/INT\.|EXT\.|INT\.|I\/E\.)\s*/i, '').trim();
        s = s.replace(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE|CREPUSCULE|MIDI|MINUIT)$/i, '').trim();
        if (/^SCÈNE\s+\d+$/i.test(s)) return '';
        if (!s) return '';
        const minors = new Set(['de','du','des','la','le','les','l','au','aux','en','et','ou','à','sur','sous','dans']);
        return s.toLowerCase().split(/(\s+|'+)/).map((part, idx) => {
            if (!part || /^(\s+|'+)$/.test(part)) return part;
            if (idx > 0 && minors.has(part)) return part;
            return part.charAt(0).toUpperCase() + part.slice(1);
        }).join('');
    }

    function v141Moment(raw) {
        const m = String(raw || '').match(/\b(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE|CREPUSCULE)\b/i);
        return m ? m[1].toUpperCase() : 'JOUR';
    }

    runFwOfflineAnalysis = function() {
        try {
            if (typeof setFwAnalyzeTabUI === 'function') setFwAnalyzeTabUI('offline');
            const ta = document.getElementById('freeDraftTextarea');
            if (ta && typeof ta.value === 'string') appState.freeDraft = ta.value;
            const txt = String(appState.freeDraft || '').trim();
            const statusEl = document.getElementById('fwAnalyzeStatus');

            if (!txt) {
                fwAnalyzedData = { characters: [], locations: [], scenes: [] };
                if (statusEl) statusEl.textContent = "Feuille blanche vide.";
                if (typeof renderFwAnalyzeResults === 'function') renderFwAnalyzeResults();
                return;
            }

            const NOISE = new Set([
                'le','la','les','un','une','des','du','de','au','aux','et','ou','mais','donc','or','ni','car',
                'ce','cet','cette','ces','mon','ton','son','ma','ta','sa','mes','tes','ses','notre','votre','leur',
                'je','tu','il','elle','on','nous','vous','ils','elles','qui','que','quoi','dont','où','quand','comme',
                'dans','sur','sous','avec','sans','pour','par','vers','chez','entre','devant','derrière','après','avant',
                'alors','puis','ensuite','enfin','tout','tous','toute','toutes','très','plus','moins','bien','mal',
                'ici','là','oui','non','pas','ne','est','sont','était','être','avoir','fait','dit','va',
                'int','ext','jour','nuit','soir','matin','aube','crépuscule','scène','acte','étape','chapitre','voix','off',
                'suite','fin','début','regarde','regarder','regardez','regardent','observe','observer','observez','observent',
                'lumière','lumières','ombre','ombres','pluie','brouillard','brume','console','coupole','fenêtre','porte',
                'table','chaise','coffre','sacoche','lampe','ordinateur','écran','signal','carte','monde','terre'
            ]);

            const existingChars = new Set((appState.characters || []).map(c => String(c.name || '').trim().toLowerCase()));
            const charMap = new Map();
            const addChar = (raw, reason, conf, note) => {
                const c = String(raw || '').trim().replace(/^@+/, '').replace(/[:\s]+$/, '');
                if (!c || c.length < 2 || c.length > 26 || NOISE.has(c.toLowerCase()) || /^(INT\.|EXT\.)/i.test(c)) return;
                const pretty = c.charAt(0).toUpperCase() + c.slice(1).toLowerCase();
                const key = pretty.toLowerCase();
                const prev = charMap.get(key);
                if (!prev || conf > prev.confidence) {
                    charMap.set(key, {
                        name: pretty,
                        archetype: prev ? prev.archetype : 'Allié',
                        note: note,
                        reason: reason,
                        confidence: conf,
                        exists: existingChars.has(key),
                        checked: prev ? prev.checked : !existingChars.has(key)
                    });
                }
            };

            const lines = txt.split(/\r?\n/);
            for (const line of lines) {
                const t = line.trim();
                if (!t || t === '---' || /^(INT\.|EXT\.)/i.test(t)) continue;
                const mCaps = t.match(/^@?([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ'\-\s]{1,22})(?:\s*\([^)]+\))?$/);
                if (mCaps && !/\b(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE)\b/i.test(mCaps[1])) {
                    addChar(mCaps[1], 'Personnage en majuscules détecté', 92, 'Personnage');
                }
                const mColon = t.match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{1,22})(?:\s*\([^)]+\))?\s*:/);
                if (mColon) {
                    addChar(mColon[1], 'Locuteur de dialogue détecté', 90, 'Dialogue');
                }
            }

            const counts = new Map();
            for (const wm of txt.matchAll(/(?:^|[.!?:;\n]\s*|\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g)) {
                const w = wm[1].trim();
                const low = w.toLowerCase();
                if (NOISE.has(low)) continue;
                counts.set(low, { name: w, count: (counts.get(low)?.count || 0) + 1 });
            }
            counts.forEach((info, low) => {
                if (info.count >= 2 || charMap.has(low)) {
                    addChar(info.name, `Cité ${info.count} fois`, info.count >= 2 ? 86 : 92, `${info.count}x`);
                }
            });
            if (charMap.size === 0) {
                for (const mm of txt.matchAll(/(?:[^.!?\n]\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g)) {
                    if (!NOISE.has(mm[1].toLowerCase())) {
                        addChar(mm[1], 'Nom propre repéré', 62, '1x');
                        if (charMap.size >= 5) break;
                    }
                }
            }

            let chunks = txt.split(/\n\s*---\s*\n/).map(c => c.trim()).filter(Boolean);
            if (chunks.length <= 1) {
                const byH = txt.split(/(?=^(?:INT\.|EXT\.|INT\/EXT\.))/im).map(c => c.trim()).filter(Boolean);
                chunks = byH.length > 1 ? byH : txt.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
            }
            if (chunks.length === 0) chunks = [txt];

            const scenes = chunks.map((ch, idx) => {
                const p = (typeof fwParseChunkToSceneData === 'function')
                    ? fwParseChunkToSceneData(ch, idx + 1)
                    : { heading: `INT. SCÈNE ${idx + 1} - JOUR`, synopsis: ch, dialogue: '', characterIds: [] };
                const placeName = v141CleanPlace(p.heading) || `Décor ${idx + 1}`;
                const moment = v141Moment(p.heading);
                const firstLine = (p.synopsis || p.dialogue || ch).split(/\r?\n/)[0].trim();
                return {
                    heading: p.heading || `INT. SCÈNE ${idx + 1} - JOUR`,
                    sceneLabel: firstLine ? `Scène ${idx + 1} — ${firstLine.slice(0, 68)}` : `Scène ${idx + 1}`,
                    placeName,
                    timeOfDay: moment,
                    synopsis: p.synopsis || '',
                    dialogue: p.dialogue || '',
                    characterIds: p.characterIds || [],
                    dlgCount: p.dialogue ? p.dialogue.split('\n').filter(Boolean).length : 0,
                    stepId: 0,
                    confidence: 82,
                    reason: `${placeName} • ${moment}`,
                    checked: true
                };
            });

            const placeMap = new Map();
            const addPlace = (raw, note, conf) => {
                const clean = v141CleanPlace(raw);
                if (!clean || clean.length < 2) return;
                const key = clean.toLowerCase();
                if (!placeMap.has(key)) {
                    const exists = (appState.locations || []).some(l => String(l.name || '').trim().toLowerCase() === key);
                    placeMap.set(key, { title: clean, note, reason: note, confidence: conf, exists, checked: !exists });
                }
            };
            lines.forEach(l => { if (/^(INT\.|EXT\.)/i.test(l.trim())) addPlace(l.trim(), 'En-tête de scène', 95); });
            scenes.forEach(s => { if (s.placeName && !/^Décor \d+$/i.test(s.placeName)) addPlace(s.placeName, 'Lieu de scène', 85); });

            fwAnalyzedData = {
                characters: Array.from(charMap.values()).slice(0, 12),
                locations: Array.from(placeMap.values()).slice(0, 10),
                scenes
            };

            if (statusEl) {
                statusEl.textContent = `${fwAnalyzedData.characters.length} perso(s) • ${fwAnalyzedData.locations.length} lieu(x) • ${fwAnalyzedData.scenes.length} scène(s)`;
            }
            if (typeof renderFwAnalyzeResults === 'function') renderFwAnalyzeResults();
        } catch (e) {
            console.error(e);
        }
    };

    commitFwAnalyzedSelection = function() {
        try {
            if (!appState.scenes || typeof appState.scenes !== 'object') appState.scenes = { 0: [] };
            const locByKey = new Map();
            (appState.locations || []).forEach(l => { if (l && l.name) locByKey.set(String(l.name).trim().toLowerCase(), l); });

            let addedChars = 0, addedLocs = 0, addedScenes = 0;

            (fwAnalyzedData.characters || []).filter(c => c && c.checked).forEach(c => {
                if (typeof fwCreateCharacterHelper === 'function') {
                    const r = fwCreateCharacterHelper(c.name, c.archetype || 'Allié', c.note || '');
                    if (r && r.created) addedChars++;
                }
            });

            (fwAnalyzedData.locations || []).filter(l => l && l.checked).forEach(l => {
                const clean = v141CleanPlace(l.title) || String(l.title || '').trim();
                if (clean && typeof fwCreateLocationHelper === 'function') {
                    const r = fwCreateLocationHelper(clean, l.note || '');
                    if (r && r.loc) {
                        locByKey.set(String(r.loc.name).trim().toLowerCase(), r.loc);
                        if (r.created) addedLocs++;
                    }
                }
            });

            (fwAnalyzedData.scenes || []).filter(s => s && s.checked).forEach(s => {
                const stId = Number.isFinite(Number(s.stepId)) ? Number(s.stepId) : 0;
                if (!Array.isArray(appState.scenes[stId])) appState.scenes[stId] = [];
                const pName = v141CleanPlace(s.placeName || s.heading);
                let linkedLoc = pName ? locByKey.get(pName.toLowerCase()) : null;
                if (!linkedLoc && pName && typeof fwCreateLocationHelper === 'function') {
                    const r = fwCreateLocationHelper(pName, 'Lieu lié automatiquement');
                    if (r && r.loc) { linkedLoc = r.loc; locByKey.set(pName.toLowerCase(), r.loc); if (r.created) addedLocs++; }
                }
                const newSc = {
                    id: typeof createUID === 'function' ? createUID() : (Date.now() + Math.floor(Math.random() * 100000)),
                    heading: String(s.heading || '').trim() || `INT. ${String(pName || 'SCÈNE').toUpperCase()} - ${v141Moment(s.heading)}`,
                    synopsis: String(s.synopsis || ''),
                    dialogue: String(s.dialogue || ''),
                    soundAmbience: '',
                    conflict: '',
                    durationSec: 15,
                    characterIds: Array.isArray(s.characterIds) ? s.characterIds : [],
                    itemIds: [],
                    factIds: [],
                    locationId: linkedLoc ? linkedLoc.id : null,
                    image: '',
                    imagePrompt: '',
                    videoPrompt: '',
                    lockCharStyle: true
                };
                appState.scenes[stId].push(newSc);
                addedScenes++;
            });

            if (addedChars + addedLocs + addedScenes === 0) {
                if (typeof showToast === 'function') showToast("Aucun nouvel élément à importer.");
                return;
            }
            if (typeof saveData === 'function') saveData();
            if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
            if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
            if (typeof renderWsBinder === 'function') renderWsBinder();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof closeFwAnalyzeModal === 'function') closeFwAnalyzeModal();
            if (typeof showToast === 'function') showToast(`✅ Importé : ${addedChars} perso(s), ${addedLocs} lieu(x), ${addedScenes} scène(s) !`);
        } catch (e) {
            console.error(e);
            if (typeof showToast === 'function') showToast(`⚠️ Erreur import : ${e.message}`);
        }
    };

    // ---------- 3. EXTENSION DES AUTO-TESTS V71.1 ----------
    const _v71_runSelfTestsSuite = runSelfTestsSuite;
    runSelfTestsSuite = function() {
        _v71_runSelfTestsSuite();
        const listEl = document.getElementById('selfTestsList');
        const sumEl = document.getElementById('selfTestsSummary');
        if (!listEl) return;

        const extra = [];
        try {
            const dummy = {
                characters: [{ id: 10, name: "Héros" }],
                locations: [{ id: 20, name: "Atelier" }],
                items: [{ id: 30, name: "Clé", ownerCharId: 9999, originLocId: 8888 }],
                canonFacts: [{ id: 40, title: "Loi 1" }, { id: 40, title: "Loi 2" }],
                scenes: {}
            };
            const rep = validateAndRepairState(dummy);
            if (dummy.items[0].ownerCharId !== null || dummy.items[0].originLocId !== null) throw new Error("Références objet orphelines non nettoyées");
            if (dummy.canonFacts[0].id === dummy.canonFacts[1].id) throw new Error("Doublon ID fait canonique non réparé");
            extra.push({ name: "Bible Centrale V71.1 (Objets & Faits canoniques)", ok: true, detail: `Références orphelines & doublons réparés (${rep.fixedCount})` });
        } catch (err) {
            extra.push({ name: "Bible Centrale V71.1 (Objets & Faits canoniques)", ok: false, detail: err.message });
        }

        try {
            const badge = fwFormatConfidenceBadge(91);
            if (!badge.includes('conf-high') || !badge.includes('91%')) throw new Error("Badge confiance invalide");
            extra.push({ name: "Confiance & Validation propositions IA", ok: true, detail: "Badges de confiance & Accepter/Refuser opérationnels" });
        } catch (err) {
            extra.push({ name: "Confiance & Validation propositions IA", ok: false, detail: err.message });
        }

        listEl.innerHTML += extra.map(r => `
            <div class="selftest-row">
                <div>
                    <strong>${escapeHtml(r.name)}</strong>
                    <div style="font-size:0.76rem; color:var(--text-muted);">${escapeHtml(r.detail)}</div>
                </div>
                <span class="${r.ok ? 'selftest-pass' : 'selftest-fail'}">${r.ok ? '✅ PASS' : '❌ FAIL'}</span>
            </div>
        `).join('');

        const totalRows = listEl.querySelectorAll('.selftest-row').length;
        const passRows = listEl.querySelectorAll('.selftest-pass').length;
        if (sumEl) {
            sumEl.style.color = passRows === totalRows ? '#34d399' : '#f87171';
            sumEl.textContent = passRows === totalRows
                ? `✅ Tous les tests sont passés (${passRows}/${totalRows})`
                : `⚠️ ${passRows}/${totalRows} tests réussis`;
        }
    };
