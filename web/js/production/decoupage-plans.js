// HappyScenar — production/decoupage-plans.js : découpage technique multi-plans + animatique plans (ex-12 §2)
    // =========================================================================
    // V93 — MODULE 2 : DÉCOUPAGE TECHNIQUE MULTI-PLANS + ANIMATIQUE PLANS
    // =========================================================================
    (function () {
        const SHOT_TYPES = [
            { val: "Extreme wide establishing shot", label: "Très grand plan d'ensemble" },
            { val: "Wide establishing shot", label: "Plan large / Ensemble" },
            { val: "Medium wide shot", label: "Plan moyen" },
            { val: "Cowboy medium shot", label: "Plan américain" },
            { val: "Medium waist shot", label: "Plan taille" },
            { val: "Medium close-up", label: "Plan rapproché poitrine" },
            { val: "Close-up portrait", label: "Gros plan" },
            { val: "Extreme close-up on eyes", label: "Très gros plan (regard)" },
            { val: "Macro insert detail shot", label: "Insert (objet / indice)" }
        ];

        const SHOT_ANGLES = [
            { val: "eye-level angle", label: "Niveau des yeux" },
            { val: "dramatic low-angle looking up", label: "Contre-plongée" },
            { val: "gentle high-angle looking down", label: "Plongée" },
            { val: "top-down bird's-eye view", label: "Zénithal" },
            { val: "tilted dutch angle", label: "Plan cassé (Dutch)" },
            { val: "over-the-shoulder framing", label: "Par-dessus l'épaule (OTS)" },
            { val: "first-person POV shot", label: "Vue subjective (POV)" }
        ];

        const SHOT_MOTIONS = [
            { val: "Static tripod shot", label: "Plan fixe" },
            { val: "Slow cinematic dolly-in camera movement", label: "Travelling avant lent" },
            { val: "Gentle slow pull-back", label: "Travelling arrière lent" },
            { val: "Smooth lateral tracking shot", label: "Travelling latéral" },
            { val: "Subtle handheld camera movement", label: "Caméra épaule" },
            { val: "Slow panoramic pan", label: "Panoramique" },
            { val: "Sweeping crane shot", label: "Grue ascendante" },
            { val: "Slow orbital arc around subject", label: "Orbite lente" },
            { val: "Cinematic dolly zoom vertigo effect", label: "Dolly Zoom (Vertigo)" }
        ];

        const FOCALS = ["16mm", "24mm", "35mm", "50mm", "85mm", "135mm"];

        let activeStepId = null;
        let activeSceneId = null;
        let mpAnimSlides = [];
        let mpAnimIdx = 0;
        let mpAnimTimer = null;
        let mpAnimPlaying = true;
        let mpAnimShowInfo = true;

        function esc(s) {
            if (typeof escapeHtml === "function") return escapeHtml(s || "");
            return String(s || "")
                .replace(/&/g, "&amp;").replace(/</g, "&lt;")
                .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        function safeImg(url) {
            if (!url) return "";
            if (typeof safeImageAttr === "function") return safeImageAttr(url);
            return esc(url);
        }

        function notify(msg) {
            if (typeof showToast === "function") showToast(msg);
        }

        function persist() {
            if (typeof saveData === "function") saveData();
        }

        function getAllScenesFlat() {
            const res = [];
            const baseSteps = (typeof HERO_STEPS !== "undefined" && Array.isArray(HERO_STEPS))
                ? HERO_STEPS
                : Array.from({ length: 12 }, (_, i) => ({ id: i + 1, title: `Étape ${i + 1}` }));

            const steps = [{ id: 0, title: "0. Non classé" }, ...baseSteps];
            steps.forEach(st => {
                const list = (appState && appState.scenes && appState.scenes[st.id]) || [];
                list.forEach((sc, idx) => {
                    res.push({ stepId: st.id, stepTitle: st.title, sceneNum: idx + 1, scene: sc });
                });
            });
            return res;
        }

        function letterFor(index) {
            const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
            return letters[index] || String(index + 1);
        }

        function renumberShots(scene, sceneOrderNum) {
            if (!Array.isArray(scene.shots)) scene.shots = [];
            const prefix = sceneOrderNum || 1;
            scene.shots.forEach((sh, i) => {
                sh.code = `${prefix}${letterFor(i)}`;
            });
        }

        function ensureSceneShots(scene, sceneOrderNum) {
            if (!Array.isArray(scene.shots) || scene.shots.length === 0) {
                scene.shots = [{
                    id: "sh_" + Date.now() + "_0",
                    code: `${sceneOrderNum || 1}A`,
                    shotType: "Medium wide shot",
                    shotLabelFr: "Plan moyen",
                    angle: "eye-level angle",
                    motion: "Static tripod shot",
                    motionLabelFr: "Plan fixe",
                    focal: "35mm",
                    durationSec: Number(scene.durationSec) || 5,
                    note: scene.synopsis ? scene.synopsis.slice(0, 120) : "",
                    image: ""
                }];
            } else {
                renumberShots(scene, sceneOrderNum);
            }
            return scene.shots;
        }

        function injectStyles() {
            let st = document.getElementById("v93MultiPlansCSS");
            if (!st) {
                st = document.createElement("style");
                st.id = "v93MultiPlansCSS";
                document.head.appendChild(st);
            }
            st.textContent = `
                .mp-modal-box { max-width: 980px !important; max-height: 92vh; display: flex; flex-direction: column; overflow: hidden; border-color: var(--ai-cyan); }
                .mp-list { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding-right: 4px; margin-top: 10px; }
                .mp-shot-card { display: grid; grid-template-columns: 185px 1fr; gap: 12px; background: var(--bg-dark); border: 1px solid var(--border); border-left: 4px solid var(--ai-cyan); border-radius: 8px; padding: 10px; }
                .mp-shot-thumb { width: 100%; aspect-ratio: 16/9; border-radius: 6px; border: 1px dashed var(--border); background: #0a0d12; overflow: hidden; display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative; }
                .mp-shot-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
                .mp-code-badge { position: absolute; top: 5px; left: 5px; background: rgba(6,182,212,0.92); color: #07131c; font-weight: 800; font-size: 0.72rem; padding: 2px 7px; border-radius: 10px; }
                .mp-grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-bottom: 7px; }
                .mp-grid-4 select, .mp-grid-4 input { padding: 5px 7px !important; font-size: 0.78rem !important; }
                .mp-anim-overlay { position: fixed; inset: 0; height: 100dvh; background: #06080c; z-index: 3100; display: flex; flex-direction: column; justify-content: space-between; padding: 16px 24px; overflow: hidden; }
                .mp-anim-stage { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 350px; gap: 14px; align-items: stretch; margin: 10px 0; overflow: hidden; }
                .mp-anim-stage.info-hidden { grid-template-columns: 1fr; }
                .mp-anim-vis { min-width: 0; min-height: 0; width: 100%; height: 100%; background: #0b0f17; border: 2px solid var(--ai-cyan); border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 6px; }
                .mp-anim-vis img { max-width: 100%; max-height: 100%; width: 100%; height: 100%; object-fit: contain; display: block; }
                .mp-anim-info { min-height: 0; background: #10151f; border: 1px solid var(--border); border-left: 3px solid var(--accent); border-radius: 8px; padding: 14px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
                .mp-anim-progress { width: 100%; max-width: 960px; height: 4px; background: #262b33; border-radius: 2px; margin: 0 auto 8px auto; overflow: hidden; }
                .mp-anim-progress-fill { height: 100%; background: var(--ai-cyan); width: 0%; transition: width 0.2s linear; }
                @media (max-width: 860px) {
                    .mp-shot-card, .mp-grid-4 { grid-template-columns: 1fr; }
                    .mp-anim-overlay { padding: 12px; }
                    .mp-anim-stage { display: flex; flex-direction: column; overflow-y: auto; }
                    .mp-anim-vis { flex: 0 0 auto; height: 38dvh; }
                    .mp-anim-stage.info-hidden .mp-anim-vis { height: 70dvh; }
                    .mp-anim-info { flex: 1 1 auto; border-left: none; border-top: 3px solid var(--accent); }
                }
            `;
        }

        function ensureModals() {
            if (!document.getElementById("v93MultiPlansModal")) {
                const m = document.createElement("div");
                m.id = "v93MultiPlansModal";
                m.className = "modal-overlay hidden";
                m.onclick = (e) => { if (e.target === m) closeMultiPlansModal(); };
                m.innerHTML = `
                    <div class="modal-box mp-modal-box">
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; flex-shrink:0;">
                            <div>
                                <h3 style="color:#67e8f9; margin:0;">🎞️ Découpage Technique Multi-Plans</h3>
                                <p style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">Découpez chaque scène en plans numérotés (1A, 1B, 1C…), choisissez cadrage &amp; mouvement, puis lancez l'Animatique Multi-Plans.</p>
                            </div>
                            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                <button type="button" class="btn" style="background:var(--ai-cyan); color:#07131c;" onclick="openMultiPlansAnimatic()">▶️ Animatique Multi-Plans</button>
                                <button type="button" class="btn btn-secondary" onclick="closeMultiPlansModal()">✕ Fermer</button>
                            </div>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:10px; flex-shrink:0;">
                            <select id="mpSceneSelector" style="flex:1; min-width:220px; padding:7px 10px; font-size:0.84rem;" onchange="mpSelectSceneFromDropdown(this.value)"></select>
                            <button type="button" class="btn" onclick="mpAddShot()">+ Ajouter un plan</button>
                        </div>
                        <div id="mpShotsList" class="mp-list"></div>
                    </div>
                `;
                document.body.appendChild(m);
            }

            if (!document.getElementById("v93MpAnimOverlay")) {
                const a = document.createElement("div");
                a.id = "v93MpAnimOverlay";
                a.className = "mp-anim-overlay hidden";
                a.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; flex-shrink:0;">
                        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            <strong id="mpAnimTitle" style="color:var(--accent);">ANIMATIQUE MULTI-PLANS</strong>
                            <span id="mpAnimBadge" class="badge" style="color:#67e8f9; border:1px solid rgba(6,182,212,0.5);">Plan 1A</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span id="mpAnimCounter" style="font-size:0.84rem; color:var(--text-muted);">1 / 1</span>
                            <button type="button" class="btn btn-secondary" onclick="closeMultiPlansAnimatic()">✕ Quitter (Échap)</button>
                        </div>
                    </div>
                    <div class="mp-anim-stage" id="mpAnimStage">
                        <div class="mp-anim-vis" id="mpAnimVis"></div>
                        <div class="mp-anim-info" id="mpAnimInfo"></div>
                    </div>
                    <div style="flex-shrink:0;">
                        <div class="mp-anim-progress"><div class="mp-anim-progress-fill" id="mpAnimProgressFill"></div></div>
                        <div style="display:flex; justify-content:center; align-items:center; gap:10px; flex-wrap:wrap;">
                            <button type="button" class="btn btn-secondary" onclick="mpAnimStep(-1)">⏮️ Précédent</button>
                            <button type="button" class="btn" id="mpAnimPlayBtn" onclick="mpAnimTogglePlay()">⏸️ Pause</button>
                            <button type="button" class="btn btn-secondary" onclick="mpAnimStep(1)">Suivant ⏭️</button>
                            <button type="button" class="btn btn-secondary" id="mpAnimInfoBtn" onclick="mpAnimToggleInfo()">💬 Masquer texte</button>
                            <button type="button" class="btn btn-secondary" id="mpAnimVoiceBtn" onclick="mpAnimToggleVoice()">🗣️ Voix : ON</button>
                        </div>
                    </div>
                `;
                document.body.appendChild(a);
            }
        }

        window.openMultiPlansModal = function (stepId, sceneId) {
            injectStyles();
            ensureModals();
            const all = getAllScenesFlat();
            if (!all.length) {
                notify("Ajoutez d'abord au moins une scène pour créer un découpage multi-plans.");
                return;
            }
            const target = (stepId !== undefined && stepId !== null && sceneId !== undefined && sceneId !== null)
                ? (all.find(x => String(x.stepId) === String(stepId) && String(x.scene.id) === String(sceneId)) || all[0])
                : (all.find(x => x.stepId === appState.currentStepId) || all[0]);

            activeStepId = target.stepId;
            activeSceneId = target.scene.id;

            const sel = document.getElementById("mpSceneSelector");
            sel.innerHTML = all.map((item, idx) => {
                const count = (item.scene.shots && item.scene.shots.length) ? ` (${item.scene.shots.length} plans)` : "";
                const key = `${item.stepId}::${item.scene.id}`;
                const isSel = (String(item.stepId) === String(activeStepId) && String(item.scene.id) === String(activeSceneId));
                return `<option value="${key}" ${isSel ? "selected" : ""}>É.${item.stepId} — #${idx + 1} ${esc(item.scene.heading || "Scène sans titre")}${count}</option>`;
            }).join("");

            renderMultiPlansList();
            document.getElementById("v93MultiPlansModal").classList.remove("hidden");
        };

        window.closeMultiPlansModal = function () {
            const m = document.getElementById("v93MultiPlansModal");
            if (m) m.classList.add("hidden");
            refreshSceneCardBadges();
        };

        window.mpSelectSceneFromDropdown = function (val) {
            const [stId, scId] = String(val).split("::");
            activeStepId = Number(stId);
            activeSceneId = isNaN(Number(scId)) ? scId : Number(scId);
            renderMultiPlansList();
        };

        function getActiveSceneContext() {
            const all = getAllScenesFlat();
            const idx = all.findIndex(x => String(x.stepId) === String(activeStepId) && String(x.scene.id) === String(activeSceneId));
            if (idx === -1) return null;
            return { ...all[idx], globalNum: idx + 1 };
        }

        function renderMultiPlansList() {
            const container = document.getElementById("mpShotsList");
            const ctx = getActiveSceneContext();
            if (!ctx || !container) return;
            const scene = ctx.scene;
            const shots = ensureSceneShots(scene, ctx.globalNum);

            container.innerHTML = shots.map((sh, i) => {
                const rawImg = sh.image || scene.image || "";
                const safeUrl = safeImg(rawImg);
                return `
                <div class="mp-shot-card">
                    <div>
                        <div class="mp-shot-thumb" onclick="document.getElementById('mpImgInput_${i}').click()" title="Cliquer pour importer une image propre à ce plan">
                            <span class="mp-code-badge">Plan ${esc(sh.code)}</span>
                            ${safeUrl ? `<img src="${safeUrl}" alt="Plan ${esc(sh.code)}">` : `<span style="font-size:0.76rem; color:var(--text-muted); text-align:center; padding:8px;">📷 Visuel du plan<br>(repli scène)</span>`}
                        </div>
                        <input type="file" id="mpImgInput_${i}" accept="image/*" style="display:none" onchange="mpUploadShotImage(${i}, event)">
                        <div style="display:flex; gap:4px; margin-top:5px; justify-content:center; flex-wrap:wrap;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('mpImgInput_${i}').click()">📁 Image</button>
                            ${sh.image ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="mpUpdateShot(${i}, 'image', '')">✕</button>` : ""}
                            <button type="button" class="btn-mini" onclick="mpMoveShot(${i}, -1)" ${i === 0 ? "disabled" : ""} title="Monter">↑</button>
                            <button type="button" class="btn-mini" onclick="mpMoveShot(${i}, 1)" ${i === shots.length - 1 ? "disabled" : ""} title="Descendre">↓</button>
                            ${shots.length > 1 ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="mpDeleteShot(${i})" title="Supprimer ce plan">🗑️</button>` : ""}
                        </div>
                    </div>
                    <div>
                        <div class="mp-grid-4">
                            <select onchange="mpUpdateShotType(${i}, this.value)" title="Valeur de plan">
                                ${SHOT_TYPES.map(t => `<option value="${esc(t.val)}" ${sh.shotType === t.val ? "selected" : ""}>${esc(t.label)}</option>`).join("")}
                            </select>
                            <select onchange="mpUpdateShot(${i}, 'angle', this.value)" title="Angle caméra">
                                ${SHOT_ANGLES.map(a => `<option value="${esc(a.val)}" ${sh.angle === a.val ? "selected" : ""}>${esc(a.label)}</option>`).join("")}
                            </select>
                            <select onchange="mpUpdateShotMotion(${i}, this.value)" title="Mouvement caméra">
                                ${SHOT_MOTIONS.map(m => `<option value="${esc(m.val)}" ${sh.motion === m.val ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
                            </select>
                            <div style="display:flex; gap:4px;">
                                <select style="flex:1;" onchange="mpUpdateShot(${i}, 'focal', this.value)" title="Focale">
                                    ${FOCALS.map(f => `<option value="${f}" ${sh.focal === f ? "selected" : ""}>${f}</option>`).join("")}
                                </select>
                                <input type="number" min="1" max="120" value="${Number(sh.durationSec) || 4}" style="width:54px;" onchange="mpUpdateShot(${i}, 'durationSec', Number(this.value) || 4)" title="Durée du plan (sec)">
                            </div>
                        </div>
                        <textarea rows="2" placeholder="Note de cadrage / action précise de ce plan..." onchange="mpUpdateShot(${i}, 'note', this.value)">${esc(sh.note || "")}</textarea>
                    </div>
                </div>`;
            }).join("");
        }

        window.mpAddShot = function () {
            const ctx = getActiveSceneContext();
            if (!ctx) return;
            const shots = ensureSceneShots(ctx.scene, ctx.globalNum);
            shots.push({
                id: "sh_" + Date.now() + "_" + shots.length,
                code: "",
                shotType: "Close-up portrait",
                shotLabelFr: "Gros plan",
                angle: "eye-level angle",
                motion: "Slow cinematic dolly-in camera movement",
                motionLabelFr: "Travelling avant lent",
                focal: "50mm",
                durationSec: 4,
                note: "",
                image: ""
            });
            renumberShots(ctx.scene, ctx.globalNum);
            persist();
            renderMultiPlansList();
            notify(`Plan ${shots[shots.length - 1].code} ajouté !`);
        };

        window.mpUpdateShot = function (index, field, value) {
            const ctx = getActiveSceneContext();
            if (!ctx || !ctx.scene.shots || !ctx.scene.shots[index]) return;
            ctx.scene.shots[index][field] = value;
            persist();
            if (field === "image") renderMultiPlansList();
        };

        window.mpUpdateShotType = function (index, val) {
            const ctx = getActiveSceneContext();
            if (!ctx || !ctx.scene.shots || !ctx.scene.shots[index]) return;
            const found = SHOT_TYPES.find(t => t.val === val);
            ctx.scene.shots[index].shotType = val;
            ctx.scene.shots[index].shotLabelFr = found ? found.label : val;
            persist();
        };

        window.mpUpdateShotMotion = function (index, val) {
            const ctx = getActiveSceneContext();
            if (!ctx || !ctx.scene.shots || !ctx.scene.shots[index]) return;
            const found = SHOT_MOTIONS.find(m => m.val === val);
            ctx.scene.shots[index].motion = val;
            ctx.scene.shots[index].motionLabelFr = found ? found.label : val;
            persist();
        };

        window.mpMoveShot = function (index, delta) {
            const ctx = getActiveSceneContext();
            if (!ctx || !ctx.scene.shots) return;
            const next = index + delta;
            if (next < 0 || next >= ctx.scene.shots.length) return;
            const arr = ctx.scene.shots;
            [arr[index], arr[next]] = [arr[next], arr[index]];
            renumberShots(ctx.scene, ctx.globalNum);
            persist();
            renderMultiPlansList();
        };

        window.mpDeleteShot = function (index) {
            const ctx = getActiveSceneContext();
            if (!ctx || !ctx.scene.shots || ctx.scene.shots.length <= 1) return;
            ctx.scene.shots.splice(index, 1);
            renumberShots(ctx.scene, ctx.globalNum);
            persist();
            renderMultiPlansList();
        };

        window.mpUploadShotImage = function (index, event) {
            const file = event.target.files && event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function (e) {
                mpUpdateShot(index, "image", e.target.result);
                notify("Visuel du plan enregistré !");
            };
            reader.readAsDataURL(file);
        };

        window.openMultiPlansAnimatic = function () {
            injectStyles();
            ensureModals();
            if (typeof closeAnimaticPlayer === "function") {
                const ov = document.getElementById("animaticOverlay");
                if (ov && !ov.classList.contains("hidden")) closeAnimaticPlayer();
            }
            const all = getAllScenesFlat();
            mpAnimSlides = [];
            all.forEach((item, idx) => {
                const sc = item.scene;
                const shots = (Array.isArray(sc.shots) && sc.shots.length)
                    ? sc.shots
                    : [{
                        code: `${idx + 1}A`,
                        shotLabelFr: "Plan standard",
                        motionLabelFr: "Plan fixe",
                        focal: "35mm",
                        durationSec: Number(sc.durationSec) || 6,
                        note: "",
                        image: ""
                    }];
                shots.forEach(sh => {
                    mpAnimSlides.push({
                        sceneId: sc.id,
                        stepTitle: item.stepTitle,
                        heading: sc.heading || `Scène ${idx + 1}`,
                        synopsis: sc.synopsis || "",
                        dialogue: sc.dialogue || "",
                        voiceAudio: sc.voiceAudio || "",
                        image: sh.image || sc.image || "",
                        shot: sh
                    });
                });
            });

            if (!mpAnimSlides.length) {
                notify("Aucun plan à lire dans l'Animatique.");
                return;
            }
            mpAnimIdx = 0;
            mpAnimPlaying = true;
            mpAnimShowInfo = true;
            window._mpAnimVoiceEnabled = (typeof window._mpAnimVoiceEnabled === "boolean") ? window._mpAnimVoiceEnabled : true;
            window._mpLastSpokenSceneId = null;
            document.getElementById("mpAnimTitle").textContent = (appState && appState.title) || "ANIMATIQUE MULTI-PLANS";
            document.getElementById("v93MpAnimOverlay").classList.remove("hidden");
            renderMpAnimSlide();
        };

        function playMpSlideVoice(s) {
            if (!window._mpAnimVoiceEnabled || !s) return;
            if (window._mpLastSpokenSceneId === s.sceneId && typeof ttsBusy === "function" && ttsBusy()) return;
            window._mpLastSpokenSceneId = s.sceneId;
            if (typeof stopDialogueSpeech === "function") stopDialogueSpeech();
            if (typeof ttsAvailable !== "function" || !ttsAvailable()) return;
            const parsed = (s.dialogue && typeof parseDialogueText === "function") ? parseDialogueText(s.dialogue) : [];
            const queue = [];
            if (typeof animaticNarratorEnabled !== "undefined" && animaticNarratorEnabled && s.synopsis && s.synopsis.trim()) {
                queue.push({ speaker: '__narrator__', mode: 'narrator', text: s.synopsis.trim() });
            }
            parsed.forEach(dl => queue.push(dl));
            const spoken = queue.filter(l => l.mode !== 'stage' && String(l.text || '').trim());
            if (spoken.length === 0) return;
            if (typeof startSpeech === "function" && typeof enqueueDialogueQueue === "function") {
                startSpeech('animatic', s.sceneId, runId => {
                    enqueueDialogueQueue(queue, runId, { skipStage: true });
                });
            }
        }

        function renderMpAnimSlide() {
            clearTimeout(mpAnimTimer);
            const s = mpAnimSlides[mpAnimIdx];
            if (!s) return;
            const sh = s.shot;
            document.getElementById("mpAnimBadge").textContent = `${s.stepTitle} • Plan ${sh.code} (${sh.shotLabelFr || "Plan"} • ${sh.motionLabelFr || "Fixe"} • ${sh.focal || "35mm"})`;
            document.getElementById("mpAnimCounter").textContent = `Plan ${mpAnimIdx + 1} / ${mpAnimSlides.length} (${Number(sh.durationSec) || 5}s)`;
            document.getElementById("mpAnimPlayBtn").textContent = mpAnimPlaying ? "⏸️ Pause" : "▶️ Lecture";
            document.getElementById("mpAnimInfoBtn").textContent = mpAnimShowInfo ? "💬 Masquer texte" : "💬 Afficher texte";
            const vBtn = document.getElementById("mpAnimVoiceBtn");
            if (vBtn) vBtn.textContent = window._mpAnimVoiceEnabled ? "🗣️ Voix : ON" : "🔇 Voix : OFF";
            document.getElementById("mpAnimProgressFill").style.width = `${((mpAnimIdx + 1) / mpAnimSlides.length) * 100}%`;

            const stage = document.getElementById("mpAnimStage");
            const infoEl = document.getElementById("mpAnimInfo");
            stage.classList.toggle("info-hidden", !mpAnimShowInfo);
            infoEl.classList.toggle("hidden", !mpAnimShowInfo);

            const safeUrl = safeImg(s.image);
            const vis = document.getElementById("mpAnimVis");
            vis.innerHTML = safeUrl
                ? `<img src="${safeUrl}" alt="Plan ${esc(sh.code)}">`
                : `<div style="text-align:center; color:var(--text-muted); padding:24px;"><h3>🎬 Plan ${esc(sh.code)}</h3><p>${esc(s.heading)}</p></div>`;

            infoEl.innerHTML = `
                <div style="font-size:0.78rem; color:#67e8f9; font-weight:700; text-transform:uppercase;">Plan ${esc(sh.code)} — ${esc(sh.shotLabelFr || "")}</div>
                <strong style="font-size:1rem; color:var(--accent);">${esc(s.heading)}</strong>
                <div style="font-size:0.8rem; color:var(--text-muted);">🎥 ${esc(sh.motionLabelFr || "Plan fixe")} • 📷 ${esc(sh.focal || "35mm")} • ⏱️ ${Number(sh.durationSec) || 5}s</div>
                ${sh.note ? `<div style="background:rgba(6,182,212,0.1); border-left:3px solid var(--ai-cyan); padding:8px 10px; border-radius:4px; font-size:0.86rem;"><strong>Note plan :</strong> ${esc(sh.note)}</div>` : ""}
                ${s.synopsis ? `<p style="font-size:0.86rem; line-height:1.45;">${esc(s.synopsis)}</p>` : ""}
                ${s.dialogue ? `<div style="font-family:Georgia,serif; font-style:italic; color:#fde68a; border-top:1px dashed var(--border); padding-top:8px; font-size:0.9rem;">${esc(s.dialogue).replace(/\n/g, "<br>")}</div>` : ""}
            `;

            if (mpAnimPlaying) {
                playMpSlideVoice(s);
                const ms = Math.max(2000, (Number(sh.durationSec) || 5) * 1000);
                mpAnimTimer = setTimeout(() => {
                    mpAnimIdx = (mpAnimIdx + 1) % mpAnimSlides.length;
                    renderMpAnimSlide();
                }, ms);
            }
        }

        window.mpAnimStep = function (delta) {
            if (!mpAnimSlides.length) return;
            window._mpLastSpokenSceneId = null;
            if (typeof stopDialogueSpeech === "function") stopDialogueSpeech();
            mpAnimIdx = (mpAnimIdx + delta + mpAnimSlides.length) % mpAnimSlides.length;
            renderMpAnimSlide();
        };

        window.mpAnimTogglePlay = function () {
            mpAnimPlaying = !mpAnimPlaying;
            if (!mpAnimPlaying && typeof stopDialogueSpeech === "function") stopDialogueSpeech();
            renderMpAnimSlide();
        };

        window.mpAnimToggleVoice = function () {
            window._mpAnimVoiceEnabled = !window._mpAnimVoiceEnabled;
            const vBtn = document.getElementById("mpAnimVoiceBtn");
            if (vBtn) vBtn.textContent = window._mpAnimVoiceEnabled ? "🗣️ Voix : ON" : "🔇 Voix : OFF";
            if (!window._mpAnimVoiceEnabled) {
                if (typeof stopDialogueSpeech === "function") stopDialogueSpeech();
            } else {
                window._mpLastSpokenSceneId = null;
                playMpSlideVoice(mpAnimSlides[mpAnimIdx]);
            }
        };

        window.mpAnimToggleInfo = function () {
            mpAnimShowInfo = !mpAnimShowInfo;
            renderMpAnimSlide();
        };

        window.closeMultiPlansAnimatic = function () {
            clearTimeout(mpAnimTimer);
            mpAnimTimer = null;
            window._mpLastSpokenSceneId = null;
            if (typeof stopDialogueSpeech === "function") stopDialogueSpeech();
            const a = document.getElementById("v93MpAnimOverlay");
            if (a) a.classList.add("hidden");
        };

        document.addEventListener("keydown", function (e) {
            const a = document.getElementById("v93MpAnimOverlay");
            if (!a || a.classList.contains("hidden")) return;
            if (e.key === "Escape") closeMultiPlansAnimatic();
            else if (e.key === "ArrowRight") mpAnimStep(1);
            else if (e.key === "ArrowLeft") mpAnimStep(-1);
            else if (e.key === " ") { e.preventDefault(); mpAnimTogglePlay(); }
        });

        function injectEntryButtons() {
            injectStyles();
            const drawer = document.getElementById("headerActionsDrawer");
            if (drawer && !document.getElementById("btnV93MultiPlansHub")) {
                const group = drawer.querySelector(".grp-studios .tools-group-btns");
                if (group) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.id = "btnV93MultiPlansHub";
                    btn.className = "btn btn-secondary";
                    btn.style.borderColor = "var(--ai-cyan)";
                    btn.style.color = "#67e8f9";
                    btn.textContent = "🎞️ Multi-Plans";
                    btn.onclick = () => openMultiPlansModal();
                    group.appendChild(btn);
                }
            }
            const wsRight = document.querySelector(".ws-topbar-right");
            if (wsRight && !document.getElementById("btnV93MultiPlansWs")) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.id = "btnV93MultiPlansWs";
                btn.className = "btn-mini";
                btn.style.borderColor = "var(--ai-cyan)";
                btn.style.color = "#67e8f9";
                btn.textContent = "🎞️ Plans";
                btn.title = "Découpage technique multi-plans (1A, 1B, 1C…)";
                btn.onclick = () => openMultiPlansModal();
                wsRight.insertBefore(btn, wsRight.firstChild);
            }
        }

        function refreshSceneCardBadges() {
            const container = document.getElementById("scenesContainer");
            if (!container || typeof appState === "undefined") return;
            const list = (appState && appState.scenes && appState.scenes[appState.currentStepId]) || [];
            const cards = container.querySelectorAll(".scene-card-draggable");
            cards.forEach((card, idx) => {
                const scene = list[idx];
                if (!scene) return;
                const bar = card.querySelector(".scene-meta-row");
                if (!bar) return;
                let btn = bar.querySelector(".btn-v93-mp");
                if (!btn) {
                    btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "btn-mini btn-v93-mp";
                    btn.style.borderColor = "var(--ai-cyan)";
                    btn.style.color = "#67e8f9";
                    btn.style.whiteSpace = "nowrap";
                    bar.insertBefore(btn, bar.lastElementChild);
                }
                const count = (scene.shots && scene.shots.length) || 1;
                btn.textContent = `🎞️ Plans (${count})`;
                btn.onclick = () => openMultiPlansModal(appState.currentStepId, scene.id);
            });
        }

        injectEntryButtons();
        const scContainer = document.getElementById("scenesContainer");
        if (scContainer && typeof MutationObserver !== "undefined") {
            new MutationObserver(refreshSceneCardBadges).observe(scContainer, { childList: true });
        }
        refreshSceneCardBadges();
    })();

