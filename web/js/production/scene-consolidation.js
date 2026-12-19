// HappyScenar — production/scene-consolidation.js : consolidation propre — pastilles, plan & scènes visuel, zoom, resize & surlignage (ex-12 §8b)
    // =========================================================================
    
    // =========================================================================
    
    // =========================================================================
    
    // =========================================================================
    
    // =========================================================================
    
    // =========================================================================
    
    
    // =========================================================================
    // V109 : CONSOLIDATION PROPRE (PASTILLES, PLAN & SCÈNES VISUEL, ZOOM, RESIZE & SURLIGNAGE)
    // =========================================================================
    (function () {
        const STORAGE_KEY = "hj_v105_binder_width";
        const MIN_W = 220;
        const MAX_W = 540;
        const BEAT_ORDER = ["progression", "bascule", "rupture", "revelation", "confrontation", "apaisement"];
        const BEAT_META = {
            progression:   { ico: "🎬", label: "Progression",   cls: "progression" },
            bascule:       { ico: "⚡", label: "Bascule",       cls: "bascule" },
            rupture:       { ico: "💔", label: "Rupture",       cls: "rupture" },
            revelation:    { ico: "🗝️", label: "Révélation",    cls: "revelation" },
            confrontation: { ico: "⚔️", label: "Confrontation", cls: "confrontation" },
            apaisement:    { ico: "🕊️", label: "Apaisement",    cls: "apaisement" }
        };

        function clampWidth(w) {
            const maxAllowed = Math.min(MAX_W, Math.floor(window.innerWidth * 0.55));
            return Math.max(MIN_W, Math.min(maxAllowed, Math.round(w)));
        }

        function applyBinderWidth(w, persist = true) {
            const binder = document.getElementById("wsBinder");
            if (!binder || window.innerWidth <= 1020) return;
            const cw = clampWidth(w);
            binder.style.width = cw + "px";
            binder.style.flexBasis = cw + "px";
            if (persist) {
                try { localStorage.setItem(STORAGE_KEY, String(cw)); } catch (_) {}
            }
        }

        window.adjustWsBinderWidth = function (delta) {
            const binder = document.getElementById("wsBinder");
            if (!binder) return;
            applyBinderWidth((binder.getBoundingClientRect().width || 286) + delta, true);
        };

        function ensureResizerAndControls() {
            const binder = document.getElementById("wsBinder");
            if (!binder) return;

            if (!binder.querySelector(".ws-binder-resizer")) {
                const handle = document.createElement("div");
                handle.className = "ws-binder-resizer";
                handle.title = "Glisser pour élargir ou réduire la colonne Plan & Scènes";

                let startX = 0;
                let startW = 286;
                const isInverse = () => document.body.classList.contains("layout-inverse");

                const onMouseMove = (e) => {
                    const dx = e.clientX - startX;
                    applyBinderWidth(isInverse() ? (startW - dx) : (startW + dx), false);
                };
                const onMouseUp = () => {
                    handle.classList.remove("resizing");
                    document.body.style.cursor = "";
                    document.body.style.userSelect = "";
                    window.removeEventListener("mousemove", onMouseMove);
                    window.removeEventListener("mouseup", onMouseUp);
                    applyBinderWidth(binder.getBoundingClientRect().width || 286, true);
                };

                handle.addEventListener("mousedown", (e) => {
                    if (window.innerWidth <= 1020) return;
                    e.preventDefault();
                    e.stopPropagation();
                    startX = e.clientX;
                    startW = binder.getBoundingClientRect().width || 286;
                    handle.classList.add("resizing");
                    document.body.style.cursor = "col-resize";
                    document.body.style.userSelect = "none";
                    window.addEventListener("mousemove", onMouseMove);
                    window.addEventListener("mouseup", onMouseUp);
                });
                binder.appendChild(handle);
            }

            const headTop = binder.querySelector(".ws-binder-head > div");
            if (headTop && !headTop.querySelector("#wsBinderWidenBtn")) {
                const btnGroup = headTop.querySelector("div");
                if (btnGroup) {
                    const shrinkBtn = document.createElement("button");
                    shrinkBtn.type = "button";
                    shrinkBtn.id = "wsBinderShrinkBtn";
                    shrinkBtn.className = "btn-mini";
                    shrinkBtn.textContent = "−";
                    shrinkBtn.title = "Réduire la largeur de la colonne";
                    shrinkBtn.onclick = (e) => { e.stopPropagation(); window.adjustWsBinderWidth(-45); };

                    const widenBtn = document.createElement("button");
                    widenBtn.type = "button";
                    widenBtn.id = "wsBinderWidenBtn";
                    widenBtn.className = "btn-mini";
                    widenBtn.textContent = "+";
                    widenBtn.title = "Élargir la colonne Plan & Scènes";
                    widenBtn.onclick = (e) => { e.stopPropagation(); window.adjustWsBinderWidth(55); };

                    btnGroup.prepend(shrinkBtn);
                    btnGroup.insertBefore(widenBtn, shrinkBtn.nextSibling);
                }
            }

            try {
                const saved = parseInt(localStorage.getItem(STORAGE_KEY) || "", 10);
                if (!Number.isNaN(saved) && saved >= MIN_W) applyBinderWidth(saved, false);
            } catch (_) {}
        }

        function resolveBeatId(scene) {
            if (scene && scene.beatType && BEAT_META[scene.beatType]) return scene.beatType;
            const txt = `${scene && scene.sceneTitle || ''} ${scene && scene.conflict || ''} ${scene && scene.synopsis || ''} ${scene && scene.heading || ''}`.toLowerCase();
            if (/rupture|trahison|bris|adieu|déchir|crash|accident|fuite|menott/.test(txt)) return "rupture";
            if (/révélation|secret|découvr|vérité|indice|comprend|révèle|fausse/.test(txt)) return "revelation";
            if (/duel|affront|combat|confront|menace|fusillade|piège|climax|métro|panne/.test(txt)) return "confrontation";
            if (/bascule|déclenc|décide|accepte|franchit|changement|tournant|tarif/.test(txt)) return "bascule";
            if (/calme|paix|aube|retour|soupir|apais|réconcil|fin/.test(txt)) return "apaisement";
            return "progression";
        }

        function resolveSceneTitle(scene, stepId) {
            if (typeof deriveExplicitSceneTitle === "function") return deriveExplicitSceneTitle(scene, stepId);
            if (scene && typeof scene.sceneTitle === "string" && scene.sceneTitle.trim()) return scene.sceneTitle.trim();
            if (scene && typeof scene.conflict === "string" && scene.conflict.trim()) return scene.conflict.trim();
            return (scene && scene.heading) ? scene.heading.trim() : "Scène";
        }

        function resolveSceneSubline(scene) {
            const parts = [];
            if (scene && scene.heading && String(scene.heading).trim()) parts.push(String(scene.heading).trim());
            const charIds = (scene && Array.isArray(scene.characterIds)) ? scene.characterIds : [];
            if (charIds.length > 0 && typeof appState === "object" && Array.isArray(appState.characters)) {
                const names = charIds
                    .map(id => appState.characters.find(c => String(c.id) === String(id)))
                    .filter(Boolean)
                    .map(c => String(c.name || "").split(" ")[0])
                    .filter(Boolean);
                if (names.length > 0) parts.push(names.slice(0, 3).join(", "));
            }
            return parts.join(" • ");
        }

        function resolveSceneThumbSrc(scene) {
            if (!scene) return "";
            if (typeof getSceneEffectiveImage === "function") {
                const eff = getSceneEffectiveImage(scene);
                if (eff && String(eff).trim()) return eff;
            }
            return (scene.image && String(scene.image).trim()) ? scene.image : "";
        }

        function makePillButtonHtml(sc, stepId, extraStyle = "") {
            const beatId = resolveBeatId(sc);
            const meta = BEAT_META[beatId] || BEAT_META.progression;
            const stAttr = extraStyle ? ` style="${extraStyle}"` : "";
            return `<button type="button" class="ws-beat-pill-btn ${meta.cls}"${stAttr} onclick="window.openSceneBeatPicker(event, ${stepId}, ${sc.id})" title="${meta.label} — Cliquer pour choisir une pastille">${meta.ico}</button>`;
        }

        function closeBeatPicker() {
            const pop = document.getElementById("wsBeatPickerPopover");
            if (pop) pop.remove();
        }

        function refreshAllSceneViews(stepId) {
            if (typeof saveData === "function") saveData();
            if (typeof window.renderWsBinder === "function") window.renderWsBinder();
            if (typeof window.renderStepsList === "function") window.renderStepsList();
            if (typeof window.renderWsCorkboard === "function") window.renderWsCorkboard();
            if (typeof window.renderWsScriptSheet === "function") window.renderWsScriptSheet();
            if (typeof window.renderScenes === "function" && Number(appState.currentStepId) === Number(stepId)) {
                window.renderScenes();
            }
        }

        window.setSceneBeatFromBinder = function (stepId, sceneId, beatId) {
            const list = appState.scenes[stepId] || [];
            const sc = list.find(s => String(s.id) === String(sceneId));
            if (!sc || !BEAT_META[beatId]) return;
            sc.beatType = beatId;
            closeBeatPicker();
            refreshAllSceneViews(stepId);
            if (typeof showToast === "function") showToast(`${BEAT_META[beatId].ico} Fonction : ${BEAT_META[beatId].label}`);
        };

        window.openSceneBeatPicker = function (ev, stepId, sceneId) {
            if (ev) { ev.preventDefault(); ev.stopPropagation(); }
            closeBeatPicker();
            const list = appState.scenes[stepId] || [];
            const sc = list.find(s => String(s.id) === String(sceneId));
            if (!sc) return;
            const curBeat = resolveBeatId(sc);

            const pop = document.createElement("div");
            pop.id = "wsBeatPickerPopover";
            pop.className = "ws-beat-picker-popover";
            pop.innerHTML = `<div style="font-size:0.68rem; color:var(--text-muted); font-weight:800; padding:2px 4px 4px 4px; text-transform:uppercase;">Choisir la pastille</div>` +
                BEAT_ORDER.map(bid => {
                    const m = BEAT_META[bid];
                    return `<button type="button" class="ws-beat-picker-opt ${bid === curBeat ? "active" : ""}" onclick="event.stopPropagation(); window.setSceneBeatFromBinder(${stepId}, ${sc.id}, '${bid}')"><span>${m.ico}</span><span>${m.label}</span></button>`;
                }).join("");

            document.body.appendChild(pop);
            const rect = (ev && ev.currentTarget) ? ev.currentTarget.getBoundingClientRect() : { left: 120, bottom: 120 };
            pop.style.left = Math.max(8, Math.min(window.innerWidth - 190, rect.left)) + "px";
            pop.style.top = Math.max(8, Math.min(window.innerHeight - 230, rect.bottom + 4)) + "px";

            setTimeout(() => {
                const onDocClick = (e) => {
                    if (!pop.contains(e.target)) {
                        closeBeatPicker();
                        document.removeEventListener("click", onDocClick);
                    }
                };
                document.addEventListener("click", onDocClick);
            }, 0);
        };

        function renderVisualBinderRow(rowEl, sc, stepId, indexNum) {
            if (!rowEl || !sc) return;
            const beatId = resolveBeatId(sc);
            const meta = BEAT_META[beatId] || BEAT_META.progression;
            const title = resolveSceneTitle(sc, stepId);
            const sub = resolveSceneSubline(sc);
            const thumb = resolveSceneThumbSrc(sc);

            BEAT_ORDER.forEach(bid => rowEl.classList.remove("beat-" + bid));
            rowEl.classList.add("beat-" + beatId);

            const thumbHtml = thumb
                ? `<span class="ws-binder-thumb-wrap" title="Survoler pour agrandir"><img class="ws-binder-thumb" src="${safeImageAttr(thumb)}" alt=""></span>`
                : `<span class="ws-binder-thumb-empty">${indexNum + 1}</span>`;

            rowEl.innerHTML = `
                ${thumbHtml}
                <div class="ws-binder-scene-col">
                    <div class="ws-binder-scene-top">
                        ${makePillButtonHtml(sc, stepId)}
                        <span class="ws-binder-scene-title" title="[${meta.label}] ${escapeHtml(title)}">${escapeHtml(title)}</span>
                    </div>
                    ${sub ? `<div class="ws-binder-scene-sub" title="${escapeHtml(sub)}">${escapeHtml(sub)}</div>` : ""}
                </div>
            `;
        }

        function filterScenesForSearch(stepId, q) {
            return (appState.scenes[stepId] || []).filter(sc => {
                if (!q) return true;
                return (sc.sceneTitle || "").toLowerCase().includes(q)
                    || (sc.heading || "").toLowerCase().includes(q)
                    || (sc.synopsis || "").toLowerCase().includes(q)
                    || (sc.dialogue || "").toLowerCase().includes(q);
            });
        }

        if (typeof window.renderWsBinder === "function" && !window.__v109BinderPatched) {
            window.__v109BinderPatched = true;
            const origBinder = window.renderWsBinder;
            window.renderWsBinder = function () {
                origBinder.apply(this, arguments);
                ensureResizerAndControls();
                const tree = document.getElementById("wsBinderTree");
                if (!tree) return;
                const q = (document.getElementById("wsBinderSearch")?.value || "").trim().toLowerCase();

                tree.querySelectorAll(".ws-binder-step-row").forEach(r => {
                    const spans = r.querySelectorAll("span");
                    if (spans.length >= 2) {
                        const cntSpan = spans[1];
                        const n = parseInt((cntSpan.textContent || "").trim(), 10) || 0;
                        cntSpan.classList.add("ws-step-count-pill");
                        if (n > 0) cntSpan.classList.add("has-scenes");
                    }
                });

                const inboxBox = tree.querySelector(".ws-binder-inbox .ws-binder-scenes");
                if (inboxBox) {
                    const inboxScenes = filterScenesForSearch(0, q);
                    inboxBox.querySelectorAll(".ws-binder-scene").forEach((row, i) => renderVisualBinderRow(row, inboxScenes[i], 0, i));
                }

                let stepCounter = 0;
                tree.querySelectorAll(".ws-binder-step").forEach(stepEl => {
                    let stepId = parseInt(stepEl.getAttribute("data-step-id"), 10);
                    if (!stepId) { stepCounter += 1; stepId = stepCounter; }
                    const scenesBox = stepEl.querySelector(".ws-binder-scenes");
                    if (!scenesBox) return;
                    const scenes = filterScenesForSearch(stepId, q);
                    scenesBox.querySelectorAll(".ws-binder-scene").forEach((row, i) => renderVisualBinderRow(row, scenes[i], stepId, i));
                });
            };
        }

        if (typeof window.renderWsCorkboard === "function" && !window.__v109CorkPatched) {
            window.__v109CorkPatched = true;
            const origCork = window.renderWsCorkboard;
            window.renderWsCorkboard = function () {
                origCork.apply(this, arguments);
                const wrap = document.getElementById("wsCorkboardContent");
                if (!wrap) return;
                wrap.querySelectorAll(".ws-cork-section").forEach(sec => {
                    const dropAttr = sec.getAttribute("ondrop") || "";
                    const m = dropAttr.match(/wsCorkDropOnStep\(event,\s*(\d+)/);
                    const stepId = m ? parseInt(m[1], 10) : 0;
                    const list = appState.scenes[stepId] || [];
                    sec.querySelectorAll(".ws-index-card").forEach((card, idx) => {
                        const sc = list[idx];
                        if (!sc || card.querySelector(".ws-beat-pill-btn")) return;
                        const titleEl = card.querySelector(".ws-index-title");
                        if (!titleEl) return;
                        const meta = BEAT_META[resolveBeatId(sc)] || BEAT_META.progression;
                        const row = document.createElement("div");
                        row.className = "ws-cork-card-head";
                        row.innerHTML = `${makePillButtonHtml(sc, stepId)}<span style="flex:1; min-width:0;">${titleEl.innerHTML}</span>`;
                        row.title = `[${meta.label}]`;
                        titleEl.replaceWith(row);
                    });
                });
            };
        }

        if (typeof window.renderWsScriptSheet === "function" && !window.__v109ScriptPatched) {
            window.__v109ScriptPatched = true;
            const origScript = window.renderWsScriptSheet;
            window.renderWsScriptSheet = function () {
                origScript.apply(this, arguments);
                const page = document.getElementById("wsScriptPage");
                if (!page) return;
                const sc = (typeof wsFindScene === "function") ? wsFindScene(wsActiveStepId, wsActiveSceneId) : null;
                if (!sc) return;
                const navLeft = page.querySelector(".ws-page-scene-nav > div:first-child");
                if (!navLeft || navLeft.querySelector(".ws-beat-pill-btn")) return;
                const meta = BEAT_META[resolveBeatId(sc)] || BEAT_META.progression;
                const wrap = document.createElement("span");
                wrap.className = "ws-script-beat-bar";
                wrap.innerHTML = `${makePillButtonHtml(sc, wsActiveStepId)}<span style="font-size:0.72rem; font-weight:700; color:var(--text-muted);">${meta.label}</span>`;
                navLeft.prepend(wrap);
            };
        }

        if (typeof window.renderScenes === "function" && !window.__v109ScenesPatched) {
            window.__v109ScenesPatched = true;
            const origScenes = window.renderScenes;
            window.renderScenes = function () {
                origScenes.apply(this, arguments);
                const container = document.getElementById("scenesContainer");
                if (!container) return;
                const stepId = Number(appState.currentStepId || 1);
                const list = appState.scenes[stepId] || [];
                container.querySelectorAll(".scene-card-draggable").forEach((card, idx) => {
                    const sc = list[idx];
                    if (!sc || card.querySelector(".ws-beat-pill-btn")) return;
                    const firstInput = card.querySelector("input[type='text']");
                    if (!firstInput || !firstInput.parentElement) return;
                    const meta = BEAT_META[resolveBeatId(sc)] || BEAT_META.progression;
                    const row = document.createElement("div");
                    row.style.cssText = "display:flex; align-items:center; gap:8px; margin-bottom:6px;";
                    firstInput.style.cssText += "margin-bottom:0; flex:1; min-width:0;";
                    firstInput.parentElement.insertBefore(row, firstInput);
                    row.innerHTML = `${makePillButtonHtml(sc, stepId, "width:26px; height:26px; font-size:0.88rem;")}<span style="font-size:0.74rem; font-weight:700; color:var(--text-muted); white-space:nowrap;">${meta.label}</span>`;
                    row.appendChild(firstInput);
                });
            };
        }

        function syncBackdropMetrics() {
            const ta = document.getElementById("freeDraftTextarea");
            const bd = document.getElementById("fwHighlightBackdrop");
            if (!ta || !bd) return;
            const cs = window.getComputedStyle(ta);
            [
                ["font-family", "fontFamily"],
                ["font-size", "fontSize"],
                ["font-weight", "fontWeight"],
                ["line-height", "lineHeight"],
                ["letter-spacing", "letterSpacing"],
                ["word-spacing", "wordSpacing"],
                ["padding-top", "paddingTop"],
                ["padding-right", "paddingRight"],
                ["padding-bottom", "paddingBottom"],
                ["padding-left", "paddingLeft"]
            ].forEach(([cssName, jsProp]) => {
                bd.style.setProperty(cssName, cs[jsProp], "important");
            });
            bd.style.width = ta.clientWidth + "px";
            bd.scrollTop = ta.scrollTop;
            bd.scrollLeft = ta.scrollLeft;
        }

        const origUpdate = window.updateFwHighlightBackdrop;
        if (typeof origUpdate === "function" && !window.__v109HighlightPatched) {
            window.__v109HighlightPatched = true;
            window.updateFwHighlightBackdrop = function () {
                origUpdate.apply(this, arguments);
                syncBackdropMetrics();
            };
        }

        const ta = document.getElementById("freeDraftTextarea");
        const bd = document.getElementById("fwHighlightBackdrop");
        if (ta && bd && !ta.__v109Bound) {
            ta.__v109Bound = true;
            const onSync = () => {
                syncBackdropMetrics();
                if (typeof window.updateFwHighlightBackdrop === "function") window.updateFwHighlightBackdrop();
            };
            ta.addEventListener("input", onSync);
            ta.addEventListener("scroll", () => { bd.scrollTop = ta.scrollTop; bd.scrollLeft = ta.scrollLeft; });
            window.addEventListener("resize", onSync);
            setTimeout(onSync, 120);
        }

        ensureResizerAndControls();
        if (document.getElementById("wsBinderTree") && typeof window.renderWsBinder === "function") {
            window.renderWsBinder();
        }
    })();

