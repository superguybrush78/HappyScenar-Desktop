// HappyScenar — production/scene-badges.js : repères visuels scènes (badges, titres, rythme) & consolidation propre (ex-12 §7-8)
    // =========================================================================
    // V98 : REPÈRES VISUELS EXPLICITES SUR LES SCÈNES (BADGES, TITRES & RYTHME)
    // =========================================================================
    (function () {
        const SCENE_BEAT_TYPES = [
            { id: "progression", label: "🎬 Progression", cls: "sc-beat-progression" },
            { id: "bascule",     label: "⚡ Bascule",     cls: "sc-beat-bascule" },
            { id: "rupture",     label: "💔 Rupture",     cls: "sc-beat-rupture" },
            { id: "revelation",  label: "🗝️ Révélation",  cls: "sc-beat-revelation" },
            { id: "confrontation",label:"⚔️ Confrontation",cls: "sc-beat-confrontation" },
            { id: "apaisement",  label: "🕊️ Apaisement",  cls: "sc-beat-apaisement" }
        ];

        function inferBeatFromScene(scene) {
            if (scene && scene.beatType && SCENE_BEAT_TYPES.some(b => b.id === scene.beatType)) {
                return scene.beatType;
            }
            const txt = `${scene && scene.sceneTitle || ''} ${scene && scene.conflict || ''} ${scene && scene.synopsis || ''}`.toLowerCase();
            if (/rupture|trahison|bris|adieu|déchir|crash|accident|fuite/.test(txt)) return "rupture";
            if (/révélation|secret|découvr|vérité|indice|comprend|révèle/.test(txt)) return "revelation";
            if (/duel|affront|combat|confront|menace|fusillade|piège|climax/.test(txt)) return "confrontation";
            if (/bascule|déclenc|décide|accepte|franchit|changement|tournant/.test(txt)) return "bascule";
            if (/calme|paix|aube|retour|soupir|apais|réconcil|fin/.test(txt)) return "apaisement";
            return "progression";
        }

        function deriveExplicitSceneTitle(scene, stepId) {
            if (scene && typeof scene.sceneTitle === "string" && scene.sceneTitle.trim()) {
                return scene.sceneTitle.trim();
            }
            if (scene && typeof scene.conflict === "string" && scene.conflict.trim()) {
                const c = scene.conflict.trim();
                return c.length > 64 ? c.slice(0, 61).trim() + "…" : c;
            }
            if (scene && typeof scene.synopsis === "string" && scene.synopsis.trim()) {
                const firstSent = scene.synopsis.trim().split(/[.!?;\n]/)[0].trim();
                if (firstSent.length >= 6) {
                    return firstSent.length > 64 ? firstSent.slice(0, 61).trim() + "…" : firstSent;
                }
            }
            const h = (scene && scene.heading || "").trim();
            const dashParts = h.split(/\s+[—–-]{1,2}\s+/);
            if (dashParts.length > 1 && dashParts.slice(1).join(" ").trim()) {
                return dashParts.slice(1).join(" ").trim();
            }
            const cleanLoc = h.replace(/^(INT\.|EXT\.|INT\.\/EXT\.)\s*/i, "").split(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE)\b/i)[0].trim();
            const chars = ((scene && scene.characterIds) || [])
                .map(id => (appState.characters || []).find(c => c.id === id))
                .filter(Boolean)
                .map(c => c.name.split(" ")[0]);
            if (chars.length > 0 && cleanLoc) return `${chars.slice(0, 2).join(" & ")} à ${cleanLoc}`;
            if (cleanLoc) return `Scène — ${cleanLoc}`;
            return stepId && stepId > 0 ? `Scène de l'Étape ${stepId}` : "Scène en brouillon";
        }

        function getNormPlaceKey(scene) {
            if (!scene) return "";
            if (scene.locationId) return "loc_" + scene.locationId;
            const raw = (scene.heading || "")
                .replace(/^(INT\.|EXT\.|INT\.\/EXT\.)\s*/i, "")
                .split(/\s*[—–-]{1,2}\s*/)[0]
                .split(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE)\b/i)[0]
                .trim().toLowerCase();
            return raw;
        }

        function buildSceneVisualBannerHTML(scene, prevScene) {
            const beatId = inferBeatFromScene(scene);
            const beatObj = SCENE_BEAT_TYPES.find(b => b.id === beatId) || SCENE_BEAT_TYPES[0];
            const explicitTitle = deriveExplicitSceneTitle(scene, appState.currentStepId);
            const loc = scene.locationId ? (appState.locations || []).find(l => l.id === scene.locationId) : null;
            const chars = (scene.characterIds || [])
                .map(id => (appState.characters || []).find(c => c.id === id))
                .filter(Boolean);

            const samePlacePrev = prevScene && getNormPlaceKey(prevScene) && getNormPlaceKey(prevScene) === getNormPlaceKey(scene);
            const durSec = parseInt(scene.durationSec, 10) || 0;
            const pacePct = Math.min(100, Math.max(8, Math.round((durSec / 120) * 100)));

            const locHtml = loc
                ? `<span class="sc-loc-chip">${loc.image ? `<img src="${safeImageAttr(loc.image)}" alt="">` : "📍"} ${escapeHtml(loc.name)}</span>`
                : `<span class="sc-loc-chip" style="opacity:0.75;">📍 Lieu libre</span>`;

            const castHtml = chars.length > 0
                ? `<div class="sc-cast-avatars">${chars.map(c => `
                    <span class="sc-cast-chip">
                        ${c.image ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs" alt="">` : "👤"}
                        <span>${escapeHtml(c.name.split(" ")[0])}</span>
                    </span>`).join("")}</div>`
                : `<span style="font-style:italic; opacity:0.65;">Aucun perso coché</span>`;

            const linkBadge = scene.linkType
                ? `<span class="link-pill link-${escapeHtml(scene.linkType)}">→ ${escapeHtml(String(scene.linkType).toUpperCase())}</span>`
                : "";

            const repeatWarn = samePlacePrev
                ? `<span class="sc-same-loc-warn" title="Même lieu que la scène précédente : vérifiez que l'enjeu ou la dynamique change">🔁 Même lieu que la scène précédente</span>`
                : "";

            return `
            <div class="sc-vis-header">
                <div class="sc-vis-top-line">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                        <span class="sc-beat-badge ${beatObj.cls}">${beatObj.label}</span>
                        <select class="btn-mini" style="font-size:0.72rem; padding:2px 6px;" title="Choisir la fonction dramatique de la scène" onchange="updateScene(${scene.id}, 'beatType', this.value); renderScenes();">
                            ${SCENE_BEAT_TYPES.map(b => `<option value="${b.id}" ${b.id === beatId ? "selected" : ""}>${b.label}</option>`).join("")}
                        </select>
                        ${linkBadge}
                        ${repeatWarn}
                    </div>
                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="autoNameSceneExplicitly(${scene.id})" title="Générer un titre d'accroche clair à partir de l'enjeu et des personnages">✨ Titre auto</button>
                </div>

                <input type="text" class="sc-hook-input" placeholder="🏷️ Titre visuel de la scène (ex : La carte postale déchirée, L'aveu à l'hôpital...)" value="${escapeHtml(explicitTitle)}" onchange="updateScene(${scene.id}, 'sceneTitle', this.value); renderScenes();">
                <input type="text" class="sc-heading-sub-input" placeholder="INT. / EXT. LIEU - MOMENT" value="${escapeHtml(scene.heading || "")}" onchange="updateScene(${scene.id}, 'heading', this.value); renderScenes();">

                <div class="sc-vis-strip">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                        ${locHtml}
                        ${castHtml}
                    </div>
                    <div class="sc-pace-bar-wrap" style="margin-top:0;">
                        <span>⏱️ ${durSec > 0 ? durSec + "s" : "—"}</span>
                        <div class="sc-pace-track"><div class="sc-pace-fill" style="width:${durSec > 0 ? pacePct : 0}%;"></div></div>
                    </div>
                </div>
            </div>`;
        }

        window.autoNameSceneExplicitly = function (sceneId) {
            const list = appState.scenes[appState.currentStepId] || [];
            const sc = list.find(s => s.id === sceneId);
            if (!sc) return;
            sc.sceneTitle = "";
            const generated = deriveExplicitSceneTitle(sc, appState.currentStepId);
            sc.sceneTitle = generated;
            if (typeof saveData === "function") saveData();
            if (typeof renderScenes === "function") renderScenes();
            if (typeof showToast === "function") showToast("🏷️ Titre visuel mis à jour : " + generated);
        };

        // Patch renderScenes pour injecter le bandeau visuel et remplacer l'ancien input heading brut
        if (typeof window.renderScenes === "function" && !window.__v98RenderScenesPatched) {
            window.__v98RenderScenesPatched = true;
            const origRenderScenes = window.renderScenes;
            window.renderScenes = function () {
                origRenderScenes.apply(this, arguments);
                const container = document.getElementById("scenesContainer");
                if (!container) return;
                const stepScenes = appState.scenes[appState.currentStepId] || [];
                const cards = container.querySelectorAll(".card.scene-card-draggable");
                cards.forEach((card, idx) => {
                    const scene = stepScenes[idx];
                    if (!scene) return;
                    const prevScene = idx > 0 ? stepScenes[idx - 1] : null;
                    const oldHeadingGroup = card.querySelector('.form-group[style*="margin-bottom:10px"]');
                    if (oldHeadingGroup && oldHeadingGroup.querySelector('input[onchange*="heading"]')) {
                        const wrapper = document.createElement("div");
                        wrapper.innerHTML = buildSceneVisualBannerHTML(scene, prevScene);
                        oldHeadingGroup.replaceWith(wrapper.firstElementChild);
                    }
                });
            };
        }

        // Patch renderWsCorkboard pour afficher le titre visuel explicite en grand + badge d'enjeu + avatars
        if (typeof window.renderWsCorkboard === "function" && !window.__v98CorkPatched) {
            window.__v98CorkPatched = true;
            const origCork = window.renderWsCorkboard;
            window.renderWsCorkboard = function () {
                origCork.apply(this, arguments);
                const wrap = document.getElementById("wsCorkboardContent");
                if (!wrap) return;
                wrap.querySelectorAll(".ws-index-card").forEach(card => {
                    const titleEl = card.querySelector(".ws-index-title");
                    if (!titleEl) return;
                    const rawText = titleEl.textContent || "";
                    const beatId = inferBeatFromScene({ heading: rawText, synopsis: card.querySelector(".ws-index-synopsis")?.textContent || "" });
                    const beatObj = SCENE_BEAT_TYPES.find(b => b.id === beatId) || SCENE_BEAT_TYPES[0];
                    if (!card.querySelector(".sc-beat-badge")) {
                        const topBadge = document.createElement("div");
                        topBadge.style.marginBottom = "2px";
                        topBadge.innerHTML = `<span class="sc-beat-badge ${beatObj.cls}">${beatObj.label}</span>`;
                        card.insertBefore(topBadge, card.firstChild);
                    }
                    titleEl.classList.add("ws-index-hook");
                });
            };
        }
    })();


