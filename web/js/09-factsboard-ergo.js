// HappyScenar — 09-factsboard-ergo.js : Faits de départ (broderie), 5 Aides auteur, Undo/Redo, Ctrl+K & Feuille Blanche Pleine Page

    // =========================================================================
    // V76 : TABLEAU DES FAITS DE DÉPART (BRODER L'HISTOIRE AUTOUR D'UNE LISTE)
    // =========================================================================
    let fbCurrentFilter = 'all';

    // Étendre setWsSubView pour inclure 'factsboard'
    const _v76PrevSetWsSubView = setWsSubView;
    setWsSubView = function(view, skipCommit = false) {
        const isFb = view === 'factsboard';
        if (!isFb) {
            const fbBtn = document.getElementById('wsTabBtn_factsboard');
            const fbPanel = document.getElementById('wsViewFactsboard');
            if (fbBtn) fbBtn.classList.remove('active');
            if (fbPanel) fbPanel.classList.add('hidden');
            _v76PrevSetWsSubView(view, skipCommit);
            if (wsSubView === 'freewrite') renderFwFactsDrawer();
            return;
        }
        if (!skipCommit && wsSubView === 'script' && wsActiveSceneId) {
            wsCommitBlocksToActiveScene(false);
        }
        if (typeof hideFwSelectionBar === 'function') hideFwSelectionBar();
        if (typeof dismissUnifiedWelcome === 'function') dismissUnifiedWelcome(false);
        wsSubView = 'factsboard';
        ['factsboard', 'freewrite', 'script', 'corkboard', 'timeline'].forEach(v => {
            const btn = document.getElementById('wsTabBtn_' + v);
            const panel = document.getElementById('wsView' + v.charAt(0).toUpperCase() + v.slice(1));
            if (btn) btn.classList.toggle('active', v === 'factsboard');
            if (panel) panel.classList.toggle('hidden', v !== 'factsboard');
        });
        renderWsFactsBoard();
        setTimeout(() => {
            const inp = document.getElementById('fbQuickTitle');
            if (inp && !document.activeElement?.closest('#wsViewFactsboard')) inp.focus();
        }, 30);
    };

    function wsStartFactsBoard() {
        dismissUnifiedWelcome(false);
        setWsSubView('factsboard');
        setTimeout(() => {
            const inp = document.getElementById('fbQuickTitle');
            if (inp) inp.focus();
        }, 40);
    }

    function setFbFilter(mode) {
        fbCurrentFilter = mode || 'all';
        ['all', 'todo', 'done'].forEach(m => {
            const b = document.getElementById('fbFilter_' + m);
            if (b) b.classList.toggle('active', m === fbCurrentFilter);
        });
        renderWsFactsBoard();
    }

    function fbToggleBulkPaste(forceState = null) {
        const box = document.getElementById('fbBulkPasteBox');
        if (!box) return;
        const shouldShow = forceState !== null ? forceState : box.classList.contains('hidden');
        box.classList.toggle('hidden', !shouldShow);
        if (shouldShow) {
            const ta = document.getElementById('fbBulkPasteInput');
            if (ta) ta.focus();
        }
    }

    function fbAddQuickFact() {
        const inp = document.getElementById('fbQuickTitle');
        const catSel = document.getElementById('fbQuickCategory');
        const title = (inp?.value || '').trim();
        if (!title) { showToast("✍️ Écrivez d'abord un fait ou une idée."); return; }
        const category = catSel?.value || "Fait de départ";
        if (!Array.isArray(appState.canonFacts)) appState.canonFacts = [];
        const f = {
            id: createUID(),
            title,
            category,
            certainty: "À confirmer",
            timeframe: "",
            details: "",
            image: typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(title, category, "À confirmer") : "",
            imagePrompt: "",
            videoPrompt: ""
        };
        appState.canonFacts.push(f);
        appState.selectedFactId = f.id;
        inp.value = '';
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderWsFactsBoard();
        renderFwFactsDrawer();
        showToast("🧵 Fait ajouté à votre liste de départ !");
    }

    function fbCommitBulkPaste() {
        const ta = document.getElementById('fbBulkPasteInput');
        const catSel = document.getElementById('fbQuickCategory');
        const raw = (ta?.value || '').trim();
        if (!raw) { showToast("⚠️ Collez au moins une ligne."); return; }
        const lines = raw.split(/\r?\n/)
            .map(l => l.replace(/^\s*(?:[-*•–—]|\d+[.)])\s*/, '').trim())
            .filter(Boolean);
        if (lines.length === 0) return;
        const category = catSel?.value || "Fait de départ";
        if (!Array.isArray(appState.canonFacts)) appState.canonFacts = [];
        lines.forEach(title => {
            appState.canonFacts.push({
                id: createUID(),
                title,
                category,
                certainty: "À confirmer",
                timeframe: "",
                details: "",
                image: typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(title, category, "À confirmer") : "",
                imagePrompt: "",
                videoPrompt: ""
            });
        });
        appState.selectedFactId = appState.canonFacts[appState.canonFacts.length - 1].id;
        ta.value = '';
        fbToggleBulkPaste(false);
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderWsFactsBoard();
        renderFwFactsDrawer();
        showToast(`✅ ${lines.length} fait(s) ajouté(s) à votre liste de départ !`);
    }

    function fbUpdateFact(factId, field, value) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        f[field] = value;
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderFwFactsDrawer();
    }

    function fbMoveFact(factId, delta) {
        const list = appState.canonFacts || [];
        const idx = list.findIndex(x => x.id === factId);
        const target = idx + delta;
        if (idx < 0 || target < 0 || target >= list.length) return;
        const [item] = list.splice(idx, 1);
        list.splice(target, 0, item);
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderWsFactsBoard();
    }

    function fbDeleteFact(factId) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        if (!confirm(`Supprimer le fait « ${f.title} » ?`)) return;
        appState.canonFacts = (appState.canonFacts || []).filter(x => x.id !== factId);
        Object.keys(appState.scenes || {}).forEach(k => {
            (appState.scenes[k] || []).forEach(sc => {
                if (Array.isArray(sc.factIds)) sc.factIds = sc.factIds.filter(id => id !== factId);
            });
        });
        if (appState.selectedFactId === factId) {
            appState.selectedFactId = appState.canonFacts[0] ? appState.canonFacts[0].id : null;
        }
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderWsFactsBoard();
        renderFwFactsDrawer();
        showToast("🗑️ Fait supprimé.");
    }

    function fbWeaveFactIntoScene(factId, stepIdOverride = null) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        const selEl = document.getElementById('fbTargetStep_' + factId);
        const stepId = stepIdOverride !== null ? Number(stepIdOverride) : (selEl ? Number(selEl.value) : 0);
        if (!Array.isArray(appState.scenes[stepId])) appState.scenes[stepId] = [];
        const newScene = {
            id: createUID(),
            heading: `INT./EXT. ${String(f.title || 'NOUVELLE SCÈNE').toUpperCase().slice(0, 52)} - JOUR`,
            synopsis: f.details ? `${f.title}\n\n${f.details}` : `Scène brodée autour du fait : ${f.title}.`,
            dialogue: "",
            soundAmbience: "",
            conflict: f.title,
            durationSec: 30,
            characterIds: [],
            itemIds: [],
            factIds: [f.id],
            image: "",
            imagePrompt: f.imagePrompt || "",
            videoPrompt: f.videoPrompt || "",
            lockCharStyle: true
        };
        appState.scenes[stepId].push(newScene);
        saveData();
        renderWsBinder();
        wsSelectScene(stepId, newScene.id, true);
        if (typeof renderWsInspector === 'function') renderWsInspector();
        showToast(`🧵 Scène créée pour broder « ${f.title.slice(0, 28)} » !`);
    }

    function fbSendFactToFreeWrite(factId) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        const snippet = `\n\n--- FAIT À BRODER : ${f.title} ---\n${f.details ? f.details + '\n' : ''}`;
        appState.freeDraft = (appState.freeDraft || '').trimEnd() + snippet;
        saveData();
        setWsSubView('freewrite');
        setTimeout(() => {
            const ta = document.getElementById('freeDraftTextarea');
            if (ta) {
                ta.focus();
                ta.selectionStart = ta.selectionEnd = ta.value.length;
                ta.scrollTop = ta.scrollHeight;
            }
        }, 50);
        showToast("🗒️ Fait envoyé dans la Feuille Blanche !");
    }

    function fbWeaveAllToFreeWrite() {
        const list = appState.canonFacts || [];
        if (list.length === 0) { showToast("⚠️ Ajoutez d'abord au moins un fait de départ."); return; }
        const unplaced = list.filter(f => getScenesForFact(f.id).length === 0);
        const targets = unplaced.length > 0 ? unplaced : list;
        const header = (appState.freeDraft && appState.freeDraft.trim()) ? '\n\n' : '';
        const block = `=== TRAME DE BRODERIE (${targets.length} FAITS DE DÉPART) ===\n\n` +
            targets.map((f, idx) => `${idx + 1}. ${f.title}${f.details ? '\n   Note : ' + f.details : ''}\n   → [Brodez ici ce qui déclenche ou suit ce fait...]`).join('\n\n') + '\n';
        appState.freeDraft = (appState.freeDraft || '').trimEnd() + header + block;
        saveData();
        setWsSubView('freewrite');
        showToast(`🗒️ ${targets.length} fait(s) assemblé(s) dans la Feuille Blanche !`);
    }

    function fbGenerateSkeletonScenes() {
        const list = appState.canonFacts || [];
        if (list.length === 0) { showToast("⚠️ Ajoutez d'abord des faits de départ."); return; }
        const unplaced = list.filter(f => getScenesForFact(f.id).length === 0);
        if (unplaced.length === 0) {
            showToast("✅ Tous vos faits sont déjà reliés à au moins une scène !");
            return;
        }
        const spreadOn12 = confirm(
            `Créer ${unplaced.length} scène(s) à partir de vos faits non encore brodés ?\n\n` +
            `• OK = Répartir automatiquement sur les 12 étapes du Voyage du Héros\n` +
            `• Annuler = Tout placer dans « 📥 Non classé » (pour trier ensuite sur le Tableau de Liège)`
        );
        unplaced.forEach((f, idx) => {
            const stepId = spreadOn12
                ? Math.min(12, Math.max(1, Math.round(((idx + 0.5) / unplaced.length) * 12)))
                : 0;
            if (!Array.isArray(appState.scenes[stepId])) appState.scenes[stepId] = [];
            appState.scenes[stepId].push({
                id: createUID(),
                heading: `INT./EXT. ${String(f.title || 'SCÈNE').toUpperCase().slice(0, 52)} - JOUR`,
                synopsis: f.details ? `${f.title}\n\n${f.details}` : `Scène à broder autour du fait : ${f.title}.`,
                dialogue: "",
                soundAmbience: "",
                conflict: f.title,
                durationSec: 30,
                characterIds: [],
                itemIds: [],
                factIds: [f.id],
                image: "",
                imagePrompt: f.imagePrompt || "",
                videoPrompt: f.videoPrompt || "",
                lockCharStyle: true
            });
        });
        saveData();
        renderWsBinder();
        setWsSubView('corkboard');
        if (!spreadOn12 && typeof setWsCorkFilter === 'function') setWsCorkFilter('0');
        else if (typeof setWsCorkFilter === 'function') setWsCorkFilter('all');
        showToast(`🎬 ${unplaced.length} scène(s) générée(s) depuis vos faits de départ !`);
    }

    async function fbSuggestNarrativeBridges() {
        const list = appState.canonFacts || [];
        const box = document.getElementById('fbBridgesBox');
        if (!box) return;
        if (list.length < 2) {
            showToast("⚠️ Ajoutez au moins 2 faits pour suggérer des ponts narratifs entre eux.");
            return;
        }
        box.classList.remove('hidden');
        const bridges = [];
        for (let i = 0; i < Math.min(list.length - 1, 5); i++) {
            const a = list[i];
            const b = list[i + 1];
            bridges.push({
                label: `Pont #${i + 1} (Fait ${i + 1} → Fait ${i + 2})`,
                text: `Et si « ${a.title} » était la cause secrète — ou le prix à payer — de « ${b.title} » ? Quelle scène de bascule force votre héros à passer de l'un à l'autre ?`,
                factIds: [a.id, b.id]
            });
        }
        if (list.length >= 3) {
            const first = list[0], last = list[list.length - 1];
            bridges.push({
                label: `Boucle d'écho (Début ↔ Fin)`,
                text: `Révélation finale : comment « ${last.title} » renverse-t-il tout ce que le spectateur croyait savoir de « ${first.title} » ?`,
                factIds: [first.id, last.id]
            });
        }

        const renderBridges = (items, sourceTag) => {
            box.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <strong style="color:#e9d5ff; font-size:0.84rem;">✨ Ponts narratifs pour broder vos faits (${sourceTag})</strong>
                    <button type="button" class="btn-mini" onclick="document.getElementById('fbBridgesBox').classList.add('hidden')">✕</button>
                </div>
                ${items.map((br, idx) => `
                    <div class="fb-bridge-item">
                        <div><strong style="color:#d8b4fe;">${escapeHtml(br.label)} :</strong> ${escapeHtml(br.text)}</div>
                        <button type="button" class="btn-mini" style="white-space:nowrap; border-color:var(--accent); color:#fde68a;" onclick="fbCreateBridgeScene(${idx})">+ Scène pont</button>
                    </div>
                `).join('')}
            `;
            window._fbLastBridges = items;
        };

        renderBridges(bridges, 'Hors-ligne');

        if (typeof getGeminiKey === 'function' && getGeminiKey()) {
            try {
                const factsTxt = list.map((f, i) => `${i + 1}. ${f.title}${f.details ? ' — ' + f.details : ''}`).join('\n');
                const prompt = `Tu es script doctor. Voici la liste des faits de départ imaginés par l'auteur :\n${factsTxt}\n\nPropose exactement 3 idées concrètes de ponts narratifs (en français, 2 phrases max par pont) pour relier ces faits et broder l'intrigue. Réponds uniquement par 3 lignes numérotées 1., 2., 3.`;
                const resp = await callGeminiText(prompt);
                if (resp) {
                    const aiLines = resp.split(/\r?\n/).map(l => l.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(l => l.length > 15).slice(0, 3);
                    if (aiLines.length > 0) {
                        renderBridges(aiLines.map((t, i) => ({
                            label: `Piste IA #${i + 1}`,
                            text: t,
                            factIds: list.slice(0, 2).map(x => x.id)
                        })), 'Gemini IA');
                    }
                }
            } catch (e) { console.warn('Ponts Gemini ignorés :', e); }
        }
    }

    function fbCreateBridgeScene(bridgeIdx) {
        const br = (window._fbLastBridges || [])[bridgeIdx];
        if (!br) return;
        if (!Array.isArray(appState.scenes[0])) appState.scenes[0] = [];
        const newScene = {
            id: createUID(),
            heading: `INT./EXT. SCÈNE PONT — ${br.label.toUpperCase()}`,
            synopsis: br.text,
            dialogue: "",
            soundAmbience: "",
            conflict: br.label,
            durationSec: 30,
            characterIds: [],
            itemIds: [],
            factIds: br.factIds || [],
            image: "",
            imagePrompt: "",
            videoPrompt: "",
            lockCharStyle: true
        };
        appState.scenes[0].push(newScene);
        saveData();
        renderWsBinder();
        wsSelectScene(0, newScene.id, true);
        showToast("🧵 Scène pont créée et ouverte !");
    }

    function renderWsFactsBoard() {
        const listEl = document.getElementById('fbListContainer');
        const statsEl = document.getElementById('fbStatsPill');
        if (!listEl) return;
        const allFacts = appState.canonFacts || [];
        const wovenCount = allFacts.filter(f => getScenesForFact(f.id).length > 0).length;
        const todoCount = allFacts.length - wovenCount;
        if (statsEl) {
            statsEl.textContent = `${allFacts.length} fait${allFacts.length > 1 ? 's' : ''} • ${todoCount} à broder • ${wovenCount} brodé${wovenCount > 1 ? 's' : ''}`;
        }

        const filtered = allFacts.filter(f => {
            const linked = getScenesForFact(f.id).length > 0;
            if (fbCurrentFilter === 'todo') return !linked;
            if (fbCurrentFilter === 'done') return linked;
            return true;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = `
                <div class="card" style="text-align:center; padding:34px 20px; border-style:dashed; border-color:rgba(168,85,247,0.45);">
                    <div style="font-size:2rem; margin-bottom:8px;">🧵</div>
                    <h4 style="color:#e9d5ff; margin-bottom:6px;">${allFacts.length === 0 ? 'Aucun fait de départ pour l\'instant' : 'Aucun fait dans ce filtre'}</h4>
                    <p style="font-size:0.84rem; color:var(--text-muted); max-width:500px; margin:0 auto; line-height:1.45;">
                        ${allFacts.length === 0
                            ? 'Tapez ci-dessus une idée, un événement ou une règle d\'univers (ou collez une liste complète) : vous pourrez ensuite transformer chaque fait en scène ou broder tout d\'un coup.'
                            : 'Passez sur le filtre « Tous » pour revoir l\'ensemble de vos faits.'}
                    </p>
                </div>`;
            return;
        }

        const stepOptions = `<option value="0">📥 Non classé</option>` +
            HERO_STEPS.map(s => `<option value="${s.id}">Ét. ${s.id} — ${escapeHtml(s.title.replace(/^\d+\.\s*/, '').slice(0, 18))}</option>`).join('');

        listEl.innerHTML = filtered.map(f => {
            const realIdx = allFacts.findIndex(x => x.id === f.id);
            const linked = getScenesForFact(f.id);
            const isWoven = linked.length > 0;
            return `
                <div class="fb-card ${isWoven ? 'is-woven' : ''}" draggable="true" ondragstart="wsFactDragStart(event, ${f.id})" ondragend="wsFactDragEnd(event)" ondragover="fbCardDragOver(event, this)" ondragleave="this.classList.remove('drag-over-fact')" ondrop="fbCardDropReorder(event, ${f.id}, this)">
                    <div class="fb-card-top">
                        <div class="fb-card-title-row">
                            <span class="fb-num-badge">${realIdx + 1}</span>
                            <textarea rows="1" class="fb-title-input" oninput="fbAutoResizeTitle(this)" onchange="fbUpdateFact(${f.id}, 'title', this.value)" title="Modifier l'intitulé du fait">${escapeHtml(f.title)}</textarea>
                        </div>
                        <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                            <span class="badge" style="color:#d8b4fe;">${escapeHtml(f.category || 'Fait de départ')}</span>
                            <span class="fb-status-pill ${isWoven ? 'fb-status-done' : 'fb-status-todo'}">${isWoven ? `✅ Brodé (${linked.length} scène${linked.length > 1 ? 's' : ''})` : '⏳ À broder'}</span>
                            <button type="button" class="btn-mini" onclick="fbMoveFact(${f.id}, -1)" title="Monter">↑</button>
                            <button type="button" class="btn-mini" onclick="fbMoveFact(${f.id}, 1)" title="Descendre">↓</button>
                        </div>
                    </div>
                    <textarea class="fb-details-input" rows="2" placeholder="Notes, conséquences, idées pour broder autour de ce fait..." oninput="fbUpdateFact(${f.id}, 'details', this.value)">${escapeHtml(f.details || '')}</textarea>
                    ${isWoven ? `<div style="display:flex; flex-wrap:wrap; gap:5px;">
                        ${linked.map(({ stepId, scene }) => `<button type="button" class="loc-backlink-chip" style="padding:2px 8px; font-size:0.74rem; border-left-color:#10b981;" onclick="wsSelectScene(${stepId}, ${scene.id}, true)">🎬 ${stepId === 0 ? 'Vrac' : 'Ét.' + stepId} • ${escapeHtml((scene.heading || 'Scène').slice(0, 32))}</button>`).join('')}
                    </div>` : ''}
                    <div class="fb-card-foot">
                        <div class="fb-weave-controls">
                            <select id="fbTargetStep_${f.id}" class="fb-step-sel" title="Choisir l'étape où broder ce fait">${stepOptions}</select>
                            <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff; font-weight:700;" onclick="fbWeaveFactIntoScene(${f.id})">🧵 Broder en scène</button>
                            <button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="fbSendFactToFreeWrite(${f.id})">🗒️ Feuille Blanche</button>
                        </div>
                        <div style="display:flex; gap:5px; align-items:center;">
                            <button type="button" class="btn-mini" onclick="jumpToBibleFact(${f.id})" title="Ouvrir la fiche complète (Image, Nano Banana & Prompts) dans la Bible">👁️ Fiche Bible</button>
                            <button type="button" class="btn-danger" style="font-size:0.78rem; padding:2px 6px;" onclick="fbDeleteFact(${f.id})" title="Supprimer ce fait">🗑️</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        requestAnimationFrame(() => {
            listEl.querySelectorAll('textarea.fb-title-input').forEach(fbAutoResizeTitle);
        });
    }

    function fbAutoResizeTitle(el) {
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = Math.max(28, el.scrollHeight) + 'px';
    }

    // Ruban rapide des Faits de départ dans la Feuille Blanche
    function toggleFwFactsDrawer() {
        const dr = document.getElementById('fwFactsDrawer');
        if (!dr) return;
        dr.classList.toggle('hidden');
        if (!dr.classList.contains('hidden')) renderFwFactsDrawer();
    }

    function renderFwFactsDrawer() {
        const list = appState.canonFacts || [];
        const todoCount = list.filter(f => getScenesForFact(f.id).length === 0).length;
        const btn = document.getElementById('fwFactsToggleBtn');
        if (btn) btn.textContent = `🧵 Faits à broder (${todoCount}/${list.length})`;
        const dr = document.getElementById('fwFactsDrawer');
        if (!dr) return;
        if (list.length === 0) {
            dr.innerHTML = `<span style="font-size:0.76rem; color:var(--text-muted);">Aucun fait de départ. <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="setWsSubView('factsboard')">+ Créer ma liste de faits</button></span>`;
            return;
        }
        dr.innerHTML = `<span style="font-size:0.74rem; color:#d8b4fe; font-weight:700;">Cliquer pour insérer dans le texte :</span>` +
            list.map(f => {
                const isWoven = getScenesForFact(f.id).length > 0;
                return `<button type="button" class="fw-fact-seed-chip ${isWoven ? 'is-woven' : ''}" onclick="fwInsertFactAtCursor(${f.id})" title="${escapeHtml(f.details || f.title)}">${isWoven ? '✅' : '⏳'} ${escapeHtml(f.title)}</button>`;
            }).join('') +
            `<button type="button" class="btn-mini" style="margin-left:auto; border-color:#a855f7; color:#e9d5ff;" onclick="setWsSubView('factsboard')">🧵 Gérer la liste</button>`;
    }

    function fwInsertFactAtCursor(factId) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        const ta = document.getElementById('freeDraftTextarea');
        if (!f || !ta) return;
        const insertTxt = `\n${f.title}${f.details ? ' — ' + f.details : ''}\n`;
        const start = ta.selectionStart ?? ta.value.length;
        const end = ta.selectionEnd ?? ta.value.length;
        ta.value = ta.value.slice(0, start) + insertTxt + ta.value.slice(end);
        appState.freeDraft = ta.value;
        saveData();
        ta.focus();
        ta.selectionStart = ta.selectionEnd = start + insertTxt.length;
        if (typeof renderFwLiveRecognition === 'function') renderFwLiveRecognition();
        showToast("🧵 Fait inséré dans la Feuille Blanche !");
    }

    // Garder le compteur à jour après un import ou au démarrage
    const _v76PrevApplyImportedState = applyImportedState;
    applyImportedState = function(newState) {
        _v76PrevApplyImportedState(newState);
        renderFwFactsDrawer();
        if (wsSubView === 'factsboard') renderWsFactsBoard();
    };

    setTimeout(() => {
        if (typeof appState === 'object') {
            renderFwFactsDrawer();
            if (wsSubView === 'factsboard') renderWsFactsBoard();
        }
    }, 420);


    // =========================================================================
    // V77 : 5 AIDES AUTEUR SANS SURCHARGE
    // (Et si...?, Conflit à 2, Fusils de Tchekhov, DONC/MAIS, Variantes A/B)
    // =========================================================================
    let ideasSubTab = 'whatif';
    let whatIfSeedOffset = 0;

    // Étendre setCoachDrawerTab pour gérer le 5e onglet 'ideas'
    const _v77PrevSetCoachDrawerTab = setCoachDrawerTab;
    setCoachDrawerTab = function(tab) {
        if (tab !== 'ideas') {
            const btn = document.getElementById('coachTabBtn_ideas');
            const panel = document.getElementById('coachPanel_ideas');
            if (btn) btn.classList.remove('active');
            if (panel) panel.classList.add('hidden');
            _v77PrevSetCoachDrawerTab(tab);
            return;
        }
        coachDrawerTab = 'ideas';
        ['step', 'examples', 'wheel', 'premise', 'ideas'].forEach(t => {
            const b = document.getElementById('coachTabBtn_' + t);
            const p = document.getElementById('coachPanel_' + t);
            if (b) b.classList.toggle('active', t === 'ideas');
            if (p) p.classList.toggle('hidden', t !== 'ideas');
        });
        const stepBar = document.getElementById('coachStepSelectorBar');
        if (stepBar) stepBar.classList.add('hidden');
        setIdeasSubTab(ideasSubTab);
    };

    function setIdeasSubTab(sub) {
        ideasSubTab = sub === 'conflict' ? 'conflict' : 'whatif';
        ['whatif', 'conflict'].forEach(s => {
            const b = document.getElementById('ideasSubBtn_' + s);
            const p = document.getElementById('ideasSubPanel_' + s);
            if (b) b.classList.toggle('active', s === ideasSubTab);
            if (p) p.classList.toggle('hidden', s !== ideasSubTab);
        });
        if (ideasSubTab === 'whatif') renderWhatIfSuggestions(false);
        else initConflictBuilderDropdowns();
    }

    function openWhatIfForActiveScene(sub = 'whatif') {
        ideasSubTab = sub;
        openCoachDrawer('ideas');
    }

    // --- 1. DÉBLOQUEUR CONTEXTUEL « ET SI… ? » ---
    function getActiveSceneForAids() {
        if (typeof wsFindScene === 'function' && wsActiveSceneId) {
            const s = wsFindScene(wsActiveStepId, wsActiveSceneId);
            if (s) return { stepId: wsActiveStepId, scene: s };
        }
        const list = appState.scenes[appState.currentStepId] || [];
        if (list[0]) return { stepId: appState.currentStepId, scene: list[0] };
        return null;
    }

    async function renderWhatIfSuggestions(shuffle = false) {
        const container = document.getElementById('whatIfCardsContainer');
        const ctxLabel = document.getElementById('whatIfContextLabel');
        if (!container) return;
        if (shuffle) whatIfSeedOffset += 1;

        const active = getActiveSceneForAids();
        const sc = active ? active.scene : null;
        if (ctxLabel) {
            ctxLabel.textContent = sc
                ? `Scène ciblée : « ${(sc.heading || 'Scène active').slice(0, 38)} »`
                : `Pistes tirées de votre Bible :`;
        }

        const chars = appState.characters || [];
        const presentChars = sc ? (sc.characterIds || []).map(id => chars.find(c => c.id === id)).filter(Boolean) : [];
        const poolChars = presentChars.length > 0 ? presentChars : chars;
        const absentChars = chars.filter(c => !presentChars.some(p => p.id === c.id));
        const items = appState.items || [];
        const facts = appState.canonFacts || [];

        const pick = (arr, offset = 0) => arr.length ? arr[(whatIfSeedOffset + offset) % arr.length] : null;
        const c1 = pick(poolChars, 0);
        const c2 = pick(poolChars.length > 1 ? poolChars : absentChars, 1);
        const it = pick(items.filter(x => !(sc?.itemIds || []).includes(x.id)).length ? items.filter(x => !(sc?.itemIds || []).includes(x.id)) : items, 0);
        const fct = pick(facts.filter(x => !(sc?.factIds || []).includes(x.id)).length ? facts.filter(x => !(sc?.factIds || []).includes(x.id)) : facts, 0);

        const ideas = [];
        if (c1 && (c1.secret || c1.wound || c1.fear)) {
            const lever = c1.secret || c1.fear || c1.wound;
            ideas.push({
                tag: `👤 Faille / Secret de ${c1.name.split(' ')[0]}`,
                text: `Et si, en pleine scène, « ${lever.slice(0, 110)} » remontait brutalement à la surface et forçait ${c1.name.split(' ')[0]} à mentir ou à reculer ?`
            });
        }
        if (it) {
            const who = c2 ? c2.name.split(' ')[0] : (c1 ? c1.name.split(' ')[0] : 'un adversaire');
            ideas.push({
                tag: `🎒 Objet clé : ${it.name.split('(')[0].trim()}`,
                text: `Et si « ${it.name.split('(')[0].trim()} » manquait au moment critique — ou révélait un effet inattendu devant ${who} ?`
            });
        }
        if (fct) {
            ideas.push({
                tag: `📜 Fait canonique`,
                text: `Et si la règle « ${fct.title} » s'appliquait ici à contretemps, retournant l'avantage en faveur de l'opposition ?`
            });
        }
        if (c1 && c2 && c1.id !== c2.id) {
            ideas.push({
                tag: `⚔️ Retournement relationnel`,
                text: `Et si ${c2.name.split(' ')[0]} proposait soudain un pacte risqué à ${c1.name.split(' ')[0]} qui contredit sa ligne rouge ?`
            });
        }
        if (ideas.length < 3) {
            ideas.push({
                tag: `⏱️ Pression temporelle`,
                text: `Et si un compte à rebours ou une arrivée imprévue coupait court à la scène avant que le héros n'obtienne ce qu'il veut ?`
            });
        }

        const renderList = (arr, source) => {
            window._v77WhatIfList = arr;
            container.innerHTML = arr.slice(0, 4).map((idObj, idx) => `
                <div class="whatif-card">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <strong style="color:var(--accent); font-size:0.76rem;">${escapeHtml(idObj.tag)}</strong>
                        <span style="font-size:0.68rem; color:var(--text-muted);">${source}</span>
                    </div>
                    <div>${escapeHtml(idObj.text)}</div>
                    ${sc ? `<div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:2px;">
                        <button type="button" class="btn-mini" onclick="applyWhatIfToScene(${idx}, false)">+ Ajouter à la scène</button>
                        <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="applyWhatIfToScene(${idx}, true)">🔀 Tester en Variante B</button>
                    </div>` : ''}
                </div>
            `).join('');
        };

        renderList(ideas, 'Bible');

        if (shuffle && sc && typeof getGeminiKey === 'function' && getGeminiKey()) {
            try {
                const p = `Scène : ${sc.heading}\nAction : ${sc.synopsis || '(vide)'}\nPersos : ${poolChars.map(c => c.name).join(', ')}\nObjets : ${items.slice(0, 5).map(i => i.name).join(', ')}\nDonne 3 pistes "Et si...?" percutantes (1 phrase chacune, numérotées 1. 2. 3., en français) pour relancer la tension de cette scène.`;
                const out = await callGeminiText(p);
                if (out) {
                    const aiLines = out.split(/\r?\n/).map(l => l.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(l => l.length > 15).slice(0, 3);
                    if (aiLines.length) {
                        renderList(aiLines.map((t, i) => ({ tag: `✨ Piste Gemini #${i + 1}`, text: t })), 'Gemini IA');
                    }
                }
            } catch (e) { console.warn('WhatIf Gemini ignoré:', e); }
        }
    }

    function applyWhatIfToScene(idx, asVariantB = false) {
        const idea = (window._v77WhatIfList || [])[idx];
        const active = getActiveSceneForAids();
        if (!idea || !active) return;
        const sc = active.scene;
        if (asVariantB) {
            wsEnsureAndSwitchToVariantB(active.stepId, sc.id, idea.text);
            return;
        }
        if (wsSubView === 'script' && wsActiveSceneId === sc.id) wsCommitBlocksToActiveScene(false);
        sc.synopsis = ((sc.synopsis || '').trim() ? sc.synopsis.trim() + '\n\n' : '') + `[Piste Et si] ${idea.text}`;
        saveData();
        if (wsSubView === 'script') renderWsScriptSheet();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
        showToast("⚡ Piste ajoutée à la scène !");
    }

    // --- 2. GÉNÉRATEUR DE CONFLIT À DEUX ---
    function initConflictBuilderDropdowns() {
        const selA = document.getElementById('conflictCharA');
        const selB = document.getElementById('conflictCharB');
        const res = document.getElementById('conflictBuilderResult');
        if (!selA || !selB || !res) return;
        const chars = appState.characters || [];
        if (chars.length < 2) {
            selA.innerHTML = '<option value="">—</option>';
            selB.innerHTML = '<option value="">—</option>';
            res.innerHTML = `<div class="whatif-card">Créez au moins 2 personnages dans la <strong>🎭 Bible Centrale</strong> pour comparer leurs failles, secrets et tensions.</div>`;
            return;
        }
        const prevA = selA.value;
        const prevB = selB.value;
        const opts = chars.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.archetype || 'Perso')})</option>`).join('');
        selA.innerHTML = opts;
        selB.innerHTML = opts;

        const active = getActiveSceneForAids();
        const scChars = active?.scene?.characterIds || [];
        if (prevA && chars.some(c => String(c.id) === prevA)) selA.value = prevA;
        else selA.value = scChars[0] ? String(scChars[0]) : String(chars[0].id);

        if (prevB && chars.some(c => String(c.id) === prevB) && prevB !== selA.value) selB.value = prevB;
        else selB.value = scChars[1] ? String(scChars[1]) : String(chars.find(c => String(c.id) !== selA.value)?.id || chars[0].id);

        renderConflictBuilder();
    }

    function renderConflictBuilder() {
        const selA = document.getElementById('conflictCharA');
        const selB = document.getElementById('conflictCharB');
        const res = document.getElementById('conflictBuilderResult');
        if (!selA || !selB || !res) return;
        const chars = appState.characters || [];
        const a = chars.find(c => String(c.id) === selA.value);
        const b = chars.find(c => String(c.id) === selB.value);
        if (!a || !b || a.id === b.id) {
            res.innerHTML = `<div class="whatif-card">Sélectionnez deux personnages distincts pour faire émerger leur conflit dramatique.</div>`;
            return;
        }
        const nA = a.name.split(' ')[0];
        const nB = b.name.split(' ')[0];
        const wantA = a.want || a.need || 'garder le contrôle';
        const wantB = b.want || b.need || 'imposer sa propre voie';
        const secA = a.secret || a.wound || 'une faille inavouée';
        const secB = b.secret || b.wound || 'un mobile caché';

        const starters = [
            `${nA.toUpperCase()}\nTu crois vraiment que je n'ai pas vu ce que tu caches ?\n\n${nB.toUpperCase()}\nNe parle pas de secrets quand tu n'assumes même pas tes propres choix.`,
            `${nB.toUpperCase()}\nSi tu fais un pas de plus, tu franchis une ligne dont on ne revient pas.\n\n${nA.toUpperCase()}\nAlors ne reste pas sur mon chemin.`,
            `${nA.toUpperCase()}\n(calme, tendu)\nOn veut la même chose, ${nB}. Mais un seul de nous deux en paiera le prix.`
        ];
        window._v77ConflictStarters = starters;

        res.innerHTML = `
            <div class="conflict-vs-grid">
                <div class="conflict-char-box">
                    <strong style="color:var(--accent);">${escapeHtml(a.name)}</strong>
                    <div style="margin-top:4px; color:var(--text-muted);">🎯 <strong>Veut :</strong> ${escapeHtml(wantA.slice(0, 90))}</div>
                    <div style="margin-top:3px; color:var(--text-muted);">🗝️ <strong>Cache / Faille :</strong> ${escapeHtml(secA.slice(0, 90))}</div>
                    ${a.moralLine ? `<div style="margin-top:3px; color:var(--text-muted);">⚖️ <strong>Ligne rouge :</strong> ${escapeHtml(a.moralLine.slice(0, 75))}</div>` : ''}
                </div>
                <div class="conflict-char-box b-side">
                    <strong style="color:#67e8f9;">${escapeHtml(b.name)}</strong>
                    <div style="margin-top:4px; color:var(--text-muted);">🎯 <strong>Veut :</strong> ${escapeHtml(wantB.slice(0, 90))}</div>
                    <div style="margin-top:3px; color:var(--text-muted);">🗝️ <strong>Cache / Faille :</strong> ${escapeHtml(secB.slice(0, 90))}</div>
                    ${b.moralLine ? `<div style="margin-top:3px; color:var(--text-muted);">⚖️ <strong>Ligne rouge :</strong> ${escapeHtml(b.moralLine.slice(0, 75))}</div>` : ''}
                </div>
            </div>
            <div class="whatif-card" style="border-left-color:#ef4444;">
                <strong style="color:#fca5a5; font-size:0.76rem;">🔥 Cœur de la tension &amp; Sous-texte</strong>
                <div>${escapeHtml(nA)} cherche à <em>${escapeHtml(wantA.slice(0, 80))}</em>, mais ${escapeHtml(nB)} fait obstacle en défendant <em>${escapeHtml(wantB.slice(0, 80))}</em>. Aucun des deux n'ose avouer sa vulnérabilité.</div>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
                <strong style="font-size:0.75rem; color:var(--accent);">💬 Amorces de confrontation (1 clic dans la scène active) :</strong>
                ${starters.map((st, idx) => `
                    <button type="button" class="dlg-starter-btn" onclick="insertConflictStarter(${idx}, ${a.id}, ${b.id})">${escapeHtml(st.replace(/\n\n/g, '  /  ').replace(/\n/g, ' : '))}</button>
                `).join('')}
            </div>
        `;
    }

    function insertConflictStarter(idx, idA, idB) {
        const text = (window._v77ConflictStarters || [])[idx];
        const active = getActiveSceneForAids();
        if (!text || !active) { showToast("⚠️ Sélectionnez d'abord une scène."); return; }
        const sc = active.scene;
        if (wsSubView === 'script' && wsActiveSceneId === sc.id) wsCommitBlocksToActiveScene(false);
        sc.dialogue = ((sc.dialogue || '').trim() ? sc.dialogue.trim() + '\n\n' : '') + text;
        if (!Array.isArray(sc.characterIds)) sc.characterIds = [];
        if (!sc.characterIds.includes(idA)) sc.characterIds.push(idA);
        if (!sc.characterIds.includes(idB)) sc.characterIds.push(idB);
        saveData();
        if (wsSubView === 'script') renderWsScriptSheet();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
        showToast("⚔️ Amorce de dialogue insérée dans la scène !");
    }

    // --- 3. CONNECTEURS « DONC / MAIS » ENTRE SCÈNES ---
    function renderSceneLinkPillHtml(stepId, sc) {
        const t = sc.linkType || '';
        const meta = {
            '':       { cls: '',            txt: '🔗 Lien',     tip: 'Cliquer pour définir le lien causal vers la scène suivante (DONC / MAIS)' },
            'donc':   { cls: 'link-donc',   txt: '🔗 DONC',     tip: 'Cette scène provoque la suivante (cliquer pour changer)' },
            'mais':   { cls: 'link-mais',   txt: '⚡ MAIS',     tip: 'Cette scène contrarie ou renverse la suivante (cliquer pour changer)' },
            'etpuis': { cls: 'link-etpuis', txt: '⚠️ ET PUIS',  tip: 'Lien narratif faible à transformer en DONC ou MAIS (cliquer pour changer)' }
        }[t] || { cls: '', txt: '🔗 Lien', tip: '' };
        return `<button type="button" class="link-pill ${meta.cls}" onclick="event.stopPropagation(); cycleSceneLinkType(${stepId}, ${sc.id})" title="${meta.tip}">${meta.txt}</button>`;
    }

    function cycleSceneLinkType(stepId, sceneId) {
        const sc = (appState.scenes[stepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        const order = ['', 'donc', 'mais', 'etpuis'];
        const next = order[(order.indexOf(sc.linkType || '') + 1) % order.length];
        sc.linkType = next;
        saveData();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (wsActiveSceneId === sceneId && typeof renderWsInspector === 'function') renderWsInspector();
    }

    // --- 4. VARIANTES DE SCÈNE (VERSION A / VERSION B) ---
    function renderWsVariantControlHtml(sc) {
        if (!sc) return '';
        if (!sc.altVariant) {
            return `<button type="button" class="btn-mini" style="border-color:rgba(168,85,247,0.5); color:#e9d5ff;" onclick="wsCreateSceneVariant(${wsActiveStepId}, ${sc.id})" title="Créer une Version B alternative de cette scène sans perdre la Version A">🔀 + Variante</button>`;
        }
        const cur = sc.altVariant.active || 'A';
        return `<span class="ws-variant-pill" title="Basculer entre Version A et Version B de cette scène">
            <button type="button" class="ws-variant-btn ${cur === 'A' ? 'active' : ''}" onclick="wsSwitchSceneVariant(${wsActiveStepId}, ${sc.id}, 'A')">Ver. A</button>
            <button type="button" class="ws-variant-btn ${cur === 'B' ? 'active' : ''}" onclick="wsSwitchSceneVariant(${wsActiveStepId}, ${sc.id}, 'B')">Ver. B</button>
            <button type="button" class="ws-variant-btn" style="color:#fca5a5;" onclick="wsDiscardInactiveVariant(${wsActiveStepId}, ${sc.id})" title="Supprimer la version non active et garder uniquement celle-ci">✕</button>
        </span>`;
    }

    function wsCreateSceneVariant(stepId, sceneId) {
        const sc = (appState.scenes[stepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (wsSubView === 'script' && wsActiveSceneId === sceneId) wsCommitBlocksToActiveScene(false);
        sc.altVariant = {
            active: 'B',
            saved: {
                heading: sc.heading || '',
                synopsis: sc.synopsis || '',
                dialogue: sc.dialogue || '',
                conflict: sc.conflict || '',
                soundAmbience: sc.soundAmbience || ''
            }
        };
        saveData();
        renderWsScriptSheet();
        showToast("🔀 Variante B créée (copie de A). Modifiez librement, votre Version A reste protégée !");
    }

    function wsEnsureAndSwitchToVariantB(stepId, sceneId, extraTwistText = '') {
        const sc = (appState.scenes[stepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (wsSubView === 'script' && wsActiveSceneId === sceneId) wsCommitBlocksToActiveScene(false);
        if (!sc.altVariant) {
            sc.altVariant = {
                active: 'B',
                saved: {
                    heading: sc.heading || '',
                    synopsis: sc.synopsis || '',
                    dialogue: sc.dialogue || '',
                    conflict: sc.conflict || '',
                    soundAmbience: sc.soundAmbience || ''
                }
            };
        } else if (sc.altVariant.active !== 'B') {
            wsSwitchSceneVariant(stepId, sceneId, 'B');
        }
        if (extraTwistText) {
            sc.synopsis = ((sc.synopsis || '').trim() ? sc.synopsis.trim() + '\n\n' : '') + `[Variante B] ${extraTwistText}`;
            saveData();
        }
        if (wsSubView === 'script') renderWsScriptSheet();
        showToast("🔀 Variante B ouverte avec la nouvelle piste !");
    }

    function wsSwitchSceneVariant(stepId, sceneId, target) {
        const sc = (appState.scenes[stepId] || []).find(s => s.id === sceneId);
        if (!sc || !sc.altVariant || sc.altVariant.active === target) return;
        if (wsSubView === 'script' && wsActiveSceneId === sceneId) wsCommitBlocksToActiveScene(false);
        const currentSnapshot = {
            heading: sc.heading || '',
            synopsis: sc.synopsis || '',
            dialogue: sc.dialogue || '',
            conflict: sc.conflict || '',
            soundAmbience: sc.soundAmbience || ''
        };
        const incoming = sc.altVariant.saved || currentSnapshot;
        sc.heading = incoming.heading;
        sc.synopsis = incoming.synopsis;
        sc.dialogue = incoming.dialogue;
        sc.conflict = incoming.conflict;
        sc.soundAmbience = incoming.soundAmbience;
        sc.altVariant.saved = currentSnapshot;
        sc.altVariant.active = target;
        saveData();
        renderWsScriptSheet();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        showToast(`🔀 Basculé sur la Version ${target}`);
    }

    function wsDiscardInactiveVariant(stepId, sceneId) {
        const sc = (appState.scenes[stepId] || []).find(s => s.id === sceneId);
        if (!sc || !sc.altVariant) return;
        const other = sc.altVariant.active === 'A' ? 'B' : 'A';
        if (!confirm(`Garder uniquement la Version ${sc.altVariant.active} et supprimer définitivement la Version ${other} ?`)) return;
        delete sc.altVariant;
        saveData();
        renderWsScriptSheet();
        showToast(`✅ Version ${other} supprimée.`);
    }

    // --- 5. SUIVI DES PROMESSES & PAYOFFS (FUSILS DE TCHEKHOV) ---
    function renderChekhovTracker() {
        const box = document.getElementById('chekhovTrackerContainer');
        const badge = document.getElementById('chekhovSummaryBadge');
        if (!box) return;

        const promises = [];
        const stepToAct = id => (id >= 1 && id <= 5) ? 1 : (id >= 6 && id <= 9) ? 2 : (id >= 10 && id <= 12) ? 3 : 0;

        // A. Objets / Artefacts
        (appState.items || []).forEach(it => {
            const linked = typeof getScenesForItem === 'function' ? getScenesForItem(it.id) : [];
            const acts = new Set(linked.map(x => stepToAct(x.stepId)));
            const hasEarly = acts.has(1) || acts.has(2);
            const hasPayoff = acts.has(3);
            if (linked.length === 0) {
                promises.push({ kind: 'item', id: it.id, icon: '🎒', label: it.name, status: 'unplaced', note: "Objet présent dans la Bible mais jamais introduit dans une scène.", paid: false });
            } else if (hasEarly && !hasPayoff) {
                promises.push({ kind: 'item', id: it.id, icon: '🎒', label: it.name, status: 'open', note: `Introduit (${linked.length} scène${linked.length > 1 ? 's' : ''} en Acte I/II), aucun payoff en Acte III.`, paid: false });
            } else if (hasEarly && hasPayoff) {
                promises.push({ kind: 'item', id: it.id, icon: '🎒', label: it.name, status: 'paid', note: `Promesse tenue (${linked.length} scènes, résolu en Acte III).`, paid: true });
            }
        });

        // B. Faits Canoniques
        (appState.canonFacts || []).forEach(f => {
            const linked = typeof getScenesForFact === 'function' ? getScenesForFact(f.id) : [];
            const acts = new Set(linked.map(x => stepToAct(x.stepId)));
            const hasEarly = acts.has(1) || acts.has(2);
            const hasPayoff = acts.has(3);
            if (linked.length === 0) {
                promises.push({ kind: 'fact', id: f.id, icon: '📜', label: f.title, status: 'unplaced', note: "Fait / règle de départ non encore brodé dans une scène.", paid: false });
            } else if (hasEarly && !hasPayoff) {
                promises.push({ kind: 'fact', id: f.id, icon: '📜', label: f.title, status: 'open', note: `Posé en Acte I/II (${linked.length} scène${linked.length > 1 ? 's' : ''}), sans écho en Acte III.`, paid: false });
            } else if (hasEarly && hasPayoff) {
                promises.push({ kind: 'fact', id: f.id, icon: '📜', label: f.title, status: 'paid', note: `Fait exploité jusqu'en Acte III (${linked.length} scènes).`, paid: true });
            }
        });

        // C. Secrets de personnages
        (appState.characters || []).forEach(c => {
            if (!c.secret || !c.secret.trim()) return;
            const earlyScenes = [];
            const lateScenes = [];
            HERO_STEPS.forEach(st => {
                (appState.scenes[st.id] || []).forEach(sc => {
                    if ((sc.characterIds || []).includes(c.id)) {
                        if (st.act <= 2) earlyScenes.push(sc);
                        else lateScenes.push(sc);
                    }
                });
            });
            if (earlyScenes.length > 0 && lateScenes.length === 0) {
                promises.push({ kind: 'secret', id: c.id, icon: '🗝️', label: `Secret de ${c.name}`, status: 'open', note: `« ${c.secret.slice(0, 85)} » — personnage absent de l'Acte III.`, paid: false });
            }
        });

        // D. Liens faibles « ET PUIS »
        let weakLinks = 0;
        Object.keys(appState.scenes || {}).forEach(k => {
            (appState.scenes[k] || []).forEach(sc => { if (sc.linkType === 'etpuis') weakLinks++; });
        });

        const openCount = promises.filter(p => !p.paid).length;
        if (badge) {
            badge.textContent = openCount > 0 ? `${openCount} en suspens` : `✅ Tout est équilibré`;
            badge.style.color = openCount > 0 ? '#fde68a' : '#6ee7b7';
        }

        if (promises.length === 0 && weakLinks === 0) {
            box.innerHTML = `<div class="alert-item alert-ok">✅ Ajoutez des Objets, Faits canoniques ou Secrets de personnages dans la Bible pour suivre automatiquement leurs promesses et résolutions.</div>`;
            return;
        }

        const sorted = [...promises.filter(p => !p.paid), ...promises.filter(p => p.paid)];
        box.innerHTML = (weakLinks > 0 ? `<div class="alert-item alert-warn">⚠️ <strong>${weakLinks} scène(s)</strong> marquée(s) « ET PUIS » sur votre Tableau de Liège : transformez ces transitions en <strong>DONC</strong> ou <strong>MAIS</strong> pour tendre le récit.</div>` : '') +
            sorted.map(p => `
                <div class="chekhov-row ${p.paid ? 'is-paid' : ''}">
                    <div style="flex:1; min-width:200px;">
                        <strong>${p.icon} ${escapeHtml(p.label)}</strong>
                        <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(p.note)}</div>
                    </div>
                    ${p.paid
                        ? `<span class="badge" style="color:#6ee7b7;">✅ Résolu</span>`
                        : `<button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a; white-space:nowrap;" onclick="createChekhovPayoffScene('${p.kind}', ${p.id}, '${p.status}')">${p.status === 'unplaced' ? '+ Introduire (Acte I)' : '+ Scène Payoff (Acte III)'}</button>`
                    }
                </div>
            `).join('');
    }

    function createChekhovPayoffScene(kind, entityId, status) {
        const targetStep = status === 'unplaced' ? 2 : 11;
        if (!Array.isArray(appState.scenes[targetStep])) appState.scenes[targetStep] = [];
        let title = 'NOUVELLE SCÈNE', desc = '';
        const newScene = {
            id: createUID(),
            heading: '',
            synopsis: '',
            dialogue: '',
            soundAmbience: '',
            conflict: '',
            durationSec: 30,
            characterIds: [],
            itemIds: [],
            factIds: [],
            image: '',
            imagePrompt: '',
            videoPrompt: '',
            lockCharStyle: true
        };
        if (kind === 'item') {
            const it = (appState.items || []).find(x => x.id === entityId);
            if (!it) return;
            title = it.name;
            desc = status === 'unplaced' ? `Introduction de l'objet clé : ${it.name}. ${it.notes || ''}` : `Payoff décisif autour de l'objet : ${it.name}. ${it.notes || ''}`;
            newScene.itemIds.push(it.id);
        } else if (kind === 'fact') {
            const f = (appState.canonFacts || []).find(x => x.id === entityId);
            if (!f) return;
            title = f.title;
            desc = status === 'unplaced' ? `Mise en place du fait canonique : ${f.title}. ${f.details || ''}` : `Révélation / résolution du fait canonique : ${f.title}. ${f.details || ''}`;
            newScene.factIds.push(f.id);
        } else if (kind === 'secret') {
            const c = (appState.characters || []).find(x => x.id === entityId);
            if (!c) return;
            title = `RÉVÉLATION — ${c.name}`;
            desc = `Le secret de ${c.name} éclate enfin : ${c.secret}`;
            newScene.characterIds.push(c.id);
        }
        newScene.heading = `INT./EXT. ${title.toUpperCase().slice(0, 48)} - JOUR`;
        newScene.synopsis = desc.trim();
        newScene.conflict = status === 'unplaced' ? `Poser : ${title}` : `Résoudre : ${title}`;
        appState.scenes[targetStep].push(newScene);
        saveData();
        switchView('write');
        wsSelectScene(targetStep, newScene.id, true);
        showToast(`🎯 Scène créée dans l'Étape ${targetStep} !`);
    }

    // Hook renderAnalytics pour alimenter automatiquement le suivi Fusils de Tchekhov
    const _v77PrevRenderAnalytics = renderAnalytics;
    renderAnalytics = function() {
        _v77PrevRenderAnalytics();
        renderChekhovTracker();
    };


    // =========================================================================
    // V77.1 : GLISSER-DÉPOSER DES FAITS DE DÉPART (LIÈGE, CLASSEUR & RÉORDRE)
    // =========================================================================
    let wsDragFactId = null;
    let wsCorkFactsShowAll = false;
    let wsCorkFactsCollapsed = false;

    function wsFactDragStart(e, factId) {
        wsDragFactId = factId;
        wsDragCardPayload = null;
        if (e.currentTarget) e.currentTarget.classList.add('dragging');
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'copyMove';
            try { e.dataTransfer.setData('text/plain', 'fact:' + factId); } catch (_) {}
        }
    }

    function wsFactDragEnd(e) {
        if (e.currentTarget) e.currentTarget.classList.remove('dragging');
        wsDragFactId = null;
        document.querySelectorAll('.drag-over, .drag-over-fact').forEach(el => {
            el.classList.remove('drag-over', 'drag-over-fact');
        });
    }

    function fbCardDragOver(e, el) {
        if (wsDragFactId === null) return;
        e.preventDefault();
        if (el) el.classList.add('drag-over-fact');
    }

    function fbCardDropReorder(e, targetFactId, el) {
        e.preventDefault();
        if (el) el.classList.remove('drag-over-fact');
        if (wsDragFactId === null || wsDragFactId === targetFactId) return;
        const list = appState.canonFacts || [];
        const fromIdx = list.findIndex(x => x.id === wsDragFactId);
        const toIdx = list.findIndex(x => x.id === targetFactId);
        wsDragFactId = null;
        if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return;
        const [moved] = list.splice(fromIdx, 1);
        list.splice(toIdx, 0, moved);
        saveData();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        renderWsFactsBoard();
        renderWsCorkFactsDock();
        showToast("↕️ Ordre des faits mis à jour.");
    }

    function wsDropFactOntoStep(factId, toStepId, openScript = false) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        const stepId = Number(toStepId);
        if (!Array.isArray(appState.scenes[stepId])) appState.scenes[stepId] = [];
        const newScene = {
            id: createUID(),
            heading: `INT./EXT. ${String(f.title || 'NOUVELLE SCÈNE').toUpperCase().slice(0, 52)} - JOUR`,
            synopsis: f.details ? `${f.title}\n\n${f.details}` : `Scène brodée autour du fait : ${f.title}.`,
            dialogue: "",
            soundAmbience: "",
            conflict: f.title,
            durationSec: 30,
            characterIds: [],
            itemIds: [],
            factIds: [f.id],
            image: "",
            imagePrompt: f.imagePrompt || "",
            videoPrompt: f.videoPrompt || "",
            lockCharStyle: true
        };
        appState.scenes[stepId].push(newScene);
        wsActiveStepId = stepId;
        wsActiveSceneId = newScene.id;
        if (stepId >= 1) appState.currentStepId = stepId;
        saveData();
        renderWsBinder();
        if (openScript) {
            wsSelectScene(stepId, newScene.id, true);
        } else {
            renderWsCorkboard();
            if (wsSubView === 'factsboard') renderWsFactsBoard();
            if (typeof renderWsInspector === 'function') renderWsInspector();
        }
        const label = stepId === 0 ? '📥 Non classé' : `l'Étape ${stepId}`;
        showToast(`🧵 Fait « ${f.title.slice(0, 26)} » brodé en scène dans ${label} !`);
    }

    function wsBinderDropOnStep(e, toStepId, el) {
        e.preventDefault();
        if (el) el.classList.remove('drag-over');
        if (wsDragFactId !== null) {
            const fid = wsDragFactId;
            wsDragFactId = null;
            wsDropFactOntoStep(fid, toStepId, false);
            return;
        }
        if (wsDragCardPayload) {
            wsCorkDropOnStep(e, toStepId, el);
        }
    }

    function renderWsCorkFactsDock() {
        const dock = document.getElementById('wsCorkFactsDock');
        if (!dock) return;
        const allFacts = appState.canonFacts || [];
        if (allFacts.length === 0) {
            dock.classList.add('hidden');
            return;
        }
        dock.classList.remove('hidden');
        const unplaced = allFacts.filter(f => typeof getScenesForFact === 'function' ? getScenesForFact(f.id).length === 0 : true);
        const list = wsCorkFactsShowAll ? allFacts : (unplaced.length > 0 ? unplaced : allFacts);

        dock.innerHTML = `
            <div class="ws-cork-facts-dock-head">
                <div>
                    <strong>🧵 Faits de départ à glisser sur une étape</strong>
                    <span class="badge" style="margin-left:6px; color:${unplaced.length ? '#fde68a' : '#6ee7b7'};">${unplaced.length} à broder / ${allFacts.length}</span>
                </div>
                <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                    ${unplaced.length > 0 && unplaced.length < allFacts.length ? `<button type="button" class="btn-mini" onclick="wsCorkFactsShowAll=!wsCorkFactsShowAll; renderWsCorkFactsDock();">${wsCorkFactsShowAll ? '⏳ À broder seulement' : 'Tout afficher (' + allFacts.length + ')'}</button>` : ''}
                    <button type="button" class="btn-mini" onclick="wsCorkFactsCollapsed=!wsCorkFactsCollapsed; renderWsCorkFactsDock();">${wsCorkFactsCollapsed ? 'Afficher ▾' : 'Replier ▴'}</button>
                </div>
            </div>
            ${wsCorkFactsCollapsed ? '' : `
                <div class="ws-cork-facts-pills">
                    ${list.map(f => {
                        const cnt = typeof getScenesForFact === 'function' ? getScenesForFact(f.id).length : 0;
                        return `<span class="ws-fact-drag-pill ${cnt > 0 ? 'is-woven' : ''}" draggable="true"
                            ondragstart="wsFactDragStart(event, ${f.id})"
                            ondragend="wsFactDragEnd(event)"
                            ondblclick="wsDropFactOntoStep(${f.id}, ${wsActiveStepId || 0}, true)"
                            title="Glissez ce fait sur une étape ci-dessous (ou double-cliquez pour créer la scène)">
                            ${cnt > 0 ? '✅' : '⏳'} ${escapeHtml(f.title)}
                        </span>`;
                    }).join('')}
                </div>
            `}
        `;
    }

    // Étendre wsCorkDropOnStep pour accepter aussi les Faits de départ
    const _v771PrevWsCorkDropOnStep = wsCorkDropOnStep;
    wsCorkDropOnStep = function(e, toStepId, el) {
        if (wsDragFactId !== null) {
            e.preventDefault();
            if (el) el.classList.remove('drag-over');
            const fid = wsDragFactId;
            wsDragFactId = null;
            wsDropFactOntoStep(fid, toStepId, false);
            return;
        }
        _v771PrevWsCorkDropOnStep(e, toStepId, el);
    };

    // Étendre renderWsCorkboard pour toujours synchroniser le dock de faits
    const _v771PrevRenderWsCorkboard = renderWsCorkboard;
    renderWsCorkboard = function() {
        renderWsCorkFactsDock();
        _v771PrevRenderWsCorkboard();
    };


    // =========================================================================
    // V78 : PACK ERGONOMIE PRIORITAIRE
    // (1. Indicateur Enregistré + métrage, 2. Undo/Redo global, 3. Palette Ctrl+K, 4. Inspecteur Accordéon)
    // =========================================================================

    // ---------- 1. INDICATEUR DISCRET « ● ENREGISTRÉ » + MÉTRAGE ESTIMÉ ----------
    function computeEstimatedRuntimeLabel() {
        let totalSec = 0;
        let totalWords = 0;
        Object.keys(appState.scenes || {}).forEach(k => {
            (appState.scenes[k] || []).forEach(sc => {
                totalSec += Number(sc.durationSec) || 0;
                const txt = `${sc.synopsis || ''} ${sc.dialogue || ''}`.trim();
                if (txt) totalWords += txt.split(/\s+/).length;
            });
        });
        const mins = totalSec > 0 ? Math.max(1, Math.round(totalSec / 60)) : (totalWords > 0 ? Math.max(1, Math.round(totalWords / 140)) : 0);
        return mins > 0 ? `~${mins} min` : '';
    }

    function setSaveStatusIndicator(state) {
        const pill = document.getElementById('saveStatusPill');
        const txt = document.getElementById('saveStatusText');
        if (!pill || !txt) return;
        const runtime = computeEstimatedRuntimeLabel();
        if (state === 'saving') {
            pill.classList.add('is-saving');
            txt.textContent = 'Sauvegarde…';
        } else {
            pill.classList.remove('is-saving');
            txt.textContent = runtime ? `Enregistré • ${runtime}` : 'Enregistré';
            const now = new Date();
            const hhmmss = now.toTimeString().slice(0, 8);
            pill.title = `Enregistré localement à ${hhmmss}${runtime ? ' — Durée estimée : ' + runtime : ''}`;
        }
    }

    const _v78PrevSchedulePersist = schedulePersist;
    schedulePersist = function(delay = 400) {
        setSaveStatusIndicator('saving');
        return _v78PrevSchedulePersist(delay);
    };

    const _v78PrevFlushPersist = flushPersist;
    flushPersist = function() {
        const res = _v78PrevFlushPersist();
        if (res && typeof res.then === 'function') {
            return res.then(r => { setSaveStatusIndicator('saved'); return r; });
        }
        setSaveStatusIndicator('saved');
        return res;
    };

    // ---------- 2. HISTORIQUE ANNULER / RÉTABLIR GLOBAL (CTRL+Z / CTRL+Y) ----------
    const HJ_MAX_UNDO = 30;
    let hjUndoStack = [];
    let hjRedoStack = [];
    let hjLastSnapshotStr = '';
    let hjIsRestoringHistory = false;
    let hjHistoryDebounce = null;

    function hjSerializeForHistory() {
        try { return JSON.stringify(appState); } catch (e) { return ''; }
    }

    function updateUndoRedoButtons() {
        const uBtn = document.getElementById('btnGlobalUndo');
        const rBtn = document.getElementById('btnGlobalRedo');
        if (uBtn) {
            uBtn.disabled = hjUndoStack.length === 0;
            uBtn.title = hjUndoStack.length ? `Annuler (${hjUndoStack.length} état${hjUndoStack.length > 1 ? 's' : ''}) — Ctrl+Z hors saisie` : 'Rien à annuler';
        }
        if (rBtn) {
            rBtn.disabled = hjRedoStack.length === 0;
            rBtn.title = hjRedoStack.length ? `Rétablir (${hjRedoStack.length} état${hjRedoStack.length > 1 ? 's' : ''}) — Ctrl+Y` : 'Rien à rétablir';
        }
    }

    function recordHistorySnapshot(immediate = false) {
        if (hjIsRestoringHistory) return;
        const doPush = () => {
            const snap = hjSerializeForHistory();
            if (!snap || snap === hjLastSnapshotStr) return;
            if (hjLastSnapshotStr) {
                hjUndoStack.push(hjLastSnapshotStr);
                if (hjUndoStack.length > HJ_MAX_UNDO) hjUndoStack.shift();
                hjRedoStack = [];
            }
            hjLastSnapshotStr = snap;
            updateUndoRedoButtons();
        };
        clearTimeout(hjHistoryDebounce);
        if (immediate) doPush();
        else hjHistoryDebounce = setTimeout(doPush, 450);
    }

    function refreshAllVisibleViewsAfterHistory() {
        const titleEl = document.getElementById('projectTitle');
        if (titleEl) {
            titleEl.value = appState.title || '';
            if (typeof adjustProjectTitleWidth === 'function') adjustProjectTitleWidth();
        }
        const genreEl = document.getElementById('projectGenre');
        if (genreEl && appState.genre) genreEl.value = appState.genre;
        if (typeof renderStepsList === 'function') renderStepsList();
        if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
        if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
        if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        if (!document.getElementById('viewWrite').classList.contains('hidden')) {
            if (typeof renderWsBinder === 'function') renderWsBinder();
            if (wsSubView === 'factsboard' && typeof renderWsFactsBoard === 'function') renderWsFactsBoard();
            if (wsSubView === 'freewrite' && typeof renderWsFreeWrite === 'function') renderWsFreeWrite();
            if (wsSubView === 'script' && typeof renderWsScriptSheet === 'function') renderWsScriptSheet();
            if (wsSubView === 'corkboard' && typeof renderWsCorkboard === 'function') renderWsCorkboard();
            if (wsSubView === 'timeline' && typeof renderWsTimeline === 'function') renderWsTimeline();
            if (typeof renderWsInspector === 'function') renderWsInspector();
        }
        if (!document.getElementById('viewStructure').classList.contains('hidden')) {
            if (typeof renderScenes === 'function') renderScenes();
        }
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) {
            if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
            if (typeof renderLocationEditor === 'function') renderLocationEditor();
            if (typeof renderItemEditor === 'function') renderItemEditor();
            if (typeof renderFactEditor === 'function') renderFactEditor();
        }
        if (!document.getElementById('viewMoodboard').classList.contains('hidden') && typeof renderMoodboard === 'function') renderMoodboard();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden') && typeof renderAnalytics === 'function') renderAnalytics();
    }

    function performGlobalUndo() {
        clearTimeout(hjHistoryDebounce);
        const cur = hjSerializeForHistory();
        if (cur && hjLastSnapshotStr && cur !== hjLastSnapshotStr) {
            hjUndoStack.push(hjLastSnapshotStr);
            hjLastSnapshotStr = cur;
        }
        if (hjUndoStack.length === 0) { showToast("↶ Rien à annuler."); return; }
        const prevSnap = hjUndoStack.pop();
        if (hjLastSnapshotStr) hjRedoStack.push(hjLastSnapshotStr);
        hjIsRestoringHistory = true;
        try {
            appState = JSON.parse(prevSnap);
            hjLastSnapshotStr = prevSnap;
            schedulePersist(150);
            refreshAllVisibleViewsAfterHistory();
            showToast("↶ Action annulée");
        } finally {
            hjIsRestoringHistory = false;
            updateUndoRedoButtons();
        }
    }

    function performGlobalRedo() {
        if (hjRedoStack.length === 0) { showToast("↷ Rien à rétablir."); return; }
        const nextSnap = hjRedoStack.pop();
        if (hjLastSnapshotStr) hjUndoStack.push(hjLastSnapshotStr);
        hjIsRestoringHistory = true;
        try {
            appState = JSON.parse(nextSnap);
            hjLastSnapshotStr = nextSnap;
            schedulePersist(150);
            refreshAllVisibleViewsAfterHistory();
            showToast("↷ Action rétablie");
        } finally {
            hjIsRestoringHistory = false;
            updateUndoRedoButtons();
        }
    }

    const _v78PrevSaveData = saveData;
    saveData = function() {
        const res = _v78PrevSaveData();
        recordHistorySnapshot(false);
        return res;
    };

    // ---------- 3. INSPECTEUR DROIT EN ACCORDÉONS REPLIABLES ----------
    const HJ_INSP_ACC_KEY = 'hj_insp_acc_v78';
    function getInspAccordionState() {
        try {
            const raw = localStorage.getItem(HJ_INSP_ACC_KEY);
            if (raw) return JSON.parse(raw);
        } catch (_) {}
        return { visual: false, drama: true, sound: false, chars: true, items: false, facts: false };
    }
    function setInspAccordionState(st) {
        try { localStorage.setItem(HJ_INSP_ACC_KEY, JSON.stringify(st)); } catch (_) {}
    }

    function toggleInspectorAccordion(key, cardEl) {
        const st = getInspAccordionState();
        const isCollapsed = cardEl.classList.toggle('collapsed');
        st[key] = !isCollapsed;
        setInspAccordionState(st);
    }

    function toggleAllInspectorAccordions() {
        const cards = [...document.querySelectorAll('#wsInspectorBody .ws-insp-card.is-accordion')];
        if (!cards.length) return;
        const anyCollapsed = cards.some(c => c.classList.contains('collapsed'));
        const st = getInspAccordionState();
        cards.forEach(c => {
            const k = c.dataset.accKey;
            c.classList.toggle('collapsed', !anyCollapsed);
            if (k) st[k] = anyCollapsed;
        });
        setInspAccordionState(st);
    }

    const _v78PrevRenderWsInspector = renderWsInspector;
    renderWsInspector = function() {
        _v78PrevRenderWsInspector();
        const body = document.getElementById('wsInspectorBody');
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!body || !sc) return;

        const accState = getInspAccordionState();
        const cards = [...body.querySelectorAll(':scope > .ws-insp-card')];
        cards.forEach(card => {
            const titleEl = card.querySelector(':scope > .ws-insp-title');
            if (!titleEl) return;
            const rawTxt = titleEl.textContent || '';
            let key = 'other', countTxt = '', hasItems = false;
            if (rawTxt.includes('Visuel')) {
                key = 'visual';
                const eff = typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image;
                hasItems = !!eff;
                countTxt = hasItems ? '✓' : '0';
            } else if (rawTxt.includes('Dramaturgie')) {
                key = 'drama';
                hasItems = !!(sc.conflict || sc.locationId);
                countTxt = wsActiveStepId === 0 ? 'Vrac' : `Ét. ${wsActiveStepId}`;
            } else if (rawTxt.includes('Son')) {
                key = 'sound';
                hasItems = !!(sc.soundAmbience || (sc.music && sc.music.title));
                countTxt = hasItems ? '✓' : '—';
            } else if (rawTxt.includes('Personnages')) {
                key = 'chars';
                const n = (sc.characterIds || []).length;
                hasItems = n > 0;
                countTxt = String(n);
            } else if (rawTxt.includes('Objets')) {
                key = 'items';
                const n = (sc.itemIds || []).length;
                hasItems = n > 0;
                countTxt = String(n);
            } else if (rawTxt.includes('Faits')) {
                key = 'facts';
                const n = (sc.factIds || []).length;
                hasItems = n > 0;
                countTxt = String(n);
            }

            const accBody = document.createElement('div');
            accBody.className = 'ws-insp-acc-body';
            while (titleEl.nextSibling) {
                accBody.appendChild(titleEl.nextSibling);
            }
            card.appendChild(accBody);
            card.classList.add('is-accordion');
            card.dataset.accKey = key;
            if (accState[key] === false) card.classList.add('collapsed');

            const firstSpan = titleEl.querySelector('span');
            if (firstSpan) {
                const labelText = firstSpan.textContent;
                firstSpan.className = 'ws-insp-acc-left';
                firstSpan.innerHTML = `<span class="ws-insp-chevron">▾</span><span>${escapeHtml(labelText)}</span><span class="ws-insp-count-badge ${hasItems ? 'has-items' : ''}">${escapeHtml(countTxt)}</span>`;
            }

            titleEl.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                toggleInspectorAccordion(key, card);
            });
        });
    };

    // ---------- 4. PALETTE DE COMMANDES & RECHERCHE GLOBALE (CTRL+K) ----------
    let cmdkItems = [];
    let cmdkActiveIdx = 0;

    function openCommandPalette() {
        const modal = document.getElementById('cmdPaletteModal');
        const inp = document.getElementById('cmdPaletteInput');
        if (!modal || !inp) return;
        modal.classList.remove('hidden');
        inp.value = '';
        cmdkActiveIdx = 0;
        renderCommandPaletteResults();
        setTimeout(() => inp.focus(), 25);
    }

    function closeCommandPalette() {
        const modal = document.getElementById('cmdPaletteModal');
        if (modal) modal.classList.add('hidden');
    }

    function buildCommandPaletteCatalog() {
        const list = [];

        const actions = [
            { group: '⚡ Actions & Vues', icon: '🧵', title: 'Ouvrir Faits de départ (Broder)', sub: 'Mode Écriture', run: () => { switchView('write'); setWsSubView('factsboard'); } },
            { group: '⚡ Actions & Vues', icon: '🗒️', title: 'Ouvrir Feuille Blanche', sub: 'Écriture libre', run: () => { switchView('write'); setWsSubView('freewrite'); } },
            { group: '⚡ Actions & Vues', icon: '📄', title: 'Ouvrir Feuille Scénario', sub: 'Mode Écriture', run: () => { switchView('write'); setWsSubView('script'); } },
            { group: '⚡ Actions & Vues', icon: '📌', title: 'Ouvrir Tableau de Liège', sub: 'Glisser-déposer', run: () => { switchView('write'); setWsSubView('corkboard'); } },
            { group: '⚡ Actions & Vues', icon: '📊', title: 'Ouvrir Frise (Plottr)', sub: 'Personnages × 12 étapes', run: () => { switchView('write'); setWsSubView('timeline'); } },
            { group: '⚡ Actions & Vues', icon: '➕', title: 'Nouvelle scène dans l\'étape active', sub: 'Créer scène', run: () => { switchView('write'); wsAddSceneInStep(appState.currentStepId || 1); } },
            { group: '⚡ Actions & Vues', icon: '⚡', title: 'Débloqueur « Et si… ? »', sub: 'Coach & Idées', run: () => openWhatIfForActiveScene('whatif') },
            { group: '⚡ Actions & Vues', icon: '⚔️', title: 'Préparer un Conflit à Deux', sub: 'Coach & Idées', run: () => openWhatIfForActiveScene('conflict') },
            { group: '⚡ Actions & Vues', icon: '🎯', title: 'Suivi Promesses & Fusils de Tchekhov', sub: 'Diagnostic & Rythme', run: () => switchView('analytics') },
            { group: '⚡ Actions & Vues', icon: '▶️', title: 'Lancer l\'Animatique 16:9', sub: 'Diaporama + Voix + Musique', run: () => openAnimaticPlayer() },
            { group: '⚡ Actions & Vues', icon: '💬', title: 'Ouvrir le Studio Dialogue', sub: 'Atelier répliques A↔B', run: () => openDialogueStudio() },
            { group: '⚡ Actions & Vues', icon: '🎥', title: 'Ouvrir le Studio 3D / Image Fixe', sub: 'Cadrage cinéma', run: () => openShot3DStudio() },
            { group: '⚡ Actions & Vues', icon: '🧙', title: 'Ouvrir Studio Personnage', sub: 'Créateur par listes', run: () => openCharStudioModal() },
            { group: '⚡ Actions & Vues', icon: '🎨', title: 'Ouvrir Créateur SP-Studio', sub: 'Avatar par calques', run: () => openSpStudioModal() },
            { group: '⚡ Actions & Vues', icon: '📍', title: 'Ouvrir Studio Lieu Pro', sub: '42 décors & 3D', run: () => openLocStudioModal() },
            { group: '⚡ Actions & Vues', icon: '🎒', title: 'Ouvrir Studio Objet / Artefact', sub: 'Bible Objets', run: () => openItemStudioModal() },
            { group: '⚡ Actions & Vues', icon: '📜', title: 'Ouvrir Studio Faits Canoniques', sub: 'Règles d\'univers', run: () => openFactStudioModal() },
            { group: '⚡ Actions & Vues', icon: '✨', title: 'Ouvrir Studio Prompts IA', sub: 'Image & Vidéo', run: () => openPromptStudioModal() },
            { group: '⚡ Actions & Vues', icon: '📜', title: 'Lire le Script Pur', sub: 'Actions & Dialogues', run: () => openScriptPurModal() },
            { group: '⚡ Actions & Vues', icon: '⬇️', title: 'Exporter le scénario en Markdown (.md)', sub: 'Export complet', run: () => exportMarkdown() },
            { group: '⚡ Actions & Vues', icon: '💾', title: 'Sauvegarder le projet (.json)', sub: 'Fichier local', run: () => exportProjectJSON() },
            { group: '⚡ Actions & Vues', icon: '↶', title: 'Annuler la dernière action', sub: 'Ctrl+Z', run: () => performGlobalUndo() },
            { group: '⚡ Actions & Vues', icon: '↷', title: 'Rétablir l\'action annulée', sub: 'Ctrl+Y', run: () => performGlobalRedo() }
        ];
        actions.forEach(a => list.push(a));

        const addStepScenes = (stepId, label) => {
            (appState.scenes[stepId] || []).forEach(sc => {
                list.push({
                    group: '🎬 Scènes',
                    icon: '🎬',
                    title: sc.heading || 'Scène sans titre',
                    sub: `${label}${sc.conflict ? ' • ' + sc.conflict.slice(0, 34) : ''}`,
                    searchExtra: `${sc.synopsis || ''} ${sc.dialogue || ''}`,
                    run: () => { switchView('write'); wsSelectScene(stepId, sc.id, true); }
                });
            });
        };
        addStepScenes(0, '📥 Non classé');
        HERO_STEPS.forEach(st => addStepScenes(st.id, `Ét. ${st.id}`));

        (appState.characters || []).forEach(c => {
            list.push({
                group: '👤 Personnages',
                icon: '👤',
                title: c.name || 'Personnage',
                sub: c.archetype || 'Fiche Bible',
                searchExtra: `${c.want || ''} ${c.secret || ''}`,
                run: () => {
                    appState.selectedCharId = c.id;
                    switchView('characters');
                    if (typeof setBibleSection === 'function') setBibleSection('characters');
                    renderCharactersSidebar();
                    renderCharacterEditor();
                }
            });
        });

        (appState.locations || []).forEach(l => {
            list.push({
                group: '📍 Lieux',
                icon: '📍',
                title: `${l.prefix || 'INT.'} ${l.name || 'Lieu'}`,
                sub: l.narrativeRole || 'Décor Bible',
                searchExtra: l.description || '',
                run: () => {
                    appState.selectedLocId = l.id;
                    switchView('characters');
                    if (typeof setBibleSection === 'function') setBibleSection('locations');
                    renderLocationsSidebar();
                    renderLocationEditor();
                }
            });
        });

        (appState.items || []).forEach(it => {
            list.push({
                group: '🎒 Objets / Artefacts',
                icon: '🎒',
                title: it.name || 'Objet',
                sub: `${it.category || 'Objet'} • ${it.status || 'Intact'}`,
                searchExtra: it.notes || '',
                run: () => jumpToBibleItem(it.id)
            });
        });

        (appState.canonFacts || []).forEach(f => {
            list.push({
                group: '📜 Faits Canoniques',
                icon: '📜',
                title: f.title || 'Fait',
                sub: f.category || "Règle de l'univers",
                searchExtra: f.details || '',
                run: () => jumpToBibleFact(f.id)
            });
        });

        return list;
    }

    function renderCommandPaletteResults() {
        const inp = document.getElementById('cmdPaletteInput');
        const resEl = document.getElementById('cmdPaletteResults');
        const cntEl = document.getElementById('cmdPaletteCount');
        if (!resEl) return;
        const q = normName((inp?.value || '').trim());
        const catalog = buildCommandPaletteCatalog();

        let matches;
        if (!q) {
            matches = [
                ...catalog.filter(x => x.group === '⚡ Actions & Vues').slice(0, 9),
                ...catalog.filter(x => x.group === '🎬 Scènes').slice(0, 5),
                ...catalog.filter(x => x.group === '👤 Personnages').slice(0, 4)
            ];
        } else {
            const tokens = q.split(/\s+/).filter(Boolean);
            matches = catalog.filter(item => {
                const hay = normName(`${item.title} ${item.sub || ''} ${item.group} ${item.searchExtra || ''}`);
                return tokens.every(t => hay.includes(t));
            }).slice(0, 28);
        }

        cmdkItems = matches;
        if (cmdkActiveIdx >= cmdkItems.length) cmdkActiveIdx = 0;
        if (cntEl) cntEl.textContent = `${cmdkItems.length} résultat${cmdkItems.length > 1 ? 's' : ''}`;

        if (cmdkItems.length === 0) {
            resEl.innerHTML = `<div style="padding:24px; text-align:center; color:var(--text-muted); font-size:0.86rem;">Aucun élément trouvé pour « ${escapeHtml(inp?.value || '')} ».</div>`;
            return;
        }

        let lastGroup = '';
        resEl.innerHTML = cmdkItems.map((it, idx) => {
            const grpHtml = it.group !== lastGroup ? `<div class="cmdk-group-label">${escapeHtml(it.group)}</div>` : '';
            lastGroup = it.group;
            return `${grpHtml}<div class="cmdk-item ${idx === cmdkActiveIdx ? 'active' : ''}" data-cmdk-idx="${idx}" onmouseenter="cmdkActiveIdx=${idx}; updateCmdkHighlight();" onclick="executeCommandPaletteItem(${idx})">
                <div class="cmdk-item-left">
                    <span>${it.icon}</span>
                    <span class="cmdk-item-title">${escapeHtml(it.title)}</span>
                </div>
                <span class="cmdk-item-sub">${escapeHtml(it.sub || '')}</span>
            </div>`;
        }).join('');
    }

    function updateCmdkHighlight() {
        const resEl = document.getElementById('cmdPaletteResults');
        if (!resEl) return;
        resEl.querySelectorAll('.cmdk-item').forEach(el => {
            const idx = parseInt(el.dataset.cmdkIdx, 10);
            const active = idx === cmdkActiveIdx;
            el.classList.toggle('active', active);
            if (active) el.scrollIntoView({ block: 'nearest' });
        });
    }

    function executeCommandPaletteItem(idx) {
        const item = cmdkItems[idx];
        if (!item) return;
        closeCommandPalette();
        try { item.run(); } catch (e) { console.warn('Erreur commande palette:', e); }
    }

    function handleCommandPaletteKeydown(e) {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (cmdkItems.length) { cmdkActiveIdx = (cmdkActiveIdx + 1) % cmdkItems.length; updateCmdkHighlight(); }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (cmdkItems.length) { cmdkActiveIdx = (cmdkActiveIdx - 1 + cmdkItems.length) % cmdkItems.length; updateCmdkHighlight(); }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (cmdkItems[cmdkActiveIdx]) executeCommandPaletteItem(cmdkActiveIdx);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeCommandPalette();
        }
    }

    // Raccourcis clavier globaux (Ctrl+K, Ctrl+Z / Ctrl+Y hors saisie texte)
    document.addEventListener('keydown', (e) => {
        const mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        const k = String(e.key || '').toLowerCase();

        if (k === 'k' && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            const modal = document.getElementById('cmdPaletteModal');
            if (modal && !modal.classList.contains('hidden')) closeCommandPalette();
            else openCommandPalette();
            return;
        }

        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        const isTyping = tag === 'input' || tag === 'textarea' || (document.activeElement && document.activeElement.isContentEditable);
        if (isTyping && !e.altKey) return;

        if (k === 'z' && !e.shiftKey) {
            e.preventDefault();
            performGlobalUndo();
        } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
            e.preventDefault();
            performGlobalRedo();
        }
    });

    // Initialisation au démarrage
    setTimeout(() => {
        if (typeof appState === 'object') {
            hjLastSnapshotStr = hjSerializeForHistory();
            updateUndoRedoButtons();
            setSaveStatusIndicator('saved');
            if (typeof renderWsInspector === 'function') renderWsInspector();
        }
    }, 460);


    // =========================================================================
    // V78.1 : MODE PLEINE PAGE POUR LA FEUILLE BLANCHE (SANS MENUS)
    // =========================================================================
    function syncFwFullPageStats() {
        const el = document.getElementById('fwFpStats');
        if (!el) return;
        const txt = (document.getElementById('freeDraftTextarea')?.value || '').trim();
        const words = txt ? txt.split(/\s+/).length : 0;
        el.textContent = `${words} mot${words > 1 ? 's' : ''}`;
    }

    function setFwFullPage(enable) {
        if (enable) {
            if (document.getElementById('viewWrite')?.classList.contains('hidden')) {
                switchView('write');
            }
            if (wsSubView !== 'freewrite') {
                setWsSubView('freewrite');
            }
            document.body.classList.add('fw-fullpage');
            syncFwFullPageStats();
            setTimeout(() => {
                const ta = document.getElementById('freeDraftTextarea');
                if (ta) ta.focus();
            }, 40);
        } else {
            document.body.classList.remove('fw-fullpage');
        }
        const btn = document.getElementById('fwFullPageBtn');
        if (btn) btn.textContent = enable ? '↙️ Quitter pleine page' : '⛶ Pleine page';
    }

    function toggleFwFullPage() {
        setFwFullPage(!document.body.classList.contains('fw-fullpage'));
    }

    function toggleFwFullPageWidth() {
        const isWide = document.body.classList.toggle('fw-fullpage-wide');
        const btn = document.getElementById('fwFpWidthBtn');
        if (btn) btn.title = isWide ? 'Revenir à la largeur de lecture confortable' : 'Étendre sur toute la largeur de l\'écran';
    }

    // Quitter automatiquement la pleine page si on change de sous-vue ou d'onglet principal
    const _v781PrevSetWsSubView = setWsSubView;
    setWsSubView = function(view, skipCommit = false) {
        if (view !== 'freewrite' && document.body.classList.contains('fw-fullpage')) {
            setFwFullPage(false);
        }
        return _v781PrevSetWsSubView(view, skipCommit);
    };

    const _v781PrevSwitchView = switchView;
    switchView = function(viewName) {
        if (viewName !== 'write' && document.body.classList.contains('fw-fullpage')) {
            setFwFullPage(false);
        }
        return _v781PrevSwitchView(viewName);
    };

    // Mettre à jour le compteur de mots discret pendant la frappe
    const _v781Ta = document.getElementById('freeDraftTextarea');
    if (_v781Ta) {
        _v781Ta.addEventListener('input', syncFwFullPageStats);
    }

    // Ajouter la commande dans la palette Ctrl+K
    if (typeof buildCommandPaletteCatalog === 'function') {
        const _v781PrevBuildCatalog = buildCommandPaletteCatalog;
        buildCommandPaletteCatalog = function() {
            const list = _v781PrevBuildCatalog();
            list.unshift({
                group: '⚡ Actions & Vues',
                icon: '⛶',
                title: 'Feuille Blanche en pleine page (sans menus)',
                sub: 'Ctrl+Shift+F',
                run: () => setFwFullPage(true)
            });
            return list;
        };
    }

    // Raccourcis : Ctrl+Shift+F pour basculer la pleine page, Échap pour quitter
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && String(e.key || '').toLowerCase() === 'f') {
            e.preventDefault();
            toggleFwFullPage();
            return;
        }
        if (e.key === 'Escape' && document.body.classList.contains('fw-fullpage')) {
            const openModal = document.querySelector('.modal-overlay:not(.hidden), .cmdk-overlay:not(.hidden)');
            if (!openModal) {
                e.preventDefault();
                setFwFullPage(false);
            }
        }
    });


    // =========================================================================
    // V78.2 : BASCULE JOUR / NUIT (PAPIER CLAIR) EN FEUILLE BLANCHE PLEINE PAGE
    // =========================================================================
    const HJ_FW_LIGHT_KEY = 'hj_fw_light_v782';

    function applyFwFullPageTheme(isLight, persist = true) {
        document.body.classList.toggle('fw-paper-light', !!isLight);
        const btn = document.getElementById('fwFpThemeBtn');
        if (btn) {
            btn.textContent = isLight ? '🌙 Nuit' : '☀️ Jour';
            btn.title = isLight ? 'Revenir en mode Nuit (fond sombre)' : 'Passer en mode Jour (fond papier clair)';
        }
        if (persist) {
            try { localStorage.setItem(HJ_FW_LIGHT_KEY, isLight ? '1' : '0'); } catch (_) {}
        }
    }

    function toggleFwFullPageTheme() {
        const nextLight = !document.body.classList.contains('fw-paper-light');
        applyFwFullPageTheme(nextLight, true);
    }

    // Restaure le thème Jour/Nuit mémorisé
    try {
        if (localStorage.getItem(HJ_FW_LIGHT_KEY) === '1') {
            applyFwFullPageTheme(true, false);
        }
    } catch (_) {}

    // Ajoute le raccourci Jour/Nuit dans la palette Ctrl+K
    if (typeof buildCommandPaletteCatalog === 'function') {
        const _v782PrevBuildCatalog = buildCommandPaletteCatalog;
        buildCommandPaletteCatalog = function() {
            const list = _v782PrevBuildCatalog();
            list.splice(1, 0, {
                group: '⚡ Actions & Vues',
                icon: '☀️',
                title: 'Feuille Blanche Pleine Page — Basculer Jour / Nuit (Papier clair)',
                sub: 'Thème papier',
                run: () => {
                    if (!document.body.classList.contains('fw-fullpage')) setFwFullPage(true);
                    toggleFwFullPageTheme();
                }
            });
            return list;
        };
    }

