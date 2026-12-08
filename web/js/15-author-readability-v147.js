// HappyScenar — 15-author-readability-v147.js : Lisibilité Auteur (Header/Topbar sans débordement, Commutateur Auteur/Prod, Plan allégé & actes repliables, Fil d'Ariane, Inspecteur 2 onglets, Focus serein & Mode Lecture continue)
(function () {
    const READ_TONE_KEY = 'hj_v147_read_tone';
    const READ_SIZE_KEY = 'hj_v147_read_size';
    const READ_BEATS_KEY = 'hj_v147_read_beats';
    const FOCUS_TONE_KEY = 'hj_v147_focus_tone';
    const INSP_TAB_KEY = 'hj_v147_insp_tab';
    const COLLAPSED_ACTS_KEY = 'hj_v147_collapsed_acts';

    const readState = {
        tone: (function () { try { return localStorage.getItem(READ_TONE_KEY) || 'paper'; } catch (_) { return 'paper'; } })(),
        fontSize: (function () { try { return Math.min(22, Math.max(12, Number(localStorage.getItem(READ_SIZE_KEY)) || 15.5)); } catch (_) { return 15.5; } })(),
        showBeats: (function () { try { return localStorage.getItem(READ_BEATS_KEY) !== '0'; } catch (_) { return true; } })()
    };
    let focusTone = (function () { try { return localStorage.getItem(FOCUS_TONE_KEY) || 'night'; } catch (_) { return 'night'; } })();
    let activeInspTab = (function () { try { return localStorage.getItem(INSP_TAB_KEY) || 'story'; } catch (_) { return 'story'; } })();
    let collapsedActs = (function () {
        try { return new Set(JSON.parse(localStorage.getItem(COLLAPSED_ACTS_KEY) || '[]')); } catch (_) { return new Set(); }
    })();

    function esc(s) {
        if (typeof escapeHtml === 'function') return escapeHtml(s);
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function getOrderedSteps() {
        const list = [];
        if (typeof UNCLASSIFIED_STEP !== 'undefined') list.push(UNCLASSIFIED_STEP);
        if (typeof HERO_STEPS !== 'undefined' && Array.isArray(HERO_STEPS)) {
            HERO_STEPS.forEach(st => list.push(st));
        }
        return list;
    }

    function getFlatScenes() {
        const out = [];
        const scenesMap = (typeof appState !== 'undefined' && appState && appState.scenes) || {};
        getOrderedSteps().forEach(st => {
            (scenesMap[st.id] || []).forEach(sc => {
                out.push({ step: st, scene: sc });
            });
        });
        return out;
    }

    // =========================================================================
    // 1. SYNC COMMUTATEUR HEADER AUTEUR / PROD
    // =========================================================================
    function syncHeaderAccessButtons(mode) {
        const isSimple = mode === 'simple';
        const btnA = document.getElementById('hdrAccessAuthorBtn');
        const btnP = document.getElementById('hdrAccessProdBtn');
        if (btnA) {
            btnA.classList.toggle('active', isSimple);
            btnA.setAttribute('aria-pressed', String(isSimple));
        }
        if (btnP) {
            btnP.classList.toggle('active', !isSimple);
            btnP.setAttribute('aria-pressed', String(!isSimple));
        }
    }

    if (typeof window.setAppAccessMode === 'function' && !window.__v147AccessPatched) {
        window.__v147AccessPatched = true;
        const _origSetAccess = window.setAppAccessMode;
        window.setAppAccessMode = function (mode, notify) {
            const res = _origSetAccess.apply(this, arguments);
            syncHeaderAccessButtons(mode === 'simple' ? 'simple' : 'full');
            return res;
        };
    }

    // =========================================================================
    // 2. MENU OUTILS COMPACT DANS LA SOUS-BARRE ÉCRITURE
    // =========================================================================
    window.toggleWsToolsMenu = function (forceState) {
        const dd = document.getElementById('wsToolsDropdown');
        const btn = document.getElementById('wsToolsMenuBtn');
        if (!dd) return;
        const open = (typeof forceState === 'boolean') ? forceState : dd.classList.contains('hidden');
        dd.classList.toggle('hidden', !open);
        if (btn) btn.setAttribute('aria-expanded', String(open));
    };

    window.closeWsToolsMenu = function () {
        window.toggleWsToolsMenu(false);
    };

    function relocateDynamicTopbarTools() {
        const dd = document.getElementById('wsToolsDropdown');
        const multiBtn = document.getElementById('btnV93MultiPlansWs');
        if (dd && multiBtn && !dd.contains(multiBtn)) {
            multiBtn.classList.add('author-hide-pro');
            multiBtn.addEventListener('click', () => window.closeWsToolsMenu());
            const anchor = document.getElementById('wsToolsProdGroupLbl');
            if (anchor && anchor.nextSibling) {
                dd.insertBefore(multiBtn, anchor.nextSibling);
            } else {
                dd.appendChild(multiBtn);
            }
        }
    }

    document.addEventListener('click', (e) => {
        const wrap = document.getElementById('wsToolsMenuWrap');
        if (wrap && !wrap.contains(e.target)) {
            window.closeWsToolsMenu();
        }
    });

    // =========================================================================
    // 3. DÉDUPLICATION ACCUEIL + COLONNE PLAN & SCÈNES ALLÉGÉE + ACTES REPLIABLES
    // =========================================================================
    function syncWelcomeDuplicateGuard() {
        const stage = document.getElementById('wsCenterStage');
        const welcome = document.getElementById('unifiedWelcomeCard');
        if (stage && welcome) {
            stage.classList.toggle('has-welcome-visible', !welcome.classList.contains('hidden'));
        }
    }

    function saveCollapsedActs() {
        try { localStorage.setItem(COLLAPSED_ACTS_KEY, JSON.stringify([...collapsedActs])); } catch (_) {}
    }

    function enhanceBinderReadability() {
        const shrink = document.getElementById('wsBinderShrinkBtn');
        const widen = document.getElementById('wsBinderWidenBtn');
        if (shrink) {
            shrink.textContent = 'A−';
            shrink.title = 'Réduire la taille du texte du panneau Plan & Scènes';
        }
        if (widen) {
            widen.textContent = 'A+';
            widen.title = 'Agrandir la taille du texte du panneau Plan & Scènes';
        }

        const tree = document.getElementById('wsBinderTree');
        if (!tree) return;

        const searchQuery = (document.getElementById('wsBinderSearch')?.value || '').trim();
        const children = Array.from(tree.children);
        let currentActKey = null;
        const actGroups = new Map();

        children.forEach(el => {
            if (el.classList.contains('ws-binder-act')) {
                const rawTitle = (el.dataset.v147ActTitle || el.textContent || '').replace(/[▾▸]/g, '').replace(/\(\d+\)\s*$/, '').trim();
                el.dataset.v147ActTitle = rawTitle;
                currentActKey = rawTitle;
                actGroups.set(currentActKey, { header: el, steps: [], sceneCount: 0 });
            } else if (el.classList.contains('ws-binder-step')) {
                const scenesCount = el.querySelectorAll('.ws-binder-scene').length;
                el.classList.toggle('v147-step-empty', scenesCount === 0);
                el.classList.toggle('v147-step-has-scenes', scenesCount > 0);
                if (currentActKey && actGroups.has(currentActKey)) {
                    const grp = actGroups.get(currentActKey);
                    grp.steps.push(el);
                    grp.sceneCount += scenesCount;
                }
            }
        });

        actGroups.forEach((grp, actKey) => {
            const isCollapsed = !searchQuery && collapsedActs.has(actKey);
            const hdr = grp.header;
            hdr.classList.add('v147-act-toggle');
            hdr.title = isCollapsed ? 'Cliquer pour déplier cet acte' : 'Cliquer pour replier cet acte';
            hdr.innerHTML = `<span>${isCollapsed ? '▸' : '▾'} ${esc(actKey)}</span><span class="ws-binder-act-count ${grp.sceneCount > 0 ? 'has-items' : ''}">${grp.sceneCount}</span>`;
            grp.steps.forEach(stepEl => {
                stepEl.classList.toggle('v147-step-collapsed', isCollapsed);
            });
            hdr.onclick = () => {
                if (collapsedActs.has(actKey)) collapsedActs.delete(actKey);
                else collapsedActs.add(actKey);
                saveCollapsedActs();
                enhanceBinderReadability();
            };
        });
    }

    if (typeof window.renderWsBinder === 'function' && !window.__v147BinderPatched) {
        window.__v147BinderPatched = true;
        const _origBinder = window.renderWsBinder;
        window.renderWsBinder = function () {
            const res = _origBinder.apply(this, arguments);
            enhanceBinderReadability();
            syncWelcomeDuplicateGuard();
            return res;
        };
    }

    // =========================================================================
    // 4. FIL D'ARIANE AU-DESSUS DU SCÉNARIO
    // =========================================================================
    function renderWsScriptBreadcrumb() {
        const bar = document.getElementById('wsScriptBreadcrumb');
        if (!bar) return;

        const flat = getFlatScenes();
        const activeId = (typeof wsActiveSceneId !== 'undefined') ? wsActiveSceneId : null;
        const idx = flat.findIndex(x => String(x.scene.id) === String(activeId));

        if (idx === -1) {
            bar.classList.add('hidden');
            return;
        }
        const cur = flat[idx];
        const prev = idx > 0 ? flat[idx - 1] : null;
        const next = idx < flat.length - 1 ? flat[idx + 1] : null;
        const actLabel = cur.step.id === 0 ? 'NON CLASSÉ' : (cur.step.actName || `ACTE ${cur.step.act || ''}`).split('—')[0].trim();
        const stepLabel = cur.step.title || `Étape ${cur.step.id}`;
        const sceneHeading = (cur.scene.heading || 'SCÈNE SANS TITRE').trim();

        bar.classList.remove('hidden');
        bar.innerHTML = `
            <div class="ws-bc-trail">
                <span class="ws-bc-act">${esc(actLabel)}</span>
                <span class="ws-bc-sep">›</span>
                <span class="ws-bc-step" title="${esc(stepLabel)}">${esc(stepLabel)}</span>
                <span class="ws-bc-sep">›</span>
                <span class="ws-bc-scene" title="${esc(sceneHeading)}">${esc(sceneHeading)}</span>
                <span class="ws-bc-sep">•</span>
                <span style="flex-shrink:0; opacity:0.75;">${idx + 1}/${flat.length}</span>
            </div>
            <div class="ws-bc-actions">
                <button type="button" class="ws-bc-nav-btn" ${prev ? `onclick="wsSelectScene(${prev.step.id}, ${prev.scene.id}, false)"` : 'disabled'} title="Scène précédente">◀</button>
                <button type="button" class="ws-bc-nav-btn" ${next ? `onclick="wsSelectScene(${next.step.id}, ${next.scene.id}, false)"` : 'disabled'} title="Scène suivante">▶</button>
                <button type="button" class="ws-bc-nav-btn" onclick="setWsSubView('read')" title="Passer en Mode Lecture continue du scénario">📖 Lire tout</button>
            </div>
        `;
    }

    if (typeof window.renderWsScriptSheet === 'function' && !window.__v147SheetPatched) {
        window.__v147SheetPatched = true;
        const _origSheet = window.renderWsScriptSheet;
        window.renderWsScriptSheet = function () {
            const res = _origSheet.apply(this, arguments);
            renderWsScriptBreadcrumb();
            syncWelcomeDuplicateGuard();
            updateFocusWordCount();
            return res;
        };
    }

    // =========================================================================
    // 5. INSPECTEUR SCINDÉ EN 2 ONGLETS (✍️ HISTOIRE vs 🎬 TECH & IA)
    // =========================================================================
    function classifyInspectorCard(card) {
        const text = (card.querySelector('.ws-insp-title')?.textContent || card.textContent || '').toLowerCase();
        const id = (card.id || '').toLowerCase();
        const cls = (card.className || '').toLowerCase();

        // Cartes purement techniques / visuelles / audio / IA / réalisateur
        const techKeywords = [
            'aperçu', 'image', 'son', 'musique', 'prompt', 'pureref',
            'copilote', 'réalisateur', 'caméra', 'lumière', '3d', 'voix', 'vidéo', 'multi-plans'
        ];
        if (id.includes('copilot') || cls.includes('dc-') || techKeywords.some(k => text.includes(k))) {
            return 'tech';
        }
        return 'story';
    }

    function applyInspectorTabSplit() {
        const body = document.getElementById('wsInspectorBody');
        if (!body) return;
        const cards = Array.from(body.children).filter(el => el.classList.contains('ws-insp-card') || el.classList.contains('v144-insp-card') || el.classList.contains('dc-insp-card'));
        if (cards.length < 2) return;

        let storyCount = 0;
        let techCount = 0;
        cards.forEach(c => {
            const bucket = classifyInspectorCard(c);
            c.dataset.v147Bucket = bucket;
            if (bucket === 'tech') techCount++;
            else storyCount++;
        });

        let tabBar = body.querySelector('.ws-insp-tabs');
        if (!tabBar) {
            tabBar = document.createElement('div');
            tabBar.className = 'ws-insp-tabs';
            tabBar.setAttribute('role', 'tablist');
            body.insertBefore(tabBar, body.firstChild);
        }

        const isSimple = document.body.classList.contains('app-mode-simple');
        if (isSimple && activeInspTab === 'tech') activeInspTab = 'story';

        tabBar.innerHTML = `
            <button type="button" class="ws-insp-tab-btn ${activeInspTab === 'story' ? 'active' : ''}" role="tab" aria-selected="${activeInspTab === 'story'}" onclick="window.setV147InspectorTab('story')">✍️ Histoire <span class="ws-insp-tab-badge">(${storyCount})</span></button>
            <button type="button" class="ws-insp-tab-btn ${activeInspTab === 'tech' ? 'active' : ''}" role="tab" aria-selected="${activeInspTab === 'tech'}" onclick="window.setV147InspectorTab('tech')">🎬 Tech &amp; IA <span class="ws-insp-tab-badge">(${techCount})</span></button>
        `;

        cards.forEach(c => {
            const show = (c.dataset.v147Bucket === activeInspTab);
            c.classList.toggle('v147-insp-hidden', !show);
        });
    }

    window.setV147InspectorTab = function (tab) {
        activeInspTab = (tab === 'tech') ? 'tech' : 'story';
        try { localStorage.setItem(INSP_TAB_KEY, activeInspTab); } catch (_) {}
        applyInspectorTabSplit();
    };

    if (typeof window.renderWsInspector === 'function' && !window.__v147InspPatched) {
        window.__v147InspPatched = true;
        const _origInsp = window.renderWsInspector;
        window.renderWsInspector = function () {
            const res = _origInsp.apply(this, arguments);
            applyInspectorTabSplit();
            return res;
        };
    }

    // =========================================================================
    // 6. MODE FOCUS SEREIN (BARRE FLOTTANTE + 3 TONS PAPIER + ÉCHAP / ALT+SHIFT+F)
    // =========================================================================
    function applyFocusTone(tone) {
        focusTone = ['night', 'sepia', 'paper'].includes(tone) ? tone : 'night';
        try { localStorage.setItem(FOCUS_TONE_KEY, focusTone); } catch (_) {}
        document.body.classList.remove('focus-tone-night', 'focus-tone-sepia', 'focus-tone-paper');
        document.body.classList.add('focus-tone-' + focusTone);
        ['night', 'sepia', 'paper'].forEach(t => {
            const b = document.getElementById('hjFocusTone_' + t);
            if (b) b.classList.toggle('active', t === focusTone);
        });
    }
    window.setFocusPaperTone = applyFocusTone;

    function updateFocusWordCount() {
        const el = document.getElementById('hjFocusWordCount');
        if (!el) return;
        const flat = getFlatScenes();
        const activeId = (typeof wsActiveSceneId !== 'undefined') ? wsActiveSceneId : null;
        const hit = flat.find(x => String(x.scene.id) === String(activeId));
        if (!hit) {
            el.textContent = 'Mode Focus';
            return;
        }
        const txt = [hit.scene.heading, hit.scene.synopsis, hit.scene.dialogue].filter(Boolean).join(' ').trim();
        const words = txt ? txt.split(/\s+/).length : 0;
        el.textContent = `${words} mot${words > 1 ? 's' : ''}`;
    }

    if (typeof window.toggleZenFullscreen === 'function' && !window.__v147FocusPatched) {
        window.__v147FocusPatched = true;
        const _origFs = window.toggleZenFullscreen;
        window.toggleZenFullscreen = function () {
            const res = _origFs.apply(this, arguments);
            applyFocusTone(focusTone);
            updateFocusWordCount();
            const btn = document.getElementById('zenFullscreenBtn');
            if (btn) {
                const isFs = document.body.classList.contains('zen-fullscreen');
                btn.textContent = isFs ? '↙️ Quitter' : '⛶ Focus';
            }
            return res;
        };
    }

    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') {
            const vw = document.getElementById('viewWrite');
            if (vw && !vw.classList.contains('hidden') && typeof toggleZenFullscreen === 'function') {
                e.preventDefault();
                toggleZenFullscreen();
            }
        } else if (e.key === 'Escape') {
            const dd = document.getElementById('wsToolsDropdown');
            if (dd && !dd.classList.contains('hidden')) {
                window.closeWsToolsMenu();
                return;
            }
            const anyOpenModal = document.querySelector('.modal-overlay:not(.hidden)');
            if (!anyOpenModal && document.body.classList.contains('zen-fullscreen') && typeof toggleZenFullscreen === 'function') {
                toggleZenFullscreen();
            }
        }
    });

    // =========================================================================
    // 7. MODE LECTURE CONTINUE (#wsViewRead)
    // =========================================================================
    function formatDialogueBlocksHtml(rawDialogue) {
        if (!rawDialogue || !rawDialogue.trim()) return '';
        const lines = rawDialogue.replace(/\r\n/g, '\n').split('\n');
        let html = '';
        let inBlock = false;

        const closeBlock = () => {
            if (inBlock) { html += '</div>'; inBlock = false; }
        };

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) {
                closeBlock();
                continue;
            }
            // Format "@Perso : réplique" ou "PERSO : réplique" sur 1 ligne
            const inlineMatch = line.match(/^@?([A-ZÀ-ÖØ-Þ][A-ZÀ-ÖØ-Þ0-9\s'’.-]{1,32})\s*:\s*(.+)$/);
            if (inlineMatch) {
                closeBlock();
                html += `<div class="ws-read-dlg-block"><div class="ws-read-char">${esc(inlineMatch[1].trim())}</div><div class="ws-read-speech">${esc(inlineMatch[2].trim())}</div></div>`;
                continue;
            }
            // Nom de personnage seul en majuscules
            const isCharCue = line.length <= 36 && !/[.!?]$/.test(line) && line === line.toUpperCase() && /[A-ZÀ-ÖØ-Þ]/.test(line) && !line.startsWith('(');
            if (isCharCue) {
                closeBlock();
                inBlock = true;
                html += `<div class="ws-read-dlg-block"><div class="ws-read-char">${esc(line.replace(/^@/, ''))}</div>`;
                continue;
            }
            // Didascalie entre parenthèses
            if (line.startsWith('(') && line.endsWith(')')) {
                if (!inBlock) { inBlock = true; html += '<div class="ws-read-dlg-block">'; }
                html += `<div class="ws-read-paren">${esc(line)}</div>`;
                continue;
            }
            // Réplique
            if (!inBlock) { inBlock = true; html += '<div class="ws-read-dlg-block">'; }
            html += `<div class="ws-read-speech">${esc(line)}</div>`;
        }
        closeBlock();
        return html;
    }

    function applyReadAppearance() {
        const wrap = document.getElementById('wsViewRead');
        if (!wrap) return;
        wrap.classList.remove('read-tone-night', 'read-tone-sepia', 'read-tone-paper');
        wrap.classList.add('read-tone-' + readState.tone);
        wrap.style.setProperty('--read-font-size', readState.fontSize + 'px');

        ['paper', 'sepia', 'night'].forEach(t => {
            const b = document.getElementById('wsReadTone_' + t);
            if (b) b.classList.toggle('active', t === readState.tone);
        });
        const beatsBtn = document.getElementById('wsReadBeatsToggle');
        if (beatsBtn) beatsBtn.classList.toggle('active', readState.showBeats);
    }

    window.setWsReadTone = function (tone) {
        readState.tone = ['paper', 'sepia', 'night'].includes(tone) ? tone : 'paper';
        try { localStorage.setItem(READ_TONE_KEY, readState.tone); } catch (_) {}
        applyReadAppearance();
    };

    window.stepWsReadFontSize = function (delta) {
        readState.fontSize = Math.min(22, Math.max(12, Number((readState.fontSize + delta).toFixed(1))));
        try { localStorage.setItem(READ_SIZE_KEY, String(readState.fontSize)); } catch (_) {}
        applyReadAppearance();
    };

    window.toggleWsReadBeats = function () {
        readState.showBeats = !readState.showBeats;
        try { localStorage.setItem(READ_BEATS_KEY, readState.showBeats ? '1' : '0'); } catch (_) {}
        window.renderWsReadView();
    };

    window.renderWsReadView = function () {
        const paper = document.getElementById('wsReadPaper');
        if (!paper) return;
        applyReadAppearance();

        const flat = getFlatScenes();
        const title = (appState && appState.title) || 'SANS TITRE';
        const genreObj = (typeof GENRE_PROFILES !== 'undefined' && appState && GENRE_PROFILES[appState.genre]) || null;
        const genreLabel = genreObj ? `${genreObj.icon || ''} ${genreObj.label}` : '';
        const logline = (appState && appState.logline) ? appState.logline.trim() : '';

        let totalWords = 0;
        let totalSec = 0;
        flat.forEach(({ scene }) => {
            const t = [scene.heading, scene.synopsis, scene.dialogue].filter(Boolean).join(' ').trim();
            if (t) totalWords += t.split(/\s+/).length;
            totalSec += Number(scene.durationSec) || 20;
        });
        const mins = Math.max(1, Math.round(totalSec / 60));

        let html = `
            <div class="ws-read-title-block">
                <h1>${esc(title)}</h1>
                <div class="ws-read-meta">
                    ${genreLabel ? `${esc(genreLabel)} • ` : ''}${flat.length} scène${flat.length > 1 ? 's' : ''} • ${totalWords} mot${totalWords > 1 ? 's' : ''} • ~${mins} min estimées
                </div>
                ${logline ? `<p class="ws-read-logline">« ${esc(logline)} »</p>` : ''}
            </div>
        `;

        if (flat.length === 0) {
            html += `
                <div class="ws-read-empty">
                    <div style="font-size:2rem; margin-bottom:10px;">📖</div>
                    <p style="margin:0 0 14px 0; font-size:0.95rem;">Votre scénario ne contient encore aucune scène à relire.</p>
                    <button type="button" class="btn" onclick="wsStartBlankFirstScene()">+ Créer la Scène 1</button>
                </div>
            `;
            paper.innerHTML = html;
            return;
        }

        let lastAct = null;
        let lastStepId = null;

        flat.forEach(({ step, scene }, idx) => {
            if (readState.showBeats) {
                const actKey = step.id === 0 ? 'NON CLASSÉ' : (step.actName || `ACTE ${step.act || ''}`);
                if (actKey !== lastAct) {
                    lastAct = actKey;
                    html += `<div class="ws-read-act-divider">${esc(actKey)}</div>`;
                }
                if (step.id !== lastStepId) {
                    lastStepId = step.id;
                    html += `<div class="ws-read-step-tag">${esc(step.title || `Étape ${step.id}`)}</div>`;
                }
            }

            const heading = (scene.heading || `SCÈNE ${idx + 1}`).trim();
            const action = (scene.synopsis || '').trim();
            const dialogueHtml = formatDialogueBlocksHtml(scene.dialogue || '');

            html += `
                <article class="ws-read-scene" onclick="wsSelectScene(${step.id}, ${scene.id}, true)" title="Cliquer pour éditer cette scène dans 📄 Scénario">
                    <span class="ws-read-edit-chip">✏️ Éditer</span>
                    <div class="ws-read-heading">${idx + 1}. ${esc(heading)}</div>
                    ${action ? `<div class="ws-read-action">${esc(action)}</div>` : ''}
                    ${dialogueHtml}
                </article>
            `;
        });

        paper.innerHTML = html;
    };

    // Étendre setWsSubView pour prendre en charge la sous-vue 'read'
    if (typeof window.setWsSubView === 'function' && !window.__v147SubViewPatched) {
        window.__v147SubViewPatched = true;
        const _origSubView = window.setWsSubView;
        window.setWsSubView = function (view, skipCommit = false) {
            const readBtn = document.getElementById('wsTabBtn_read');
            const readPanel = document.getElementById('wsViewRead');
            if (view !== 'read') {
                if (readBtn) readBtn.classList.remove('active');
                if (readPanel) readPanel.classList.add('hidden');
                const res = _origSubView.apply(this, arguments);
                syncWelcomeDuplicateGuard();
                return res;
            }
            if (!skipCommit && typeof wsSubView !== 'undefined' && wsSubView === 'script' && typeof wsActiveSceneId !== 'undefined' && wsActiveSceneId && typeof wsCommitBlocksToActiveScene === 'function') {
                wsCommitBlocksToActiveScene(false);
            }
            if (typeof hideFwSelectionBar === 'function') hideFwSelectionBar();
            if (typeof dismissUnifiedWelcome === 'function') dismissUnifiedWelcome(false);
            if (typeof wsSubView !== 'undefined') wsSubView = 'read';
            ['factsboard', 'freewrite', 'script', 'read', 'corkboard', 'timeline'].forEach(v => {
                const btn = document.getElementById('wsTabBtn_' + v);
                const panel = document.getElementById('wsView' + v.charAt(0).toUpperCase() + v.slice(1));
                if (btn) btn.classList.toggle('active', v === 'read');
                if (panel) panel.classList.toggle('hidden', v !== 'read');
            });
            syncWelcomeDuplicateGuard();
            window.renderWsReadView();
        };
    }

    // Ajouter les commandes V147 dans la palette Ctrl+K
    if (typeof window.buildCommandPaletteCatalog === 'function' && !window.__v147CmdPatched) {
        window.__v147CmdPatched = true;
        const _origCmd = window.buildCommandPaletteCatalog;
        window.buildCommandPaletteCatalog = function () {
            const list = _origCmd.apply(this, arguments) || [];
            list.push(
                { group: '📖 Lisibilité Auteur', icon: '📖', title: 'Ouvrir Mode Lecture continue', sub: 'Relire tout le scénario au calme', run: () => { switchView('write'); setWsSubView('read'); } },
                { group: '📖 Lisibilité Auteur', icon: '⛶', title: 'Basculer Mode Focus écriture', sub: 'Feuille centrée sans distraction (Alt+Shift+F)', run: () => { switchView('write'); if (typeof toggleZenFullscreen === 'function') toggleZenFullscreen(); } },
                { group: '📖 Lisibilité Auteur', icon: '✍️', title: 'Passer en Mode Auteur (épuré)', sub: 'Masquer les outils techniques & IA', run: () => { if (typeof setAppAccessMode === 'function') setAppAccessMode('simple', true); } },
                { group: '📖 Lisibilité Auteur', icon: '🎬', title: 'Passer en Mode Prod (complet)', sub: 'Afficher tous les studios et outils IA', run: () => { if (typeof setAppAccessMode === 'function') setAppAccessMode('full', true); } }
            );
            return list;
        };
    }

    // =========================================================================
    // 9. RECONNAISSANCE PAR SÉLECTION SMARTPHONE & TACTILE (FEUILLE BLANCHE)
    // =========================================================================
    function initMobileFreewriteSelection() {
        if (window.__v149MobileSelInit) return;
        const ta = document.getElementById('freeDraftTextarea');
        const bar = document.getElementById('fwSelectionBar');
        const inlineBar = document.getElementById('fwInlineClassifyBar');
        if (!ta || !bar) return;
        window.__v149MobileSelInit = true;

        let lastCursorPos = 0;
        let barInteractUntil = 0;
        let dismissCooldownUntil = 0;
        let selChangeTimer = null;
        let explicitHide = false;

        function clearCachedSelection() {
            window.fwLastSelection = { text: '', start: 0, end: 0 };
        }

        function forceCloseBarAfterAction() {
            explicitHide = true;
            barInteractUntil = 0;
            dismissCooldownUntil = Date.now() + 400;
            clearCachedSelection();
            try {
                if (ta && ta.selectionEnd > ta.selectionStart) {
                    const pos = ta.selectionEnd;
                    lastCursorPos = pos;
                    ta.setSelectionRange(pos, pos);
                }
            } catch (_) {}
            try {
                if (typeof window.hideFwSelectionBar === 'function') window.hideFwSelectionBar();
                bar.classList.add('hidden');
            } finally {
                explicitHide = false;
            }
        }

        function isMobileTouchMode() {
            return window.innerWidth <= 950 ||
                (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        }

        function isFreewriteVisible() {
            const panel = document.getElementById('wsViewFreewrite');
            const viewWrite = document.getElementById('viewWrite');
            return !!(panel && !panel.classList.contains('hidden') && viewWrite && !viewWrite.classList.contains('hidden'));
        }

        function isWordChar(ch) {
            return /[A-Za-zÀ-ÖØ-öø-ÿ0-9'’_-]/.test(ch || '');
        }

        function getWordRangeAt(text, rawPos) {
            if (!text) return null;
            let pos = Math.max(0, Math.min(text.length, Number(rawPos) || 0));
            if (pos > 0 && !isWordChar(text[pos]) && isWordChar(text[pos - 1])) {
                pos -= 1;
            }
            if (!isWordChar(text[pos])) {
                // Cherche un mot très proche à droite (ex. clic sur un espace juste avant un nom)
                let probe = pos;
                while (probe < text.length && probe - pos <= 3 && !isWordChar(text[probe]) && text[probe] !== '\n') probe++;
                if (probe < text.length && isWordChar(text[probe])) pos = probe;
                else return null;
            }
            let start = pos, end = pos;
            while (start > 0 && isWordChar(text[start - 1])) start--;
            while (end < text.length && isWordChar(text[end])) end++;
            while (start < end && /['’_-]/.test(text[start])) start++;
            while (end > start && /['’_-]/.test(text[end - 1])) end--;
            const slice = text.slice(start, end).trim();
            return slice.length >= 2 ? { start, end, text: slice } : null;
        }

        function getSentenceRangeAt(text, rawPos) {
            if (!text) return null;
            const pos = Math.max(0, Math.min(text.length, Number(rawPos) || 0));
            let start = pos, end = pos;
            while (start > 0 && !/[.!?\n]/.test(text[start - 1])) start--;
            while (end < text.length && !/[.!?\n]/.test(text[end])) end++;
            if (end < text.length && /[.!?]/.test(text[end])) end++;
            while (start < end && /\s/.test(text[start])) start++;
            while (end > start && /\s/.test(text[end - 1])) end--;
            const slice = text.slice(start, end).trim();
            return slice.length >= 2 ? { start, end, text: slice } : null;
        }

        function getParagraphRangeAt(text, rawPos) {
            if (!text) return null;
            let pos = Math.max(0, Math.min(text.length, Number(rawPos) || 0));
            if (pos === text.length && pos > 0) pos--;
            const hasBlankLines = /\n\s*\n/.test(text);
            let start = pos, end = pos;
            if (hasBlankLines) {
                while (start > 0) {
                    if (text[start - 1] === '\n' && (start - 2 < 0 || text[start - 2] === '\n')) break;
                    start--;
                }
                while (end < text.length) {
                    if (text[end] === '\n' && (end + 1 >= text.length || text[end + 1] === '\n')) break;
                    end++;
                }
            } else {
                while (start > 0 && text[start - 1] !== '\n') start--;
                while (end < text.length && text[end] !== '\n') end++;
            }
            while (start < end && /\s/.test(text[start])) start++;
            while (end > start && /\s/.test(text[end - 1])) end--;
            const slice = text.slice(start, end).trim();
            return slice.length >= 2 ? { start, end, text: slice } : null;
        }

        function positionMobileDockedBar() {
            if (!bar || bar.classList.contains('hidden')) return;
            if (!isMobileTouchMode()) {
                bar.classList.remove('is-mobile-docked');
                bar.style.right = '';
                bar.style.bottom = '';
                return;
            }
            bar.classList.add('is-mobile-docked');
            bar.style.left = '8px';
            bar.style.right = '8px';
            bar.style.bottom = 'auto';
            const vv = window.visualViewport;
            const bh = bar.offsetHeight || 88;
            if (vv) {
                const kbHeight = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
                const bottomInset = kbHeight > 80 ? 6 : 64;
                const topPx = Math.max(8, vv.offsetTop + vv.height - bh - bottomInset);
                bar.style.top = Math.round(topPx) + 'px';
            } else {
                const topPx = Math.max(8, window.innerHeight - bh - 64);
                bar.style.top = Math.round(topPx) + 'px';
            }
        }

        function updateBarPreviewText(selText) {
            const pv = document.getElementById('fwSelBarPreview');
            if (!pv) return;
            const clean = String(selText || '').replace(/\s+/g, ' ').trim();
            pv.textContent = clean
                ? `« ${clean.length > 44 ? clean.slice(0, 44) + '…' : clean} »`
                : '';
        }

        function updateIdleCursorHint() {
            if (!isFreewriteVisible()) return;
            const prev = document.getElementById('fwInlineSelPreview');
            if (!prev) return;
            const word = getWordRangeAt(ta.value, lastCursorPos);
            if (word && isMobileTouchMode()) {
                prev.textContent = `🎯 Curseur : « ${word.text.length > 26 ? word.text.slice(0, 26) + '…' : word.text} » — touchez Perso/Lieu ou 🎯 Mot`;
            } else if (isMobileTouchMode()) {
                prev.textContent = '👆 Touchez un mot puis 🎯 Mot / ¶ Passage (ou surlignez) :';
            }
        }

        // Snapshot immédiat avant que le tap sur un bouton de barre ne fasse perdre le focus au textarea
        function markBarInteraction() {
            barInteractUntil = Date.now() + 950;
            if (ta.selectionEnd > ta.selectionStart) {
                const live = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();
                if (live.length >= 2) {
                    window.fwLastSelection = { text: live, start: ta.selectionStart, end: ta.selectionEnd };
                }
            } else if (typeof ta.selectionStart === 'number') {
                lastCursorPos = ta.selectionStart;
            }
        }

        [bar, inlineBar].forEach(el => {
            if (!el) return;
            el.addEventListener('touchstart', markBarInteraction, { capture: true, passive: true });
            el.addEventListener('pointerdown', markBarInteraction, { capture: true });
        });

        // Empêcher le handler document.mousedown historique de fermer la barre pendant un tap dans la barre inline
        if (typeof window.hideFwSelectionBar === 'function') {
            const _prevHide = window.hideFwSelectionBar;
            window.hideFwSelectionBar = function () {
                if (!explicitHide && Date.now() < barInteractUntil) return;
                return _prevHide.apply(this, arguments);
            };
        }

        if (typeof window.dismissFwSelectionBar === 'function') {
            const _prevDismiss = window.dismissFwSelectionBar;
            window.dismissFwSelectionBar = function () {
                explicitHide = true;
                barInteractUntil = 0;
                dismissCooldownUntil = Date.now() + 400;
                try {
                    return _prevDismiss.apply(this, arguments);
                } finally {
                    explicitHide = false;
                }
            };
        }

        // Envelopper showFwSelectionBar pour ancrer proprement la barre sur mobile (loin du menu Copier/Coller iOS/Android)
        if (typeof window.showFwSelectionBar === 'function') {
            const _prevShow = window.showFwSelectionBar;
            window.showFwSelectionBar = function (clientX, clientY) {
                if (!isFreewriteVisible()) return;
                if (Date.now() < dismissCooldownUntil) {
                    bar.classList.add('hidden');
                    return;
                }
                const start = ta.selectionStart, end = ta.selectionEnd;
                const live = (end > start) ? ta.value.slice(start, end).trim() : '';
                if (!live || live.length < 2) {
                    if (Date.now() < barInteractUntil && window.fwLastSelection && window.fwLastSelection.text) {
                        updateBarPreviewText(window.fwLastSelection.text);
                        positionMobileDockedBar();
                        return;
                    }
                    clearCachedSelection();
                    _prevShow.call(this, clientX, clientY);
                    updateIdleCursorHint();
                    return;
                }
                _prevShow.call(this, clientX, clientY);
                updateBarPreviewText(live);
                if (isMobileTouchMode()) {
                    positionMobileDockedBar();
                } else {
                    bar.classList.remove('is-mobile-docked');
                    bar.style.right = '';
                    bar.style.bottom = '';
                }
            };
        }

        // Sélection 1-tap au curseur (Mot -> Phrase au 2e tap, ou Passage/Paragraphe)
        window.fwSelectAtCursor = function (mode) {
            if (!ta) return;
            const text = ta.value || '';
            if (!text.trim()) {
                if (typeof showToast === 'function') showToast('✍️ Écrivez d\'abord quelques mots dans la Feuille Blanche.');
                return;
            }
            dismissCooldownUntil = 0;
            const curStart = (document.activeElement === ta || ta.selectionStart > 0) ? ta.selectionStart : lastCursorPos;
            const curEnd = (document.activeElement === ta || ta.selectionEnd > 0) ? ta.selectionEnd : curStart;
            let range = null;
            if (mode === 'paragraph') {
                range = getParagraphRangeAt(text, curStart);
            } else {
                const w = getWordRangeAt(text, curStart);
                // 2e tap sur 🎯 Mot quand le mot est déjà sélectionné -> étend à la phrase entière
                if (w && curStart === w.start && curEnd === w.end) {
                    range = getSentenceRangeAt(text, curStart) || w;
                } else {
                    range = w || getParagraphRangeAt(text, curStart);
                }
            }
            if (!range) {
                if (typeof showToast === 'function') showToast('👆 Posez d\'abord le curseur sur un mot du texte.');
                return;
            }
            lastCursorPos = range.start;
            window.fwLastSelection = { text: range.text, start: range.start, end: range.end };
            try {
                ta.focus({ preventScroll: true });
                ta.setSelectionRange(range.start, range.end);
            } catch (_) {}
            barInteractUntil = Date.now() + 500;
            if (typeof window.fwSyncSelectionStatusUI === 'function') window.fwSyncSelectionStatusUI(range.text);
            updateBarPreviewText(range.text);
            bar.classList.remove('hidden');
            if (isMobileTouchMode()) {
                positionMobileDockedBar();
            } else {
                const r = ta.getBoundingClientRect();
                window.showFwSelectionBar(r.left + r.width / 2, r.top + 80);
            }
        };

        // Fallback automatique au curseur si l'utilisateur touche Perso/Lieu/Scène/Dialogue/Ambiance sans avoir pu surligner
        function ensureSelectionFromCursor(fallbackMode) {
            // 1. D'abord une vraie sélection active dans le textarea
            if (ta && ta.selectionEnd > ta.selectionStart) {
                const live = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();
                if (live.length >= 2) {
                    window.fwLastSelection = { text: live, start: ta.selectionStart, end: ta.selectionEnd };
                    return true;
                }
            }
            // 2. Sinon une sélection fraîchement capturée pendant un tap sur la barre flottante
            if (window.fwLastSelection && window.fwLastSelection.text && window.fwLastSelection.text.trim().length >= 2) {
                return true;
            }
            // 3. Sinon fallback intelligent sur le mot (Perso/Lieu) ou le passage (Scène/Dialogue/Ambiance) sous le curseur
            const text = ta.value || '';
            if (!text.trim()) return false;
            const pos = (typeof ta.selectionStart === 'number' && (document.activeElement === ta || ta.selectionStart > 0))
                ? ta.selectionStart
                : lastCursorPos;
            const range = fallbackMode === 'paragraph'
                ? (getParagraphRangeAt(text, pos) || getWordRangeAt(text, pos))
                : (getWordRangeAt(text, pos) || getParagraphRangeAt(text, pos));
            if (!range) return false;
            window.fwLastSelection = { text: range.text, start: range.start, end: range.end };
            return true;
        }

        [
            ['fwClassifySelectionAsCharacter', 'word'],
            ['fwClassifySelectionAsLocation', 'word'],
            ['fwClassifySelectionAsItem', 'word'],
            ['fwClassifySelectionAsFact', 'paragraph'],
            ['fwClassifySelectionAsScene', 'paragraph'],
            ['fwClassifySelectionAsDialogue', 'paragraph'],
            ['fwClassifySelectionAsMood', 'paragraph']
        ].forEach(([fnName, fallbackMode]) => {
            if (typeof window[fnName] !== 'function') return;
            const orig = window[fnName];
            window[fnName] = function () {
                ensureSelectionFromCursor(fallbackMode);
                explicitHide = true;
                barInteractUntil = 0;
                try {
                    return orig.apply(this, arguments);
                } finally {
                    forceCloseBarAfterAction();
                }
            };
        });

        // Écoute fiable de selectionchange (poignées tactiles iOS Safari & Android Chrome)
        function syncFromTextareaSelection() {
            if (!isFreewriteVisible()) return;
            if (Date.now() < dismissCooldownUntil) return;
            if (document.activeElement !== ta && Date.now() < barInteractUntil) return;
            const start = ta.selectionStart;
            const end = ta.selectionEnd;
            if (typeof start === 'number') lastCursorPos = start;
            if (end > start) {
                const selected = ta.value.slice(start, end).trim();
                if (selected.length >= 2) {
                    window.fwLastSelection = { text: selected, start, end };
                    window.showFwSelectionBar();
                    return;
                }
            }
            if (Date.now() > barInteractUntil) {
                clearCachedSelection();
                if (typeof window.hideFwSelectionBar === 'function') window.hideFwSelectionBar();
                updateIdleCursorHint();
            }
        }

        document.addEventListener('selectionchange', () => {
            if (!isFreewriteVisible()) return;
            if (document.activeElement !== ta) return;
            clearTimeout(selChangeTimer);
            selChangeTimer = setTimeout(syncFromTextareaSelection, 65);
        });

        // Double vérification après touchend pour l'appui long iOS Safari (sélection créée après 120-260ms)
        ta.addEventListener('touchend', () => {
            setTimeout(syncFromTextareaSelection, 90);
            setTimeout(syncFromTextareaSelection, 280);
        }, { passive: true });

        ta.addEventListener('click', () => {
            if (typeof ta.selectionStart === 'number') lastCursorPos = ta.selectionStart;
            if (ta.selectionStart === ta.selectionEnd) {
                clearCachedSelection();
                if (typeof window.hideFwSelectionBar === 'function') window.hideFwSelectionBar();
                updateIdleCursorHint();
            }
        });

        ta.addEventListener('keyup', () => {
            if (typeof ta.selectionStart === 'number') lastCursorPos = ta.selectionStart;
            if (ta.selectionStart === ta.selectionEnd) {
                clearCachedSelection();
                updateIdleCursorHint();
            }
        });

        // Suivre l'ouverture / fermeture du clavier virtuel sur smartphone
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', positionMobileDockedBar);
            window.visualViewport.addEventListener('scroll', positionMobileDockedBar);
        }
        window.addEventListener('resize', positionMobileDockedBar);
        updateIdleCursorHint();
    }

    // =========================================================================
    // 10. MOTEUR DE WORKFLOWS OPTIMISÉS AU DÉMARRAGE (IDÉES / LIBRE / STRUCTURÉ / PROD)
    // =========================================================================
    const HJ_WORKFLOW_KEY = 'hj_app_workflow_v151';
    const HJ_WORKFLOWS = {
        ideas: {
            id: 'ideas',
            shortName: 'Idées en vrac',
            archetype: 'Carnet d’enquête',
            label: '🧵 Idées en vrac → Histoire',
            accessMode: 'simple',
            keepFullBible: true,
            startSubView: 'factsboard',
            openBinderOnDesktop: false,
            steps: [
                { id: 'factsboard', kind: 'ws', label: '1. 🧵 Idées & Faits' },
                { id: 'freewrite',  kind: 'ws', label: '2. 🗒️ Broder' },
                { id: 'corkboard',  kind: 'ws', label: '3. 📌 Trier (Liège)' },
                { id: 'script',     kind: 'ws', label: '4. 📄 Scénario' },
                { id: 'read',       kind: 'ws', label: '5. 📖 Relire' }
            ]
        },
        freewrite: {
            id: 'freewrite',
            shortName: 'Écriture libre',
            archetype: 'Cabinet d’écrivain',
            label: '🗒️ Écriture libre → Tri',
            accessMode: 'simple',
            keepFullBible: true,
            startSubView: 'freewrite',
            openBinderOnDesktop: false,
            steps: [
                { id: 'freewrite', kind: 'ws', label: '1. 🗒️ Écrire librement' },
                { id: 'corkboard', kind: 'ws', label: '2. 📌 Trier (Liège)' },
                { id: 'script',    kind: 'ws', label: '3. 📄 Scénario' },
                { id: 'read',      kind: 'ws', label: '4. 📖 Relire' }
            ]
        },
        structured: {
            id: 'structured',
            shortName: 'Structuré',
            archetype: 'Table d’architecte',
            label: '🏗️ Scénariste structuré',
            accessMode: 'simple',
            keepFullBible: true,
            startSubView: 'script',
            openBinderOnDesktop: true,
            steps: [
                { id: 'characters', kind: 'view', label: '1. 🎭 Bible' },
                { id: 'script',     kind: 'ws',   label: '2. 📄 Scénario' },
                { id: 'corkboard',  kind: 'ws',   label: '3. 📌 Liège' },
                { id: 'timeline',   kind: 'ws',   label: '4. 📊 Frise' },
                { id: 'analytics',  kind: 'view', label: '5. 📊 Rythme' }
            ]
        },
        prod: {
            id: 'prod',
            shortName: 'Studio Pro',
            archetype: 'Régie Réalisateur',
            label: '🎬 Studio Complet & Prod',
            accessMode: 'full',
            keepFullBible: true,
            startSubView: null,
            openBinderOnDesktop: true,
            steps: []
        }
    };

    let currentAppWorkflow = 'prod';

    function getActiveMainViewId() {
        const ids = ['viewWrite', 'viewStructure', 'viewCharacters', 'viewMoodboard', 'viewAnalytics'];
        for (const id of ids) {
            const el = document.getElementById(id);
            if (el && !el.classList.contains('hidden')) return id;
        }
        return 'viewWrite';
    }

    function syncWorkflowPortalCards() {
        document.querySelectorAll('#appAccessPortalModal .wf-card').forEach(card => {
            const isCur = card.getAttribute('data-wf') === currentAppWorkflow;
            card.classList.toggle('is-current-wf', isCur);
        });
        const wf = HJ_WORKFLOWS[currentAppWorkflow] || HJ_WORKFLOWS.prod;
        const sub = document.getElementById('pdWorkflowCurrentSub');
        if (sub) sub.textContent = wf.shortName;
        const hdrLbl = document.getElementById('hdrWorkflowLabel');
        if (hdrLbl) hdrLbl.textContent = wf.shortName;
        const hdrBtn = document.getElementById('hdrWorkflowBtn');
        if (hdrBtn) hdrBtn.title = `Changer de workflow — ${wf.label} (${wf.archetype})`;
    }

    window.renderWfStepperBar = function () {
        const bar = document.getElementById('wfStepperBar');
        if (!bar) return;
        const wf = HJ_WORKFLOWS[currentAppWorkflow];
        if (!wf || !wf.steps || wf.steps.length === 0) {
            bar.classList.add('hidden');
            bar.innerHTML = '';
            return;
        }
        const activeView = getActiveMainViewId();
        const activeSub = (typeof wsSubView !== 'undefined') ? wsSubView : 'script';
        const stepsHtml = wf.steps.map((st, idx) => {
            const isActive = st.kind === 'ws'
                ? (activeView === 'viewWrite' && activeSub === st.id)
                : ((st.id === 'characters' && activeView === 'viewCharacters') || (st.id === 'analytics' && activeView === 'viewAnalytics'));
            const action = st.kind === 'ws'
                ? `switchView('write'); setWsSubView('${st.id}');`
                : `switchView('${st.id}');`;
            return `${idx > 0 ? '<span class="wf-step-sep" aria-hidden="true">›</span>' : ''}<button type="button" class="wf-step-pill ${isActive ? 'active' : ''}" onclick="${action}">${st.label}</button>`;
        }).join('');

        const archHtml = wf.archetype ? `<span class="wf-archetype-tag" title="Ambiance visuelle active">${wf.archetype}</span>` : '';
        bar.innerHTML = `<div class="wf-stepper-track">${stepsHtml}</div>${archHtml}`;
        bar.classList.remove('hidden');
    };

    window.setAppWorkflow = function (wfId, opts = {}) {
        const wf = HJ_WORKFLOWS[wfId] || HJ_WORKFLOWS.prod;
        const { navigate = false, notify = false, persist = true } = opts;
        currentAppWorkflow = wf.id;
        window.currentAppWorkflow = wf.id;

        document.body.classList.remove('wf-ideas', 'wf-freewrite', 'wf-structured', 'wf-prod', 'wf-keep-full-bible');
        document.body.classList.add('wf-active', 'wf-' + wf.id);
        if (wf.keepFullBible) document.body.classList.add('wf-keep-full-bible');

        if (persist) {
            try { localStorage.setItem(HJ_WORKFLOW_KEY, wf.id); } catch (_) {}
        }

        if (typeof window.setAppAccessMode === 'function') {
            window.setAppAccessMode(wf.accessMode, false);
        }

        if (navigate) {
            if (typeof window.switchView === 'function') window.switchView('write');
            if (wf.startSubView && typeof window.setWsSubView === 'function') {
                window.setWsSubView(wf.startSubView, true);
            }
            if (typeof wsBinderOpen !== 'undefined') {
                wsBinderOpen = (window.innerWidth > 1020) ? !!wf.openBinderOnDesktop : false;
            }
            if (typeof wsInspectorOpen !== 'undefined') {
                wsInspectorOpen = false;
            }
            if (typeof window.applyWsPaneVisibility === 'function') {
                try { window.applyWsPaneVisibility(); } catch (_) {}
            }
            if ((wf.id === 'ideas' || wf.id === 'freewrite') && typeof window.dismissUnifiedWelcome === 'function') {
                try { window.dismissUnifiedWelcome(false); } catch (_) {}
            }
        }

        syncWorkflowPortalCards();
        window.renderWfStepperBar();

        if (notify && typeof showToast === 'function') {
            showToast(`🧭 Workflow actif : ${wf.label}`);
        }
    };

    window.chooseAppWorkflow = function (wfId) {
        const chk = document.getElementById('accessPortalRememberChk');
        try {
            if (chk && chk.checked) localStorage.setItem('hj_app_skip_portal_v82', '1');
            else localStorage.removeItem('hj_app_skip_portal_v82');
        } catch (_) {}
        if (typeof window.closeAccessPortalModal === 'function') window.closeAccessPortalModal();
        window.setAppWorkflow(wfId, { navigate: true, notify: true, persist: true });
    };

    function initWorkflowSystem() {
        if (window.__v151WorkflowInit) return;
        window.__v151WorkflowInit = true;

        // Garder le fil conducteur synchronisé lors des changements de vue / sous-vue
        if (typeof window.setWsSubView === 'function' && !window.__v151SubViewPatched) {
            window.__v151SubViewPatched = true;
            const _orig = window.setWsSubView;
            window.setWsSubView = function () {
                const r = _orig.apply(this, arguments);
                window.renderWfStepperBar();
                return r;
            };
        }
        if (typeof window.switchView === 'function' && !window.__v151SwitchViewPatched) {
            window.__v151SwitchViewPatched = true;
            const _orig = window.switchView;
            window.switchView = function () {
                const r = _orig.apply(this, arguments);
                window.renderWfStepperBar();
                return r;
            };
        }
        if (typeof window.openAccessPortalModal === 'function' && !window.__v151OpenPortalPatched) {
            window.__v151OpenPortalPatched = true;
            const _orig = window.openAccessPortalModal;
            window.openAccessPortalModal = function () {
                syncWorkflowPortalCards();
                return _orig.apply(this, arguments);
            };
        }
        // Si l'utilisateur clique manuellement sur le bouton Prod dans l'en-tête, basculer sur le workflow prod
        if (typeof window.setAppAccessMode === 'function' && !window.__v151AccessSyncPatched) {
            window.__v151AccessSyncPatched = true;
            const _orig = window.setAppAccessMode;
            window.setAppAccessMode = function (mode, notify) {
                const r = _orig.apply(this, arguments);
                if (mode === 'full' && currentAppWorkflow !== 'prod') {
                    currentAppWorkflow = 'prod';
                    document.body.classList.remove('wf-ideas', 'wf-freewrite', 'wf-structured');
                    document.body.classList.add('wf-active', 'wf-prod', 'wf-keep-full-bible');
                    syncWorkflowPortalCards();
                    window.renderWfStepperBar();
                }
                return r;
            };
        }

        // Ajouter les raccourcis Workflows à Ctrl+K
        if (typeof window.buildCommandPaletteCatalog === 'function' && !window.__v151CmdPatched) {
            window.__v151CmdPatched = true;
            const _origCmd = window.buildCommandPaletteCatalog;
            window.buildCommandPaletteCatalog = function () {
                const list = _origCmd.apply(this, arguments) || [];
                list.push(
                    { group: '🧭 Workflows', icon: '🧭', title: 'Changer de workflow…', sub: 'Ouvrir le portail des 4 workflows', run: () => openAccessPortalModal() },
                    { group: '🧭 Workflows', icon: '🧵', title: 'Workflow : Idées en vrac → Histoire', sub: 'Faits → Feuille Blanche → Liège → Scénario', run: () => setAppWorkflow('ideas', { navigate: true, notify: true }) },
                    { group: '🧭 Workflows', icon: '🗒️', title: 'Workflow : Écriture libre → Tri', sub: 'Feuille Blanche en grand → Classement → Scénario', run: () => setAppWorkflow('freewrite', { navigate: true, notify: true }) },
                    { group: '🧭 Workflows', icon: '🏗️', title: 'Workflow : Scénariste structuré', sub: 'Bible + Plan 12 étapes + Frise + Rythme', run: () => setAppWorkflow('structured', { navigate: true, notify: true }) },
                    { group: '🧭 Workflows', icon: '🎬', title: 'Workflow : Studio Complet & Prod IA', sub: 'Tous les outils, 3D, Prompts IA & Animatique', run: () => setAppWorkflow('prod', { navigate: true, notify: true }) }
                );
                return list;
            };
        }

        // Lecture paramètre URL ?workflow=... prioritaire, sinon workflow mémorisé
        let urlWf = null;
        try {
            const params = new URLSearchParams(window.location.search || '');
            const qw = (params.get('workflow') || params.get('wf') || '').toLowerCase();
            if (HJ_WORKFLOWS[qw]) urlWf = qw;
        } catch (_) {}

        let savedWf = null;
        let skipPortal = false;
        try {
            savedWf = localStorage.getItem(HJ_WORKFLOW_KEY);
            skipPortal = localStorage.getItem('hj_app_skip_portal_v82') === '1';
        } catch (_) {}

        if (urlWf) {
            window.setAppWorkflow(urlWf, { navigate: true, notify: false, persist: true });
        } else if (savedWf && HJ_WORKFLOWS[savedWf]) {
            window.setAppWorkflow(savedWf, { navigate: skipPortal, notify: false, persist: false });
        } else {
            const fallback = document.body.classList.contains('app-mode-simple') ? 'freewrite' : 'prod';
            window.setAppWorkflow(fallback, { navigate: false, notify: false, persist: false });
        }
    }

    // Ouverture contextuelle 1-clic des Aides au Scénario (onglet adapté à la vue en cours)
    window.openContextWritingAid = function () {
        const drawer = document.getElementById('coachDrawer');
        if (drawer && !drawer.classList.contains('hidden')) {
            if (typeof window.closeCoachDrawer === 'function') window.closeCoachDrawer();
            else drawer.classList.add('hidden');
            return;
        }
        const sub = (typeof wsSubView !== 'undefined') ? wsSubView : 'script';
        const activeView = getActiveMainViewId();
        let targetTab = 'step';
        if (activeView === 'viewWrite' && (sub === 'factsboard' || sub === 'freewrite')) {
            targetTab = 'ideas';
        }
        if (typeof window.openCoachDrawer === 'function') {
            window.openCoachDrawer(targetTab);
        } else if (typeof window.toggleCoachDrawer === 'function') {
            window.toggleCoachDrawer();
        }
    };

    // Initialisation après boot
    function initV147() {
        syncHeaderAccessButtons(document.body.classList.contains('app-mode-simple') ? 'simple' : 'full');
        applyFocusTone(focusTone);
        relocateDynamicTopbarTools();
        enhanceBinderReadability();
        renderWsScriptBreadcrumb();
        applyInspectorTabSplit();
        syncWelcomeDuplicateGuard();
        initMobileFreewriteSelection();
        initWorkflowSystem();
        setTimeout(() => {
            relocateDynamicTopbarTools();
            enhanceBinderReadability();
            renderWsScriptBreadcrumb();
            applyInspectorTabSplit();
            syncWelcomeDuplicateGuard();
            initMobileFreewriteSelection();
            initWorkflowSystem();
        }, 350);
    }

    if (typeof window.__hjInitialAppRender === 'function' && !window.__v147BootPatched) {
        window.__v147BootPatched = true;
        const _origBoot = window.__hjInitialAppRender;
        window.__hjInitialAppRender = function () {
            const res = _origBoot.apply(this, arguments);
            initV147();
            return res;
        };
    } else {
        setTimeout(initV147, 150);
    }
})();
