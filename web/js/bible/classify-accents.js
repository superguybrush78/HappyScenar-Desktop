// HappyScenar — bible/classify-accents.js : Correctif classement personnage/lieu & accents français (ex-08a §4)
    // =========================================================================
    // V70.3 : CORRECTIF COMPLET CLASSEMENT PERSONNAGE / LIEU & ACCENTS FRANÇAIS
    // =========================================================================
    function fwEscapeRegex(s) {
        return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // Unicode-safe French word matching (works with É, é, è, à, ç, ô, î, etc.)
    function fwFindWordMatches(text, term) {
        const res = [];
        const clean = String(term || '').trim();
        if (!text || clean.length < 2) return res;
        const re = new RegExp('(^|[^A-Za-zÀ-ÖØ-öø-ÿ0-9_])(' + fwEscapeRegex(clean) + ')(?![A-Za-zÀ-ÖØ-öø-ÿ0-9_])', 'gi');
        let m;
        while ((m = re.exec(text)) !== null) {
            const start = m.index + m[1].length;
            const end = start + m[2].length;
            res.push({ start, end });
            if (m[0].length === 0) re.lastIndex++;
        }
        return res;
    }

    // Null-safe & accent-safe live recognition
    fwComputeLiveRecognition = function(text) {
        const raw = String(text || '');
        const lower = raw.toLowerCase();
        const matchedChars = [];
        const matchedLocs = [];
        const matchedItems = [];
        const matchedFacts = [];
        const matchedScenes = [];

        (appState.characters || []).forEach(c => {
            if (!c) return;
            const full = String(c.name || '').trim();
            if (full.length < 2) return;
            const first = full.split(/\s+/)[0];
            const terms = Array.from(new Set([full, first].filter(t => t && t.length >= 2)));
            const hit = terms.some(t => fwFindWordMatches(raw, t).length > 0);
            if (hit) matchedChars.push({ char: c, terms });
        });

        (appState.locations || []).forEach(l => {
            if (!l) return;
            const name = String(l.name || '').trim();
            if (name.length >= 2 && fwFindWordMatches(raw, name).length > 0) {
                matchedLocs.push({ loc: l, term: name });
            }
        });

        (appState.items || []).forEach(it => {
            if (!it) return;
            const name = String(it.name || '').trim();
            if (name.length >= 2 && fwFindWordMatches(raw, name).length > 0) {
                matchedItems.push({ item: it, term: name });
            }
        });

        (appState.canonFacts || []).forEach(f => {
            if (!f) return;
            const title = String(f.title || '').trim();
            if (title.length >= 2) {
                const probe = title.replace(/…$/, '').trim();
                if (probe.length >= 2 && (fwFindWordMatches(raw, probe).length > 0 || (probe.length >= 12 && lower.includes(probe.slice(0, 42).toLowerCase())))) {
                    matchedFacts.push({ fact: f, term: probe });
                }
            }
        });

        wsGetAllScenesFlat().forEach(({ step, scene }) => {
            if (!scene) return;
            const snip = String(scene.synopsis || scene.dialogue || '').trim().split(/\r?\n/)[0].trim();
            if (snip.length >= 16 && lower.includes(snip.slice(0, 48).toLowerCase())) {
                matchedScenes.push({ stepId: step.id, scene, snippet: snip.slice(0, 48) });
            }
        });

        const knownLower = new Set([
            ...(appState.characters || []).filter(Boolean).flatMap(c => {
                const n = String(c.name || '').trim().toLowerCase();
                return n ? [n, n.split(/\s+/)[0]] : [];
            }),
            ...(appState.locations || []).filter(Boolean).map(l => String(l.name || '').trim().toLowerCase()).filter(Boolean),
            ...(appState.items || []).filter(Boolean).map(it => String(it.name || '').trim().toLowerCase()).filter(Boolean),
            ...(appState.canonFacts || []).filter(Boolean).map(f => String(f.title || '').trim().toLowerCase()).filter(Boolean)
        ]);
        const STOP = new Set(['le','la','les','un','une','des','du','de','au','aux','et','ou','mais','je','tu','il','elle','on','nous','vous','ils','elles','dans','sur','avec','sans','pour','par','int','ext','jour','nuit','soir','matin','scène','acte','étape','voix','off']);
        const candMap = new Map();
        raw.split(/\r?\n/).forEach(line => {
            const m = line.trim().match(/^@?([A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'\-]{2,22})\s*(?:\([^)]+\))?\s*:/);
            if (m && !knownLower.has(m[1].toLowerCase()) && !STOP.has(m[1].toLowerCase())) {
                candMap.set(m[1].toLowerCase(), m[1]);
            }
        });
        const uncataloguedChars = Array.from(candMap.values()).slice(0, 6);

        return { matchedChars, matchedLocs, matchedItems, matchedFacts, matchedScenes, uncataloguedChars };
    };

    // Accent-safe highlight backdrop (never hides textarea text!)
    updateFwHighlightBackdrop = function() {
        const ta = document.getElementById('freeDraftTextarea');
        const bd = document.getElementById('fwHighlightBackdrop');
        if (!ta || !bd) return;
        const text = ta.value || '';
        const rec = fwComputeLiveRecognition(text);

        const pill = document.getElementById('fwRecSummaryPill');
        if (pill) {
            const cN = rec.matchedChars.length, lN = rec.matchedLocs.length;
            const iN = (rec.matchedItems || []).length, fN = (rec.matchedFacts || []).length;
            const sN = rec.matchedScenes.length, uN = rec.uncataloguedChars.length;
            pill.textContent = `✅ Reconnus : ${cN} perso${cN > 1 ? 's' : ''} • ${lN} lieu${lN > 1 ? 'x' : ''}${iN > 0 ? ' • ' + iN + ' objet' + (iN > 1 ? 's' : '') : ''}${fN > 0 ? ' • ' + fN + ' fait' + (fN > 1 ? 's' : '') : ''}${sN > 0 ? ' • ' + sN + ' scène' + (sN > 1 ? 's' : '') : ''}${uN > 0 ? ' • ⚠️ ' + uN + ' à classer' : ''}`;
        }
        if (fwRecDrawerOpen) renderFwRecDrawer(rec);

        const spans = [];
        rec.matchedChars.forEach(({ terms }) => {
            terms.forEach(t => {
                fwFindWordMatches(text, t).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-char', prio: 5 }));
            });
        });
        rec.matchedLocs.forEach(({ term }) => {
            fwFindWordMatches(text, term).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-loc', prio: 4 }));
        });
        (rec.matchedItems || []).forEach(({ term }) => {
            fwFindWordMatches(text, term).forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-item', prio: 3 }));
        });
        (rec.matchedFacts || []).forEach(({ term }) => {
            const wordHits = fwFindWordMatches(text, term);
            if (wordHits.length > 0) {
                wordHits.forEach(pos => spans.push({ start: pos.start, end: pos.end, cls: 'fw-hl-fact', prio: 2 }));
            } else if (term.length >= 12) {
                const idx = text.toLowerCase().indexOf(term.slice(0, 42).toLowerCase());
                if (idx !== -1) spans.push({ start: idx, end: idx + Math.min(term.length, text.length - idx), cls: 'fw-hl-fact', prio: 2 });
            }
        });
        rec.matchedScenes.forEach(({ snippet }) => {
            const idx = text.toLowerCase().indexOf(snippet.toLowerCase());
            if (idx !== -1) spans.push({ start: idx, end: idx + snippet.length, cls: 'fw-hl-scene', prio: 1 });
        });

        spans.sort((a, b) => a.start - b.start || b.prio - a.prio || (b.end - b.start) - (a.end - a.start));
        const cleanSpans = [];
        let cursor = 0;
        spans.forEach(sp => {
            if (sp.start >= cursor) {
                cleanSpans.push(sp);
                cursor = sp.end;
            }
        });

        let out = '';
        let pos = 0;
        cleanSpans.forEach(sp => {
            if (sp.start > pos) out += escapeHtml(text.slice(pos, sp.start));
            out += `<span class="${sp.cls}">${escapeHtml(text.slice(sp.start, sp.end))}</span>`;
            pos = sp.end;
        });
        if (pos < text.length) out += escapeHtml(text.slice(pos));
        if (text.endsWith('\n')) out += ' ';
        bd.innerHTML = out;
        bd.scrollTop = ta.scrollTop;
    };

    // Null-safe status UI sync
    fwSyncSelectionStatusUI = function(selText) {
        const sel = String(selText || '').trim();
        const prev = document.getElementById('fwInlineSelPreview');
        if (prev) {
            prev.textContent = sel
                ? `Sélection : « ${sel.length > 34 ? sel.slice(0, 34) + '…' : sel} »`
                : '🖱️ Surlignez un mot ou passage pour le classer :';
        }
        const low = sel.toLowerCase();
        const foundChar = sel ? ((appState.characters || []).find(c => {
            const n = String(c && c.name || '').trim().toLowerCase();
            return n && (n === low || n.split(/\s+/)[0] === low);
        }) || null) : null;
        const foundLoc = sel ? ((appState.locations || []).find(l => {
            const n = String(l && l.name || '').trim().toLowerCase();
            const p = String(l && l.prefix || 'INT.').trim().toLowerCase();
            return n && (n === low || `${p} ${n}` === low);
        }) || null) : null;
        const foundItem = sel ? ((appState.items || []).find(it => {
            const n = String(it && it.name || '').trim().toLowerCase();
            return n && n === low;
        }) || null) : null;
        const foundFact = sel ? ((appState.canonFacts || []).find(f => {
            const t = String(f && f.title || '').trim().toLowerCase().replace(/…$/, '');
            const d = String(f && f.details || '').trim().toLowerCase();
            return (t && (t === low || (low.length >= 12 && t.includes(low.slice(0, 42))))) ||
                (d && low.length >= 14 && d.includes(low.slice(0, 48)));
        }) || null) : null;
        const foundSceneObj = (sel && sel.length >= 14) ? (wsGetAllScenesFlat().find(({ scene }) => {
            const combined = `${scene && scene.synopsis || ''} ${scene && scene.dialogue || ''}`.toLowerCase();
            return combined.includes(low.slice(0, 48));
        }) || null) : null;

        fwLastSelectionMatch = { char: foundChar, loc: foundLoc, item: foundItem, fact: foundFact, scene: foundSceneObj };

        ['fwSelBtnChar', 'fwInlineBtnChar'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundChar);
                b.textContent = foundChar ? `✅ Perso (${String(foundChar.name).split(' ')[0]})` : '👤 Personnage';
            }
        });
        ['fwSelBtnLoc', 'fwInlineBtnLoc'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundLoc);
                b.textContent = foundLoc ? '✅ Lieu (Ouvrir)' : (id === 'fwInlineBtnLoc' ? '📍 Lieu' : '📍 Lieu (Bible)');
            }
        });
        ['fwSelBtnItem', 'fwInlineBtnItem'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundItem);
                b.textContent = foundItem ? '✅ Objet (Ouvrir)' : '🎒 Objet';
            }
        });
        ['fwSelBtnFact', 'fwInlineBtnFact'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundFact);
                b.textContent = foundFact ? '✅ Fait (Ouvrir)' : '📜 Fait';
            }
        });
        ['fwSelBtnScene', 'fwInlineBtnScene'].forEach(id => {
            const b = document.getElementById(id);
            if (b) {
                b.classList.toggle('already-known', !!foundSceneObj);
                b.textContent = foundSceneObj ? '✅ Déjà extrait (Voir)' : '🎬 Scène';
            }
        });
    };

    // Bulletproof Character classification with try/catch + clear inline feedback
    fwClassifySelectionAsCharacter = function() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord le nom du personnage dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.char) {
                appState.selectedCharId = fwLastSelectionMatch.char.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('characters');
                showToast(`👤 Fiche de « ${fwLastSelectionMatch.char.name} » ouverte.`);
                return;
            }
            const nameGuess = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 40);
            const res = fwCreateCharacterHelper(nameGuess, "Allié", sel.length > nameGuess.length ? sel : "");
            if (!res) {
                showToast("⚠️ Sélection invalide pour un nom de personnage.");
                return;
            }
            fwRecordExtract('char', res.char.name, res.char.id, 0);
            saveData();
            renderCharactersSidebar();
            renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#6ee7b7; font-weight:700;">✅ Personnage « ${escapeHtml(res.char.name)} » créé !</span>`;
            showToast(res.created ? `✅ Personnage « ${res.char.name} » ajouté à la Bible !` : `👤 « ${res.char.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Personnage :', err);
            showToast('⚠️ Erreur classement Personnage : ' + err.message);
        }
    };

    // Bulletproof Location classification with try/catch + clear inline feedback
    fwClassifySelectionAsLocation = function() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un lieu dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.loc) {
                appState.selectedLocId = fwLastSelectionMatch.loc.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('locations');
                showToast(`📍 Fiche du lieu « ${fwLastSelectionMatch.loc.name} » ouverte.`);
                return;
            }
            const firstLine = sel.split(/\r?\n/)[0].trim();
            const title = firstLine.length <= 50 ? firstLine : firstLine.slice(0, 47) + '…';
            const res = fwCreateLocationHelper(title, sel.length > firstLine.length ? sel : '');
            if (!res) {
                showToast("⚠️ Sélection invalide pour un lieu.");
                return;
            }
            fwRecordExtract('loc', res.loc.name, res.loc.id, 0);
            saveData();
            renderLocationsSidebar();
            renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#67e8f9; font-weight:700;">✅ Lieu « ${escapeHtml(res.loc.name)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `📍 Lieu « ${res.loc.name} » ajouté à la Bible !` : `📍 « ${res.loc.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Lieu :', err);
            showToast('⚠️ Erreur classement Lieu : ' + err.message);
        }
    };

    // Helper & classification : Objet / Artefact (Bible Objets)
    function fwCreateItemHelper(rawName, extraDesc = "") {
        const name = String(rawName || '').replace(/^[-*•\d.)\s]+/, '').trim().slice(0, 60);
        if (!name || name.length < 2) return null;
        if (!Array.isArray(appState.items)) appState.items = [];
        const existing = appState.items.find(it => String(it.name || '').trim().toLowerCase() === name.toLowerCase());
        if (existing) {
            appState.selectedItemId = existing.id;
            return { item: existing, created: false };
        }
        const it = {
            id: createUID(),
            name,
            category: "Artefact / MacGuffin",
            status: "Intact",
            ownerCharId: null,
            originLocId: null,
            significance: "",
            description: String(extraDesc || '').trim(),
            image: "",
            imagePrompt: "",
            videoPrompt: ""
        };
        appState.items.push(it);
        appState.selectedItemId = it.id;
        return { item: it, created: true };
    }

    function fwClassifySelectionAsItem() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un objet ou posez le curseur dessus.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.item) {
                appState.selectedItemId = fwLastSelectionMatch.item.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('items');
                showToast(`🎒 Fiche de l'objet « ${fwLastSelectionMatch.item.name} » ouverte.`);
                return;
            }
            const firstChunk = sel.split(/[\n.,;:!?]/)[0].trim().slice(0, 50);
            const res = fwCreateItemHelper(firstChunk, sel.length > firstChunk.length ? sel : '');
            if (!res) {
                showToast("⚠️ Sélection invalide pour un objet.");
                return;
            }
            fwRecordExtract('item', res.item.name, res.item.id, 0);
            saveData();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#fbbf24; font-weight:700;">✅ Objet « ${escapeHtml(res.item.name)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `🎒 Objet « ${res.item.name} » ajouté à la Bible !` : `🎒 « ${res.item.name} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Objet :', err);
            showToast('⚠️ Erreur classement Objet : ' + err.message);
        }
    }

    // Helper & classification : Fait canonique / Règle d'univers (Bible Faits)
    function fwCreateFactHelper(rawTitle, extraDetails = "") {
        const title = String(rawTitle || '').replace(/^[-*•\d.)\s]+/, '').trim().slice(0, 80);
        if (!title || title.length < 2) return null;
        if (!Array.isArray(appState.canonFacts)) appState.canonFacts = [];
        const existing = appState.canonFacts.find(f => String(f.title || '').trim().toLowerCase() === title.toLowerCase());
        if (existing) {
            appState.selectedFactId = existing.id;
            return { fact: existing, created: false };
        }
        const f = {
            id: createUID(),
            title,
            category: "Règle de l'univers",
            certainty: "Canon établi",
            timeframe: "",
            details: String(extraDetails || '').trim(),
            image: "",
            imagePrompt: "",
            videoPrompt: ""
        };
        appState.canonFacts.push(f);
        appState.selectedFactId = f.id;
        return { fact: f, created: true };
    }

    function fwClassifySelectionAsFact() {
        try {
            const sel = fwGetCurrentSelectedText();
            if (!sel) {
                showToast("⚠️ Surlignez d'abord un fait ou un passage dans le texte.");
                return;
            }
            fwSyncSelectionStatusUI(sel);
            if (fwLastSelectionMatch.fact) {
                appState.selectedFactId = fwLastSelectionMatch.fact.id;
                hideFwSelectionBar();
                switchView('characters');
                setBibleSection('facts');
                showToast(`📜 Fait « ${fwLastSelectionMatch.fact.title} » ouvert dans la Bible.`);
                return;
            }
            const firstLine = sel.split(/\r?\n/)[0].trim();
            const title = firstLine.length <= 64 ? firstLine : firstLine.slice(0, 61) + '…';
            const details = sel.length > title.length ? sel : '';
            const res = fwCreateFactHelper(title, details);
            if (!res) {
                showToast("⚠️ Sélection invalide pour un fait.");
                return;
            }
            fwRecordExtract('fact', res.fact.title, res.fact.id, 0);
            saveData();
            if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
            if (typeof renderWsFactsBoard === 'function') renderWsFactsBoard();
            if (typeof renderFwFactsDrawer === 'function') renderFwFactsDrawer();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            hideFwSelectionBar();
            updateFwHighlightBackdrop();
            fwSyncSelectionStatusUI(sel);
            const prev = document.getElementById('fwInlineSelPreview');
            if (prev) prev.innerHTML = `<span style="color:#d8b4fe; font-weight:700;">✅ Fait « ${escapeHtml(res.fact.title)} » ajouté à la Bible !</span>`;
            showToast(res.created ? `📜 Fait « ${res.fact.title} » ajouté à la Bible !` : `📜 « ${res.fact.title} » existe déjà.`);
        } catch (err) {
            console.error('Erreur classement Fait :', err);
            showToast('⚠️ Erreur classement Fait : ' + err.message);
        }
    }

    // Prevent mouseup on the classification bars from immediately re-opening the floating bar
    const _v702_showFwSelectionBar = showFwSelectionBar;
    showFwSelectionBar = function(clientX, clientY) {
        _v702_showFwSelectionBar(clientX, clientY);
    };

    // Replace window mouseup behavior by guarding clicks inside classification bars
    (function initV703Guard() {
        const ta = document.getElementById('freeDraftTextarea');
        if (!ta) return;
        document.addEventListener('mouseup', (e) => {
            const bar = document.getElementById('fwSelectionBar');
            const inlineBar = document.getElementById('fwInlineClassifyBar');
            if ((bar && bar.contains(e.target)) || (inlineBar && inlineBar.contains(e.target))) {
                return; // Ne pas relancer showFwSelectionBar quand on clique sur un bouton de classement
            }
            if (e.target === ta) {
                setTimeout(() => showFwSelectionBar(e.clientX, e.clientY), 15);
            }
        }, true);
    })();

