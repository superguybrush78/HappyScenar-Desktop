// HappyScenar — writing/free-write-modal.js : modale semi-atomatique Détecter & Classer + bindings de la feuille blanche (ex-07 §8b)
    // ---------- MODALE SEMI-AUTOMATIQUE : DÉTECTER & CLASSER ----------
    function openFwAnalyzeModal(mode = 'offline') {
        const txt = (appState.freeDraft || '').trim();
        if (!txt) {
            showToast("⚠️ Écrivez d'abord quelques lignes dans la Feuille Blanche.");
            return;
        }
        document.getElementById('fwAnalyzeModal').classList.remove('hidden');
        if (mode === 'ai') runFwGeminiAnalysis();
        else runFwOfflineAnalysis();
    }

    function closeFwAnalyzeModal() {
        document.getElementById('fwAnalyzeModal').classList.add('hidden');
    }

    function setFwAnalyzeTabUI(mode) {
        document.getElementById('fwAnalyzeTab_offline')?.classList.toggle('active', mode === 'offline');
        document.getElementById('fwAnalyzeTab_ai')?.classList.toggle('active', mode === 'ai');
    }

    function runFwOfflineAnalysis() {
        setFwAnalyzeTabUI('offline');
        const txt = (appState.freeDraft || '').trim();
        const statusEl = document.getElementById('fwAnalyzeStatus');

        // 1. Detect candidate characters (dialogue prefixes + recurring capitalized words)
        const STOPWORDS = new Set([
            'le','la','les','un','une','des','du','de','au','aux','et','ou','mais','donc','or','ni','car',
            'ce','cet','cette','ces','mon','ton','son','ma','ta','sa','mes','tes','ses','notre','votre','leur',
            'je','tu','il','elle','on','nous','vous','ils','elles','qui','que','quoi','dont','où','quand','comme',
            'dans','sur','sous','avec','sans','pour','par','vers','chez','entre','devant','derrière','après','avant',
            'pendant','depuis','alors','puis','ensuite','enfin','tout','tous','toute','toutes','très','plus','moins',
            'bien','mal','ici','là','oui','non','pas','ne','est','sont','était','être','avoir','fait','dit','va',
            'int','ext','jour','nuit','soir','matin','aube','crépuscule','scène','acte','étape','chapitre','voix','off',
            'lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche','janvier','février','mars','avril','mai',
            'juin','juillet','août','septembre','octobre','novembre','décembre','france','paris','terre','monde','temps'
        ]);
        const charCounts = new Map();
        const addCand = (name, weight = 1) => {
            const clean = name.trim();
            if (clean.length < 2 || clean.length > 26) return;
            if (STOPWORDS.has(clean.toLowerCase())) return;
            const key = clean.toLowerCase();
            const cur = charCounts.get(key) || { name: clean, count: 0 };
            cur.count += weight;
            charCounts.set(key, cur);
        };

        // Dialogue speakers (high confidence)
        txt.split(/\r?\n/).forEach(line => {
            const m = line.trim().match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{1,22})\s*(?:\([^)]+\))?\s*:/);
            if (m) addCand(m[1], 4);
        });
        // Capitalized words mid-sentence
        const midMatches = txt.matchAll(/(?:[^.!?\n]\s+)([A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'\-]{2,20})\b/g);
        for (const m of midMatches) addCand(m[1], 1);

        const existingNames = new Set((appState.characters || []).map(c => c.name.toLowerCase()));
        const characters = Array.from(charCounts.values())
            .filter(x => x.count >= 2)
            .sort((a, b) => b.count - a.count)
            .slice(0, 12)
            .map(x => ({
                name: x.name,
                archetype: 'Allié',
                note: `Mentionné (${x.count}x)`,
                exists: existingNames.has(x.name.toLowerCase()),
                checked: !existingNames.has(x.name.toLowerCase())
            }));

        // 2. Detect locations (INT./EXT. lines + recurring place phrases)
        const locSet = new Map();
        txt.split(/\r?\n/).forEach(line => {
            const t = line.trim();
            if (/^(INT\.|EXT\.|INT\/EXT\.)/i.test(t)) {
                const clean = t.toUpperCase();
                locSet.set(clean, { title: clean, note: 'En-tête de lieu détecté', checked: true });
            }
        });
        const placeMatches = txt.matchAll(/\b(?:dans|devant|derrière|à l'intérieur de|au cœur de)\s+((?:le|la|l'|un|une)\s+[a-zà-öø-ÿ'\-]{3,22}(?:\s+[a-zà-öø-ÿ'\-]{3,20})?)/gi);
        for (const pm of placeMatches) {
            const label = pm[1].trim();
            const key = label.toLowerCase();
            if (!locSet.has(key) && locSet.size < 8) {
                locSet.set(key, { title: label.charAt(0).toUpperCase() + label.slice(1), note: 'Lieu / décor repéré dans le texte', checked: false });
            }
        }
        const locations = Array.from(locSet.values()).slice(0, 8);

        // 3. Detect candidate scenes
        let chunks = txt.split(/\n\s*---\s*\n/).map(c => c.trim()).filter(Boolean);
        if (chunks.length <= 1) {
            // Try splitting by INT./EXT. headers
            const byHeader = txt.split(/(?=^(?:INT\.|EXT\.|INT\/EXT\.))/im).map(c => c.trim()).filter(Boolean);
            if (byHeader.length > 1) chunks = byHeader;
            else chunks = txt.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean);
        }
        const scenes = chunks.map((ch, idx) => {
            const p = fwParseChunkToSceneData(ch, idx + 1);
            const dlgCount = p.dialogue ? p.dialogue.split('\n').filter(Boolean).length : 0;
            return {
                heading: p.heading,
                synopsis: p.synopsis,
                dialogue: p.dialogue,
                characterIds: p.characterIds,
                dlgCount,
                stepId: 0,
                reason: '',
                checked: true
            };
        });

        fwAnalyzedData = { characters, scenes, locations };
        if (statusEl) statusEl.textContent = `${characters.length} perso(s) • ${locations.length} lieu(x) • ${scenes.length} scène(s) détecté(s)`;
        renderFwAnalyzeResults();
    }

    async function runFwGeminiAnalysis() {
        setFwAnalyzeTabUI('ai');
        const key = getGeminiKey();
        const body = document.getElementById('fwAnalyzeBody');
        const statusEl = document.getElementById('fwAnalyzeStatus');
        if (!key) {
            if (statusEl) statusEl.textContent = "Clé API Gemini requise";
            body.innerHTML = `
                <div class="fw-analyze-section" style="text-align:center; padding:26px;">
                    <p style="font-size:0.9rem; color:var(--text-main); margin-bottom:10px;">🔑 Configurez votre clé API Gemini pour bénéficier du découpage dramaturgique automatique (suggestions d'étapes du Voyage du Héros et d'archétypes).</p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" onclick="closeFwAnalyzeModal(); openApiModal();">⚙️ Configurer clé Gemini</button>
                        <button type="button" class="btn btn-secondary" onclick="runFwOfflineAnalysis()">⚡ Revenir à l'analyse Hors-Ligne</button>
                    </div>
                </div>
            `;
            return;
        }

        if (statusEl) statusEl.textContent = "⏳ Analyse Gemini en cours...";
        body.innerHTML = `<div class="fw-analyze-section" style="text-align:center; padding:34px; color:#c4b5fd;">✨ Gemini analyse votre brouillon libre pour extraire personnages, lieux et scènes...</div>`;

        const draftText = (appState.freeDraft || '').trim().slice(0, 14000);
        const prompt = `Tu es un script doctor expert du Voyage du Héros (12 étapes). Analyse ce brouillon libre d'auteur et réponds UNIQUEMENT en JSON valide (sans bloc markdown) avec cette structure exacte :
{
  "characters": [{"name": "Nom", "archetype": "Héros|Mentor|Ombre|Métamorphe|Gardien du Seuil|Allié|Messager|Fripon", "note": "courte description"}],
  "locations": [{"title": "Nom du lieu/ambiance", "note": "description visuelle courte"}],
  "scenes": [{"heading": "INT./EXT. LIEU - MOMENT", "synopsis": "action résumée", "dialogue": "NOM : réplique (si présent, sinon vide)", "stepId": 1, "reason": "pourquoi cette étape (0 si non classable, sinon 1 à 12)"}]
}

Brouillon :
${draftText}`;

        try {
            const resp = await fetch(geminiEndpoint(), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json", temperature: 0.3 }
                })
            });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            raw = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const parsed = JSON.parse(raw);

            const existingNames = new Set((appState.characters || []).map(c => c.name.toLowerCase()));
            fwAnalyzedData = {
                characters: (parsed.characters || []).map(c => ({
                    name: String(c.name || '').trim(),
                    archetype: c.archetype || 'Allié',
                    note: String(c.note || ''),
                    exists: existingNames.has(String(c.name || '').trim().toLowerCase()),
                    checked: !existingNames.has(String(c.name || '').trim().toLowerCase())
                })).filter(c => c.name),
                locations: (parsed.locations || []).map(l => ({
                    title: String(l.title || '').trim(),
                    note: String(l.note || ''),
                    checked: true
                })).filter(l => l.title),
                scenes: (parsed.scenes || []).map((s, i) => ({
                    heading: String(s.heading || `INT. SCÈNE ${i + 1} - JOUR`).toUpperCase(),
                    synopsis: String(s.synopsis || ''),
                    dialogue: String(s.dialogue || ''),
                    characterIds: [],
                    dlgCount: s.dialogue ? String(s.dialogue).split('\n').filter(Boolean).length : 0,
                    stepId: Math.max(0, Math.min(12, parseInt(s.stepId, 10) || 0)),
                    reason: String(s.reason || ''),
                    checked: true
                }))
            };
            if (statusEl) statusEl.textContent = `✨ Gemini : ${fwAnalyzedData.characters.length} perso(s) • ${fwAnalyzedData.locations.length} lieu(x) • ${fwAnalyzedData.scenes.length} scène(s)`;
            renderFwAnalyzeResults();
        } catch (err) {
            if (statusEl) statusEl.textContent = "Erreur Gemini";
            body.innerHTML = `<div class="fw-analyze-section" style="color:#fca5a5;">⚠️ Impossible de joindre Gemini (${escapeHtml(err.message)}). <button type="button" class="btn-mini" style="margin-left:8px;" onclick="runFwOfflineAnalysis()">Utiliser l'analyse Hors-Ligne</button></div>`;
        }
    }

    function renderFwAnalyzeResults() {
        const body = document.getElementById('fwAnalyzeBody');
        if (!body) return;
        const archList = ["Héros", "Mentor", "Ombre", "Métamorphe", "Gardien du Seuil", "Allié", "Messager", "Fripon"];

        const charsHtml = fwAnalyzedData.characters.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun personnage récurrent détecté automatiquement (vous pouvez toujours surligner un nom dans le texte).</div>`
            : fwAnalyzedData.characters.map((c, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${c.checked ? 'checked' : ''} onchange="fwAnalyzedData.characters[${i}].checked=this.checked">
                        <div>
                            <strong style="color:#fde68a;">${escapeHtml(c.name)}</strong>
                            ${c.exists ? '<span class="badge" style="margin-left:6px; color:#6ee7b7;">Déjà dans l\'atelier</span>' : ''}
                            <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(c.note || '')}</div>
                        </div>
                    </label>
                    <select onchange="fwAnalyzedData.characters[${i}].archetype=this.value">
                        ${archList.map(a => `<option value="${a}" ${c.archetype === a ? 'selected' : ''}>${a}</option>`).join('')}
                    </select>
                </div>
            `).join('');

        const locsHtml = fwAnalyzedData.locations.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucun lieu spécifique détecté.</div>`
            : fwAnalyzedData.locations.map((l, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${l.checked ? 'checked' : ''} onchange="fwAnalyzedData.locations[${i}].checked=this.checked">
                        <div>
                            <strong style="color:#e9d5ff;">${escapeHtml(l.title)}</strong>
                            <div style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(l.note || '')}</div>
                        </div>
                    </label>
                </div>
            `).join('');

        const scenesHtml = fwAnalyzedData.scenes.length === 0
            ? `<div style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Aucune scène proposée.</div>`
            : fwAnalyzedData.scenes.map((s, i) => `
                <div class="fw-analyze-item">
                    <label>
                        <input type="checkbox" ${s.checked ? 'checked' : ''} onchange="fwAnalyzedData.scenes[${i}].checked=this.checked">
                        <div style="min-width:0; flex:1;">
                            <div style="font-weight:700; color:#7dd3fc;">${escapeHtml(s.heading)} ${s.dlgCount > 0 ? `<span class="badge">💬 ${s.dlgCount}</span>` : ''}</div>
                            <div style="font-size:0.77rem; color:var(--text-muted); margin-top:2px;">${escapeHtml((s.synopsis || s.dialogue || '').slice(0, 150))}${(s.synopsis || s.dialogue || '').length > 150 ? '…' : ''}</div>
                            ${s.reason ? `<div style="font-size:0.73rem; color:#fde68a; margin-top:2px;">💡 ${escapeHtml(s.reason)}</div>` : ''}
                        </div>
                    </label>
                    <select onchange="fwAnalyzedData.scenes[${i}].stepId=parseInt(this.value,10)">
                        <option value="0" ${s.stepId === 0 ? 'selected' : ''}>📥 Non classé</option>
                        ${HERO_STEPS.map(st => `<option value="${st.id}" ${s.stepId === st.id ? 'selected' : ''}>${st.id}. ${st.short.replace(/^\d+\.\s*/, '')}</option>`).join('')}
                    </select>
                </div>
            `).join('');

        body.innerHTML = `
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:var(--accent); font-size:0.86rem;">👤 Personnages candidats (${fwAnalyzedData.characters.length})</strong></div>
                ${charsHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:#7dd3fc; font-size:0.86rem;">🎬 Scènes proposées (${fwAnalyzedData.scenes.length})</strong></div>
                ${scenesHtml}
            </div>
            <div class="fw-analyze-section">
                <div class="fw-analyze-sec-head"><strong style="color:#67e8f9; font-size:0.86rem;">📍 Lieux détectés → Bible des Lieux (${fwAnalyzedData.locations.length})</strong></div>
                ${locsHtml}
            </div>
        `;
    }

    function commitFwAnalyzedSelection() {
        let addedChars = 0, addedScenes = 0, addedMoods = 0;

        fwAnalyzedData.characters.filter(c => c.checked).forEach(c => {
            const res = fwCreateCharacterHelper(c.name, c.archetype, c.note);
            if (res && res.created) {
                addedChars++;
                fwRecordExtract('char', res.char.name, res.char.id, 0);
            }
        });

        fwAnalyzedData.locations.filter(l => l.checked).forEach(l => {
            const res = fwCreateLocationHelper(l.title, l.note);
            if (res && res.created) {
                addedMoods++;
                fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
            }
        });

        fwAnalyzedData.scenes.filter(s => s.checked).forEach((s, idx) => {
            const stId = Number(s.stepId) || 0;
            if (!appState.scenes[stId]) appState.scenes[stId] = [];
            // Auto-link detected characters present in the scene text
            const fullText = `${s.heading} ${s.synopsis} ${s.dialogue}`.toLowerCase();
            const linkedIds = new Set(s.characterIds || []);
            (appState.characters || []).forEach(c => {
                const first = (c.name || '').trim().split(/\s+/)[0];
                if (first && first.length >= 3 && new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(fullText)) {
                    linkedIds.add(c.id);
                }
            });
            const sc = {
                id: createUID(),
                heading: s.heading || 'INT. SCÈNE - JOUR',
                synopsis: s.synopsis || '',
                dialogue: s.dialogue || '',
                soundAmbience: '', conflict: '', durationSec: 15,
                characterIds: Array.from(linkedIds),
                image: '', imagePrompt: '', videoPrompt: '', lockCharStyle: true
            };
            appState.scenes[stId].push(sc);
            addedScenes++;
            fwRecordExtract('scene', sc.heading, sc.id, stId);
        });

        if (addedChars + addedScenes + addedMoods === 0) {
            showToast("Aucun élément coché à importer.");
            return;
        }
        saveData();
        renderCharactersSidebar();
        renderWsBinder();
        renderWsInspector();
        updateWsLiveStats();
        renderFwExtractedRibbon();
        closeFwAnalyzeModal();
        showToast(`✅ Importé : ${addedChars} perso(s), ${addedScenes} scène(s), ${addedMoods} lieu(x) !`);
    }

    // Bind events for #freeDraftTextarea
    (function initFreeWriteEvents() {
        const ta = document.getElementById('freeDraftTextarea');
        if (!ta) return;
        ta.addEventListener('input', () => {
            appState.freeDraft = ta.value;
            updateFwStats();
            clearTimeout(fwSaveTimer);
            fwSaveTimer = setTimeout(() => {
                saveData();
                if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
            }, 450);
        });
        ta.addEventListener('mouseup', (e) => {
            setTimeout(() => showFwSelectionBar(e.clientX, e.clientY), 10);
        });
        ta.addEventListener('keyup', (e) => {
            if (e.shiftKey || e.key === 'a') {
                const r = ta.getBoundingClientRect();
                showFwSelectionBar(r.left + r.width / 2, r.top + 80);
            } else if (ta.selectionStart === ta.selectionEnd) {
                hideFwSelectionBar();
            }
        });
        ta.addEventListener('scroll', () => {
            if (window.innerWidth > 950) hideFwSelectionBar();
        });
        document.addEventListener('mousedown', (e) => {
            const bar = document.getElementById('fwSelectionBar');
            const inlineBar = document.getElementById('fwInlineClassifyBar');
            if (bar && !bar.classList.contains('hidden') && !bar.contains(e.target) && (!inlineBar || !inlineBar.contains(e.target)) && e.target !== ta) {
                hideFwSelectionBar();
            }
        });
    })();
