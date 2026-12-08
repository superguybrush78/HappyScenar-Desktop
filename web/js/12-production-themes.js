// HappyScenar — 12-production-themes.js : Dossier PDF, Multi-Plans + Animatique Voix, Système de Thèmes V97 & Repères V98-V122

    // =========================================================================
    // V93 — MODULE 1 : DOSSIER DE PRODUCTION IMPRIMABLE / PDF
    // =========================================================================
    (function () {
        const FALLBACK_STEPS = [
            { id: 1, title: "1. Le Monde Ordinaire", act: "Acte I : Le Départ" },
            { id: 2, title: "2. L'Appel de l'Aventure", act: "Acte I : Le Départ" },
            { id: 3, title: "3. Le Refus de l'Appel", act: "Acte I : Le Départ" },
            { id: 4, title: "4. La Rencontre avec le Mentor", act: "Acte I : Le Départ" },
            { id: 5, title: "5. Le Passage du Premier Seuil", act: "Acte I : Le Départ" },
            { id: 6, title: "6. Épreuves, Alliés et Ennemis", act: "Acte II : L'Initiation" },
            { id: 7, title: "7. L'Approche de la Caverne", act: "Acte II : L'Initiation" },
            { id: 8, title: "8. L'Épreuve Suprême", act: "Acte II : L'Initiation" },
            { id: 9, title: "9. La Récompense", act: "Acte II : L'Initiation" },
            { id: 10, title: "10. Le Chemin du Retour", act: "Acte III : Le Retour" },
            { id: 11, title: "11. La Résurrection", act: "Acte III : Le Retour" },
            { id: 12, title: "12. Le Retour avec l'Élixir", act: "Acte III : Le Retour" }
        ];

        function esc(str) {
            if (typeof escapeHtml === "function") return escapeHtml(str || "");
            return String(str || "")
                .replace(/&/g, "&amp;").replace(/</g, "&lt;")
                .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        function safeImg(url) {
            if (!url) return "";
            if (typeof safeImageAttr === "function") return safeImageAttr(url);
            return esc(url);
        }

        function getStepsList() {
            return (typeof HERO_STEPS !== "undefined" && Array.isArray(HERO_STEPS))
                ? HERO_STEPS
                : FALLBACK_STEPS;
        }

        function getGenreLabel() {
            const g = (appState && appState.genre) || "sf";
            if (typeof GENRE_PROFILES !== "undefined" && GENRE_PROFILES[g]) {
                return `${GENRE_PROFILES[g].icon || "🎬"} ${GENRE_PROFILES[g].label}`;
            }
            return g.toUpperCase();
        }

        function buildProductionDossierHTML() {
            const title = esc(appState.title || "MON SCÉNARIO");
            const genreLabel = esc(getGenreLabel());
            const logline = esc(appState.logline || "Non renseignée.");
            const theme = esc(appState.theme || "");
            const chars = appState.characters || [];
            const locs = appState.locations || [];
            const steps = getStepsList();
            const today = new Date().toLocaleDateString("fr-FR", {
                year: "numeric", month: "long", day: "numeric"
            });

            let totalScenes = 0;
            let totalSec = 0;
            steps.forEach(st => {
                const list = (appState.scenes && appState.scenes[st.id]) || [];
                totalScenes += list.length;
                list.forEach(sc => { totalSec += Number(sc.durationSec) || 6; });
            });
            const estMin = Math.max(1, Math.round(totalSec / 60));

            const charsHtml = chars.length ? chars.map(c => `
                <div class="card char-card">
                    <div class="char-top">
                        ${c.image ? `<img class="char-portrait" src="${safeImg(c.image)}" alt="${esc(c.name)}">` : `<div class="char-portrait placeholder">👤</div>`}
                        <div class="char-meta">
                            <div class="char-name">${esc(c.name || "Sans nom")}</div>
                            <div class="char-role">${esc(c.archetype || "Personnage")}</div>
                            ${c.appearance ? `<p class="small"><strong>Apparence :</strong> ${esc(c.appearance)}</p>` : ""}
                        </div>
                    </div>
                    <div class="char-grid">
                        ${c.wound ? `<div><strong>Blessure :</strong> ${esc(c.wound)}</div>` : ""}
                        ${c.want ? `<div><strong>Objectif (Want) :</strong> ${esc(c.want)}</div>` : ""}
                        ${c.need ? `<div><strong>Besoin (Need) :</strong> ${esc(c.need)}</div>` : ""}
                        ${(c.arcStart || c.arcEnd) ? `<div><strong>Arc :</strong> ${esc(c.arcStart || "—")} → ${esc(c.arcEnd || "—")}</div>` : ""}
                    </div>
                </div>
            `).join("") : `<p class="muted">Aucun personnage défini.</p>`;

            const locsHtml = locs.length ? `
                <section class="page-break">
                    <h2>📍 Lieux &amp; Décors clés (${locs.length})</h2>
                    <div class="grid-2">
                        ${locs.map(l => `
                            <div class="card loc-card">
                                ${l.image ? `<img class="loc-img" src="${safeImg(l.image)}" alt="${esc(l.name)}">` : ""}
                                <div class="loc-name">${esc(l.name || "Lieu")}</div>
                                ${l.category ? `<div class="badge">${esc(l.category)}</div>` : ""}
                                ${l.description ? `<p class="small">${esc(l.description)}</p>` : ""}
                                ${l.atmosphere ? `<p class="small muted"><em>Ambiance : ${esc(l.atmosphere)}</em></p>` : ""}
                            </div>
                        `).join("")}
                    </div>
                </section>
            ` : "";

            let sceneIndex = 0;
            const stepsHtml = steps.map(st => {
                const list = (appState.scenes && appState.scenes[st.id]) || [];
                if (!list.length) return "";
                const scenesHtml = list.map(sc => {
                    sceneIndex++;
                    const castNames = (sc.characterIds || [])
                        .map(id => (chars.find(c => c.id === id) || {}).name)
                        .filter(Boolean)
                        .join(", ");
                    const musicTitle = (sc.music && sc.music.title) ? sc.music.title : "";
                    return `
                        <div class="scene-card">
                            <div class="scene-visual">
                                ${sc.image ? `<img src="${safeImg(sc.image)}" alt="${esc(sc.heading)}">` : `<div class="scene-noimg">🎬 Scène ${sceneIndex}</div>`}
                            </div>
                            <div class="scene-body">
                                <div class="scene-head">
                                    <span>#${sceneIndex} — ${esc(sc.heading || "SCÈNE SANS TITRE")}</span>
                                    <span class="dur">${Number(sc.durationSec) || 6}s</span>
                                </div>
                                ${castNames ? `<div class="scene-cast">👥 ${esc(castNames)}</div>` : ""}
                                ${sc.synopsis ? `<p class="scene-synopsis">${esc(sc.synopsis).replace(/\n/g, "<br>")}</p>` : ""}
                                ${sc.dialogue ? `<div class="scene-dialogue">${esc(sc.dialogue).replace(/\n/g, "<br>")}</div>` : ""}
                                ${(sc.soundAmbience || musicTitle) ? `<div class="scene-audio">${sc.soundAmbience ? `🎧 ${esc(sc.soundAmbience)}` : ""}${sc.soundAmbience && musicTitle ? " • " : ""}${musicTitle ? `🎵 ${esc(musicTitle)}` : ""}</div>` : ""}
                            </div>
                        </div>
                    `;
                }).join("");

                return `
                    <div class="step-block">
                        <h3>${esc(st.title)} <span class="step-act">${esc(st.act || "")}</span></h3>
                        ${scenesHtml}
                    </div>
                `;
            }).join("");

            return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Dossier de Production — ${title}</title>
<style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; color: #18181b; background: #f4f4f5; line-height: 1.5; }
    .toolbar { position: sticky; top: 0; z-index: 50; background: #18181b; color: #fff; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .toolbar button { background: #d4af37; color: #121417; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 0.9rem; }
    .toolbar button.sec { background: #27272a; color: #fff; border: 1px solid #3f3f46; }
    .page { max-width: 960px; margin: 20px auto; background: #ffffff; padding: 36px 42px; box-shadow: 0 8px 30px rgba(0,0,0,0.08); border-radius: 8px; }
    .cover { border-bottom: 3px solid #d4af37; padding-bottom: 22px; margin-bottom: 26px; }
    .cover-kicker { text-transform: uppercase; letter-spacing: 2px; font-size: 0.78rem; color: #a16207; font-weight: 800; margin-bottom: 6px; }
    h1 { font-size: 2.1rem; color: #111827; margin-bottom: 8px; }
    .meta-strip { display: flex; gap: 14px; flex-wrap: wrap; font-size: 0.85rem; color: #52525b; margin-bottom: 16px; }
    .logline-box { background: #fefce8; border-left: 4px solid #d4af37; padding: 14px 16px; border-radius: 4px; font-size: 1rem; margin-bottom: 10px; }
    h2 { font-size: 1.35rem; color: #111827; border-bottom: 2px solid #e4e4e7; padding-bottom: 6px; margin: 24px 0 14px 0; }
    h3 { font-size: 1.05rem; color: #92400e; background: #fef3c7; padding: 6px 12px; border-radius: 5px; margin: 18px 0 10px 0; display: flex; justify-content: space-between; }
    .step-act { font-size: 0.78rem; color: #78716c; font-weight: 600; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .card { border: 1px solid #e4e4e7; border-radius: 8px; padding: 12px; break-inside: avoid; background: #fafafa; }
    .char-top { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 8px; }
    .char-portrait { width: 76px; height: 92px; object-fit: cover; border-radius: 6px; border: 1.5px solid #d4af37; flex-shrink: 0; background: #18181b; }
    .char-portrait.placeholder { display: flex; align-items: center; justify-content: center; font-size: 1.8rem; color: #a1a1aa; }
    .char-name { font-weight: 800; font-size: 1rem; color: #111827; }
    .char-role { font-size: 0.78rem; text-transform: uppercase; color: #a16207; font-weight: 700; margin-bottom: 4px; }
    .char-grid { font-size: 0.82rem; display: flex; flex-direction: column; gap: 3px; color: #27272a; }
    .loc-img { width: 100%; height: 120px; object-fit: cover; border-radius: 5px; margin-bottom: 8px; }
    .loc-name { font-weight: 800; font-size: 0.96rem; margin-bottom: 3px; }
    .badge { display: inline-block; font-size: 0.72rem; background: #e4e4e7; padding: 2px 7px; border-radius: 10px; margin-bottom: 5px; }
    .scene-card { display: grid; grid-template-columns: 220px 1fr; gap: 14px; border: 1px solid #e4e4e7; border-radius: 8px; padding: 10px; margin-bottom: 10px; break-inside: avoid; background: #fff; }
    .scene-visual img { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 5px; display: block; background: #18181b; }
    .scene-noimg { width: 100%; aspect-ratio: 16/9; background: #f4f4f5; border: 1px dashed #d4d4d8; border-radius: 5px; display: flex; align-items: center; justify-content: center; color: #71717a; font-size: 0.82rem; }
    .scene-head { display: flex; justify-content: space-between; font-weight: 800; font-size: 0.9rem; color: #111827; margin-bottom: 4px; }
    .dur { font-size: 0.75rem; background: #f4f4f5; padding: 1px 6px; border-radius: 4px; color: #52525b; }
    .scene-cast { font-size: 0.78rem; color: #92400e; font-weight: 600; margin-bottom: 5px; }
    .scene-synopsis { font-size: 0.85rem; color: #27272a; margin-bottom: 6px; }
    .scene-dialogue { font-family: Georgia, serif; font-style: italic; font-size: 0.85rem; background: #f8fafc; border-left: 3px solid #94a3b8; padding: 6px 9px; margin-bottom: 5px; color: #0f172a; }
    .scene-audio { font-size: 0.76rem; color: #52525b; }
    .small { font-size: 0.82rem; }
    .muted { color: #71717a; }
    .page-break { page-break-before: always; }
    @media print {
        body { background: #fff; }
        .toolbar { display: none !important; }
        .page { box-shadow: none; margin: 0; max-width: none; padding: 10mm 12mm; border-radius: 0; }
    }
</style>
</head>
<body>
    <div class="toolbar">
        <span>🖨️ <strong>Dossier de Production</strong> — ${title}</span>
        <div style="display:flex; gap:8px;">
            <button onclick="window.print()">🖨️ Imprimer / Enregistrer en PDF</button>
            <button class="sec" onclick="window.close()">Fermer</button>
        </div>
    </div>
    <div class="page">
        <header class="cover">
            <div class="cover-kicker">Dossier de Production • Hero's Journey Studio v93</div>
            <h1>${title}</h1>
            <div class="meta-strip">
                <span><strong>Genre :</strong> ${genreLabel}</span>
                <span><strong>Personnages :</strong> ${chars.length}</span>
                <span><strong>Lieux :</strong> ${locs.length}</span>
                <span><strong>Scènes :</strong> ${totalScenes} (~${estMin} min)</span>
                <span><strong>Date :</strong> ${today}</span>
            </div>
            <div class="logline-box"><strong>Logline :</strong> ${logline}</div>
            ${theme ? `<p class="small muted"><strong>Thème &amp; Direction artistique :</strong> ${theme}</p>` : ""}
        </header>

        <section>
            <h2>🎭 Personnages (${chars.length})</h2>
            <div class="grid-2">${charsHtml}</div>
        </section>

        ${locsHtml}

        <section class="page-break">
            <h2>🎬 Séquencier &amp; Storyboard (${totalScenes} scènes)</h2>
            ${stepsHtml || '<p class="muted">Aucune scène rédigée pour le moment.</p>'}
        </section>
    </div>
</body>
</html>`;
        }

        window.openProductionDossierPDF = function () {
            const htmlDoc = buildProductionDossierHTML();
            const win = window.open("", "_blank");
            if (!win) {
                if (typeof showToast === "function") {
                    showToast("⚠️ Autorisez les fenêtres pop-up pour ouvrir le Dossier PDF.", 4500);
                }
                return;
            }
            win.document.open();
            win.document.write(htmlDoc);
            win.document.close();
        };

        function injectDossierButton() {
            if (document.getElementById("btnV93DossierPDF")) return;
            const drawer = document.getElementById("projectDrawer");
            if (!drawer) return;
            const sections = drawer.querySelectorAll(".pd-section");
            const exportSection = sections[1] || sections[0];
            if (!exportSection) return;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnV93DossierPDF";
            btn.className = "pd-item";
            btn.style.borderColor = "rgba(212,175,55,0.6)";
            btn.innerHTML = `<span style="color:#fde68a;">🖨️ Dossier de Production</span><span class="pd-item-sub">PDF / Print</span>`;
            btn.onclick = function () {
                if (typeof closeProjectDrawer === "function") closeProjectDrawer();
                window.openProductionDossierPDF();
            };
            exportSection.insertBefore(btn, exportSection.children[1] || null);
        }

        injectDossierButton();
    })();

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

    // =========================================================================
    // V93 — MODULE 3 : AVATARS IMPORTÉS PRIORITAIRES + REMPLACEMENT PAR LOT
    // =========================================================================
    (function () {
        function notify(msg) {
            if (typeof showToast === "function") showToast(msg);
        }

        function normalizeName(str) {
            return String(str || "")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "");
        }

        function hasValidImage(img) {
            return typeof img === "string" && img.trim().length > 20;
        }

        function loadAndResizeImage(file, maxSide = 512) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = (e) => {
                    const rawUrl = e.target.result;
                    if (file.type === "image/svg+xml") {
                        resolve(rawUrl);
                        return;
                    }
                    const img = new Image();
                    img.onerror = () => resolve(rawUrl);
                    img.onload = () => {
                        try {
                            let w = img.naturalWidth || img.width;
                            let h = img.naturalHeight || img.height;
                            if (w > maxSide || h > maxSide) {
                                const ratio = Math.min(maxSide / w, maxSide / h);
                                w = Math.round(w * ratio);
                                h = Math.round(h * ratio);
                            }
                            const canvas = document.createElement("canvas");
                            canvas.width = w;
                            canvas.height = h;
                            const ctx = canvas.getContext("2d");
                            ctx.drawImage(img, 0, 0, w, h);
                            const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
                            resolve(canvas.toDataURL(outMime, 0.88));
                        } catch (_) {
                            resolve(rawUrl);
                        }
                    };
                    img.src = rawUrl;
                };
                reader.readAsDataURL(file);
            });
        }

        function buildSpConfigFromAppearance(c, idx) {
            const base = (typeof inferSpStateFromCharacter === "function")
                ? inferSpStateFromCharacter(c)
                : (typeof getArchetypeSpConfig === "function"
                    ? { ...getArchetypeSpConfig(c.archetype || "Allié", idx) }
                    : {});

            const txt = `${c.name || ""} ${c.appearance || ""} ${c.imagePrompt || ""}`
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "");

            if (/platine|blanc argente|cheveux blancs|argente/.test(txt)) base.hairColor = "#e5e7eb";
            else if (/blond|dore/.test(txt)) base.hairColor = "#eab308";
            else if (/roux|rousse|cuivre/.test(txt)) base.hairColor = "#c2410c";
            else if (/grisonnant|poivre et sel|gris/.test(txt)) base.hairColor = "#6b7280";
            else if (/cheveux noirs|brun|boucles sombres/.test(txt)) base.hairColor = "#1f2937";

            if (/longs cheveux|tresse|reine|jeune femme|femme/.test(txt)) base.hair = "long";
            else if (/boucle/.test(txt)) base.hair = "curly";

            if (/barbe epaisse|barbe/.test(txt)) base.facial = "beard";
            else if (/barbichette|bouc/.test(txt)) base.facial = "goatee";
            else if (/jeune femme|reine|femme/.test(txt)) base.facial = "none";

            if (/couronne/.test(txt)) { base.hat = "crown"; base.hatColor = "#eab308"; }

            if (/robe/.test(txt)) base.outfit = "robe";
            else if (/fourrure|manteau|cape/.test(txt)) base.outfit = "cloak";
            else if (/cuir|armure|pourpoint|veste/.test(txt)) base.outfit = "jacket";

            if (/cramoisi|rouge|carmin/.test(txt)) {
                base.outfitColor = "#991b1b";
                base.outfitAccent = "#f59e0b";
            } else if (/cape noire|manteau noir|garde de nuit/.test(txt)) {
                base.outfitColor = "#111827";
                base.outfitAccent = "#475569";
            } else if (/fourrure sombre|cuir use|sombre/.test(txt)) {
                base.outfitColor = "#27272a";
                base.outfitAccent = "#78716c";
            } else if (/or|dore/.test(txt)) {
                base.outfitColor = "#78350f";
                base.outfitAccent = "#facc15";
            }

            if (/sourire glace|calculateur|ruse|ironie/.test(txt)) base.mouth = "smirk";
            else if (/grave|serieux|fatigue|determine/.test(txt)) base.mouth = "serious";

            return base;
        }

        function refreshAllViews() {
            if (typeof saveData === "function") saveData();
            if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
            if (typeof renderCharacterEditor === "function") renderCharacterEditor();
            if (typeof renderLocationsSidebar === "function") renderLocationsSidebar();
            if (typeof renderScenes === "function") renderScenes();
            if (typeof renderWsBinder === "function") renderWsBinder();
        }

        // Une photo importée (PNG/JPG/WebP/URL) ou un vrai avatar SP-Studio (320x320) est conservé ;
        // en revanche, un champ vide ou un ancien médaillon SVG générique (120x120) est remplacé par SP-Studio.
        window.isPlaceholderSvgImage = function (img) {
            if (!hasValidImage(img)) return true;
            const s = String(img).trim();
            if (!s.startsWith("data:image/svg+xml")) return false;
            if (s.includes("320%20320") || s.includes("320 320")) return false;
            return true;
        };

        if (typeof window.applyImportedState === "function" && !window.__v93ImportPatched) {
            window.__v93ImportPatched = true;
            const origApply = window.applyImportedState;

            window.applyImportedState = function (importedData) {
                const preservedChars = new Map();
                const preservedLocs = new Map();
                const preservedScenes = new Map();

                if (importedData && typeof importedData === "object") {
                    (importedData.characters || []).forEach(c => {
                        // V146 : ne préserver que les vraies photos/illustrations (PNG/JPG/WebP/URL),
                        // les SVG génériques ou absents passent systématiquement en base SP-Studio Pro
                        const isRealPhoto = c && hasValidImage(c.image) && !String(c.image).trim().startsWith("data:image/svg+xml");
                        if (isRealPhoto && c.id !== undefined) {
                            preservedChars.set(String(c.id), c.image);
                        }
                    });
                    (importedData.locations || []).forEach(l => {
                        if (l && hasValidImage(l.image) && l.id !== undefined) {
                            preservedLocs.set(String(l.id), l.image);
                        }
                    });
                    if (importedData.scenes && typeof importedData.scenes === "object") {
                        Object.values(importedData.scenes).forEach(list => {
                            if (!Array.isArray(list)) return;
                            list.forEach(sc => {
                                if (sc && hasValidImage(sc.image) && sc.id !== undefined) {
                                    preservedScenes.set(String(sc.id), sc.image);
                                }
                            });
                        });
                    }
                }

                const res = origApply.apply(this, arguments);

                if (typeof appState !== "undefined" && appState) {
                    let restoredCount = 0;
                    let smartCount = 0;

                    if (typeof ensureSpStudioBaselineForAllCharacters === "function") {
                        smartCount = ensureSpStudioBaselineForAllCharacters(appState, false);
                    }

                    (appState.characters || []).forEach((c) => {
                        const img = preservedChars.get(String(c.id));
                        if (img) {
                            c.image = img;
                            c.avatarSource = "upload";
                            restoredCount++;
                        }
                    });

                    (appState.locations || []).forEach(l => {
                        const img = preservedLocs.get(String(l.id));
                        if (img) l.image = img;
                    });

                    if (appState.scenes && typeof appState.scenes === "object") {
                        Object.values(appState.scenes).forEach(list => {
                            if (!Array.isArray(list)) return;
                            list.forEach(sc => {
                                const img = preservedScenes.get(String(sc.id));
                                if (img) sc.image = img;
                            });
                        });
                    }

                    refreshAllViews();
                    if (typeof saveData === "function") saveData();
                    if (restoredCount > 0 && smartCount > 0) {
                        notify(`🎨 ${smartCount} avatar(s) SP-Studio Pro créés + ${restoredCount} photo(s) conservée(s) !`);
                    } else if (restoredCount > 0) {
                        notify(`🖼️ ${restoredCount} photo(s) importée(s) conservée(s) (base SP-Studio prête en secours) !`);
                    } else if (smartCount > 0) {
                        notify(`🎨 ${smartCount} personnage(s) équipés en SP-Studio Pro !`);
                    }
                }
                return res;
            };
        }

        // Bouton d'importation par lot dans Bible -> Personnages
        async function handleBatchAvatarImport(event) {
            const files = Array.from((event.target && event.target.files) || []);
            event.target.value = "";
            if (!files.length) return;
            if (typeof appState === "undefined" || !Array.isArray(appState.characters) || !appState.characters.length) {
                notify("Créez d'abord au moins un personnage dans la Bible.");
                return;
            }
            const chars = appState.characters;
            const usedIds = new Set();
            const unmatched = [];
            let updated = 0;

            for (const file of files) {
                const base = normalizeName(file.name.replace(/\.[^.]+$/, ""));
                const match = chars.find(c => {
                    if (usedIds.has(c.id)) return false;
                    const cn = normalizeName(c.name);
                    return cn && (base === cn || base.includes(cn) || cn.includes(base));
                });
                if (match) {
                    match.image = await loadAndResizeImage(file);
                    usedIds.add(match.id);
                    updated++;
                } else {
                    unmatched.push(file);
                }
            }

            const remaining = chars.filter(c => !usedIds.has(c.id));
            for (let i = 0; i < unmatched.length && i < remaining.length; i++) {
                remaining[i].image = await loadAndResizeImage(unmatched[i]);
                usedIds.add(remaining[i].id);
                updated++;
            }

            if (updated > 0) {
                refreshAllViews();
                notify(`🖼️ ${updated} portrait(s) remplacé(s) par vos images !`);
            }
        }

        function injectBatchButton() {
            const container = document.getElementById("bibleCharsSidebarControls");
            if (!container || document.getElementById("btnV93BatchImportAvatars")) return;

            const input = document.createElement("input");
            input.type = "file";
            input.id = "v93BatchAvatarInput";
            input.accept = "image/*";
            input.multiple = true;
            input.style.display = "none";
            input.onchange = handleBatchAvatarImport;
            document.body.appendChild(input);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnV93BatchImportAvatars";
            btn.className = "btn btn-secondary";
            btn.style.width = "100%";
            btn.style.marginBottom = "10px";
            btn.style.borderColor = "#10b981";
            btn.style.color = "#6ee7b7";
            btn.textContent = "📁 Remplacer avatars (lot)";
            btn.onclick = () => input.click();

            const listEl = document.getElementById("charactersSidebarList");
            container.insertBefore(btn, listEl || null);
        }

        injectBatchButton();
    })();


    // =========================================================================
    // V94 : SYNCHRO AUTO DE L'AVATAR AU CHANGEMENT D'ARCHÉTYPE
    // =========================================================================
    (function () {
        if (typeof window.createNewCharacter === "function" && !window.__v94CreatePatched) {
            window.__v94CreatePatched = true;
            const origCreate = window.createNewCharacter;
            window.createNewCharacter = function () {
                const res = origCreate.apply(this, arguments);
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;
                if (char) {
                    char.avatarSource = "archetype";
                    char.spStudioConfig = getArchetypeSpConfig(char.archetype || "Allié");
                    char.image = getArchetypeAvatarSVG(char.archetype || "Allié");
                    if (typeof saveData === "function") saveData();
                    if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                    if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                }
                return res;
            };
        }

        if (typeof window.updateCharacterField === "function" && !window.__v94UpdatePatched) {
            window.__v94UpdatePatched = true;
            const origUpdate = window.updateCharacterField;
            window.updateCharacterField = function (field, value) {
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;

                if (char && field === "image") {
                    const s = String(value || "").trim();
                    if (s && !s.startsWith("data:image/svg+xml")) {
                        char.avatarSource = "photo";
                    }
                }

                const res = origUpdate.apply(this, arguments);

                if (char && field === "archetype") {
                    const isCustomPhoto = char.avatarSource === "photo"
                        || (typeof char.image === "string" && char.image.trim().length > 20 && !char.image.trim().startsWith("data:image/svg+xml"));
                    const isManualSp = char.avatarSource === "custom_sp";

                    if (!isCustomPhoto && !isManualSp) {
                        const cfg = getArchetypeSpConfig(value);
                        char.spStudioConfig = cfg;
                        char.image = getArchetypeAvatarSVG(value);
                        char.avatarSource = "archetype";
                        if (typeof saveData === "function") saveData();
                        if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                        if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                        if (typeof renderScenes === "function") renderScenes();
                    }
                }
                return res;
            };
        }

        // Marquer les modifications manuelles dans SP-Studio pour ne pas les écraser ensuite
        if (typeof window.applySpStudioToCurrent === "function" && !window.__v94SpPatched) {
            window.__v94SpPatched = true;
            const origSpApply = window.applySpStudioToCurrent;
            window.applySpStudioToCurrent = function () {
                const res = origSpApply.apply(this, arguments);
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;
                if (char) {
                    char.avatarSource = "custom_sp";
                    if (typeof saveData === "function") saveData();
                }
                return res;
            };
        }
    })();


    // =========================================================================
    // V95 : AVATARS SP-STUDIO PAR DÉFAUT SUR TOUS LES PERSONNAGES (DÉMARRAGE & CRÉATION)
    // =========================================================================
    (function () {
        function isSpStudioAvatar(src) {
            if (typeof src !== "string") return false;
            const s = src.trim();
            return s.startsWith("data:image/svg+xml") && (s.includes("320%20320") || s.includes("320 320"));
        }

        function isCustomNonSvgImage(src) {
            if (typeof src !== "string") return false;
            const s = src.trim();
            return s.length > 20 && !s.startsWith("data:image/svg+xml");
        }

        function ensureAllCharactersHaveSpStudio(state) {
            if (!state || !Array.isArray(state.characters)) return false;
            let changed = false;
            state.characters.forEach((c, idx) => {
                if (!c || typeof c !== "object") return;
                // Conserver intactes les vraies photos/illustrations importées (PNG, JPG, WebP, URL)
                if (isCustomNonSvgImage(c.image)) return;

                const arch = c.archetype || (idx === 0 ? "Héros" : "Allié");
                // Si l'image est vide ou est un ancien médaillon générique (non SP-Studio 320x320), générer SP-Studio
                if (!isSpStudioAvatar(c.image)) {
                    const cfg = c.spStudioConfig
                        ? Object.assign({}, SP_DEFAULT_STATE, c.spStudioConfig)
                        : (typeof inferSpStateFromCharacter === "function" && (c.appearance || c.charStudioConfig)
                            ? inferSpStateFromCharacter(c)
                            : getArchetypeSpConfig(arch));
                    c.spStudioConfig = cfg;
                    if (typeof buildSpStudioSVG === "function") {
                        c.image = buildSpStudioSVG(cfg);
                        if (!c.avatarSource) c.avatarSource = "archetype";
                        changed = true;
                    }
                } else if (!c.spStudioConfig && typeof getArchetypeSpConfig === "function") {
                    c.spStudioConfig = getArchetypeSpConfig(arch);
                    changed = true;
                }
            });
            return changed;
        }

        // Exécuter immédiatement au démarrage (y compris sur un projet déjà présent en mémoire)
        if (typeof appState === "object" && appState) {
            const changedV146 = (typeof ensureSpStudioBaselineForAllCharacters === "function")
                ? ensureSpStudioBaselineForAllCharacters(appState, false) > 0
                : ensureAllCharactersHaveSpStudio(appState);
            if (changedV146) {
                if (typeof saveData === "function") saveData();
                if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                if (typeof renderScenes === "function") renderScenes();
                if (typeof renderWsBinder === "function") renderWsBinder();
            }
        }
    })();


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

    // =========================================================================
    // V111 : GRAND APERÇU FLOTTANT FIXE AU SURVOL D'UNE MINIATURE DE SCÈNE
    // =========================================================================
    (function () {
        let previewCard = null;
        let hideTimer = null;

        function ensurePreviewCard() {
            if (previewCard && document.body.contains(previewCard)) return previewCard;
            previewCard = document.createElement("div");
            previewCard.id = "wsHoverPreviewCard";
            previewCard.className = "ws-hover-preview-card hidden";
            previewCard.setAttribute("role", "tooltip");
            previewCard.setAttribute("aria-hidden", "true");
            previewCard.innerHTML = `
                <img id="wsHoverPreviewImg" class="ws-hover-preview-img" src="" alt="">
                <div class="ws-hover-preview-meta">
                    <div id="wsHoverPreviewTitle" class="ws-hover-preview-title"></div>
                    <div id="wsHoverPreviewSub" class="ws-hover-preview-sub"></div>
                </div>
            `;
            document.body.appendChild(previewCard);
            return previewCard;
        }

        function positionCardNearTarget(card, targetEl) {
            card.classList.remove("hidden");
            const rect = targetEl.getBoundingClientRect();
            const cardW = Math.min(460, Math.floor(window.innerWidth * 0.86));
            const cardH = card.getBoundingClientRect().height || 310;
            const margin = 14;

            let left = rect.right + margin;
            if (left + cardW > window.innerWidth - margin) {
                left = Math.max(margin, rect.left - cardW - margin);
            }
            if (left + cardW > window.innerWidth - margin) {
                left = Math.max(margin, Math.floor((window.innerWidth - cardW) / 2));
            }

            let top = rect.top - 12;
            if (top + cardH > window.innerHeight - margin) {
                top = window.innerHeight - cardH - margin;
            }
            if (top < margin) top = margin;

            card.style.left = left + "px";
            card.style.top = top + "px";
        }

        function showFloatingPreview(thumbWrap) {
            if (!thumbWrap) return;
            const imgEl = thumbWrap.querySelector("img.ws-binder-thumb");
            if (!imgEl || !imgEl.getAttribute("src")) return;

            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
            const card = ensurePreviewCard();
            const pImg = card.querySelector("#wsHoverPreviewImg");
            const pTitle = card.querySelector("#wsHoverPreviewTitle");
            const pSub = card.querySelector("#wsHoverPreviewSub");

            const sceneRow = thumbWrap.closest(".ws-binder-scene");
            const titleText = sceneRow?.querySelector(".ws-binder-scene-title")?.textContent?.trim() || "Aperçu de scène";
            const subText = sceneRow?.querySelector(".ws-binder-scene-sub")?.textContent?.trim() || "";

            pImg.src = imgEl.getAttribute("src");
            pTitle.textContent = titleText;
            pSub.textContent = subText;
            pSub.style.display = subText ? "block" : "none";

            positionCardNearTarget(card, thumbWrap);
        }

        function hideFloatingPreview() {
            if (hideTimer) clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                if (previewCard) previewCard.classList.add("hidden");
            }, 60);
        }

        document.addEventListener("mouseover", (e) => {
            const wrap = e.target.closest ? e.target.closest(".ws-binder-thumb-wrap") : null;
            if (wrap) {
                showFloatingPreview(wrap);
            }
        });

        document.addEventListener("mouseout", (e) => {
            const fromWrap = e.target.closest ? e.target.closest(".ws-binder-thumb-wrap") : null;
            if (fromWrap) {
                const toWrap = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(".ws-binder-thumb-wrap") : null;
                if (!toWrap) hideFloatingPreview();
            }
        });

        document.addEventListener("scroll", () => {
            if (previewCard && !previewCard.classList.contains("hidden")) {
                previewCard.classList.add("hidden");
            }
        }, true);
    })();


    // =========================================================================
    // V122 : SP-STUDIO PAR GENRE DE FICTION & MODE PHOTORÉALISME (INTÉGRÉ PROPRE)
    // =========================================================================
    (function () {
        const SP_GENRE_PROFILES = {
            sf: {
                label: '🚀 Science-Fiction',
                patch: { hat: 'helmet', hatColor: '#06b6d4', glasses: 'visor', outfit: 'scifi', outfitColor: '#1e293b', outfitAccent: '#38bdf8', neck: 'choker', prop: 'blaster', aura: 'holo', bg: 'lab', bgColor: '#0ea5e9' },
                photoLook: 'photorealistic sci-fi character portrait, sleek tactical flight suit, subtle visor reflections, volumetric rim lighting, 85mm anamorphic cinema lens, authentic skin texture, raw 35mm film grain, 8k --ar 16:9',
                photoMotion: 'photorealistic sci-fi cinematic portrait motion, subtle breathing, futuristic ambient light shift and slow camera push-in, 24fps film grain, 8k --ar 16:9'
            },
            western: {
                label: '🤠 Western',
                patch: { hat: 'cowboy', hatColor: '#78350f', glasses: 'none', outfit: 'western', outfitColor: '#78350f', outfitAccent: '#d97706', neck: 'bandana', prop: 'satchel', aura: 'none', bg: 'desert', bgColor: '#b45309' },
                photoLook: 'photorealistic gritty western film portrait, weathered leather duster and wide-brim hat, sun-baked desert dust motes, golden hour harsh sunlight, 50mm Panavision lens, authentic weathered skin, 8k --ar 16:9',
                photoMotion: 'photorealistic western cinematic shot, desert wind blowing dust and coat edges, slow camera pan under golden sun, 24fps film grain, 8k --ar 16:9'
            },
            romcom: {
                label: '💘 Comédie Romantique',
                patch: { hat: 'beret', hatColor: '#ec4899', glasses: 'none', outfit: 'jacket', outfitColor: '#f472b6', outfitAccent: '#fbbf24', neck: 'scarf', prop: 'coffee', aura: 'hearts', bg: 'sunset', bgColor: '#38bdf8' },
                photoLook: 'photorealistic warm romantic comedy portrait, natural flattering daylight, inviting city cafe bokeh, genuine warm expression, Kodak Portra 400 palette, 50mm prime lens, 8k --ar 16:9',
                photoMotion: 'photorealistic rom-com medium shot, natural warm expression and gentle head turn in sunlit bokeh, 24fps cinema look, 8k --ar 16:9'
            },
            thriller: {
                label: '🕵️ Thriller / Polar',
                patch: { hat: 'fedora', hatColor: '#1e293b', glasses: 'none', outfit: 'trench', outfitColor: '#0f172a', outfitAccent: '#38bdf8', neck: 'tie', prop: 'flashlight', aura: 'rain', bg: 'noir_street', bgColor: '#1e293b' },
                photoLook: 'photorealistic neo-noir thriller portrait, dark trench coat, rain-slicked city reflections, low-key chiaroscuro lighting, cool cyan and amber rim light, 35mm cinema lens, realistic skin pores, 8k --ar 16:9',
                photoMotion: 'photorealistic noir thriller shot, tense gaze, wet street reflections and slow dolly push-in with dramatic shadows, 24fps film grain, 8k --ar 16:9'
            },
            fantasy: {
                label: '⚔️ Fantasy / Aventure',
                patch: { hat: 'knight', hatColor: '#d97706', glasses: 'none', outfit: 'armor', outfitColor: '#059669', outfitAccent: '#fbbf24', neck: 'pendant', prop: 'sword', aura: 'magic', bg: 'castle', bgColor: '#4c1d95' },
                photoLook: 'photorealistic dark fantasy adventure portrait, ancient textured cloak and weathered steel hilt, dappled misty forest light, floating embers, 65mm cinema lens, rich tactile fabrics, 8k --ar 16:9',
                photoMotion: 'photorealistic fantasy adventure shot, forest mist drifting past character, subtle cloak movement and slow camera orbit, 24fps film grain, 8k --ar 16:9'
            },
            drama: {
                label: '🎭 Drame',
                patch: { hat: 'none', hatColor: '#334155', glasses: 'round', outfit: 'turtleneck', outfitColor: '#334155', outfitAccent: '#94a3b8', neck: 'scarf', prop: 'book', aura: 'none', bg: 'sunset', bgColor: '#334155' },
                photoLook: 'photorealistic intimate drama portrait, tailored muted wool attire, soft natural window key light, quiet emotional depth, natural shadows, 85mm lens, authentic human expression, 8k --ar 16:9',
                photoMotion: 'photorealistic intimate drama close-up, subtle emotional shift and soft natural light transition, gentle handheld cinema feel, 24fps, 8k --ar 16:9'
            },
            horror: {
                label: '🕯️ Horreur',
                patch: { hat: 'hood', hatColor: '#1e293b', glasses: 'none', outfit: 'trench', outfitColor: '#0f172a', outfitAccent: '#ef4444', neck: 'none', prop: 'flashlight', aura: 'noir', bg: 'noir_street', bgColor: '#4c1d95' },
                photoLook: 'photorealistic psychological horror portrait, shadowy hooded silhouette, eerie cold moonlight with faint crimson accent, tense depth of field, 28mm lens, raw 35mm film grain, 8k --ar 16:9',
                photoMotion: 'photorealistic horror suspense shot, creeping shadows, uneasy stillness and slow eerie camera creep, 24fps film grain, 8k --ar 16:9'
            },
            animation: {
                label: '🎨 Animation',
                patch: { hat: 'cap', hatColor: '#2563eb', glasses: 'none', outfit: 'hoodie', outfitColor: '#e11d48', outfitAccent: '#fbbf24', neck: 'bandana', prop: 'headphones', aura: 'magic', bg: 'sky', bgColor: '#38bdf8' },
                photoLook: 'photorealistic live-action film adaptation of an expressive animated character, vibrant yet natural cinema lighting, rich fabric and hair detail, 50mm lens, 8k --ar 16:9',
                photoMotion: 'photorealistic live-action expressive character shot, lively gesture and natural camera movement, 24fps cinema look, 8k --ar 16:9'
            }
        };

        let spV122Mode = 'sp';
        let spV122Genre = 'sf';

        function getActiveGenreKey() {
            const g = (appState && appState.genre) || document.getElementById('projectGenre')?.value || 'sf';
            return SP_GENRE_PROFILES[g] ? g : 'sf';
        }

        function buildPhotoPrompt(isVideo) {
            const prof = SP_GENRE_PROFILES[spV122Genre] || SP_GENRE_PROFILES.sf;
            const name = (document.getElementById('spCharName')?.value || 'Personnage').trim() || 'Personnage';
            const arch = document.getElementById('spCharArchetype')?.value || 'Héros';
            const activeChar = appState.characters.find(c => c.id === appState.selectedCharId);
            const appDesc = (activeChar && activeChar.appearance) ? activeChar.appearance.trim() : '';
            const suffix = isVideo ? prof.photoMotion : prof.photoLook;
            return `[${prof.label} • Photoréalisme] ${name} (${arch})${appDesc ? ' — ' + appDesc : ''}. ${suffix}`;
        }

        function updatePhotoBox() {
            const box = document.getElementById('spV122PhotoBox');
            const ta = document.getElementById('spV122PhotoOut');
            if (!box || !ta) return;
            const imgP = buildPhotoPrompt(false);
            const vidP = buildPhotoPrompt(true);
            ta.value = `IMAGE:\n${imgP}\n\nVIDÉO:\n${vidP}`;
            box.classList.toggle('hidden', spV122Mode !== 'photo');
        }

        window.setSpV122RenderMode = function (mode) {
            spV122Mode = (mode === 'photo') ? 'photo' : 'sp';
            const b1 = document.getElementById('spV122BtnSp');
            const b2 = document.getElementById('spV122BtnPhoto');
            if (b1) b1.classList.toggle('active', spV122Mode === 'sp');
            if (b2) b2.classList.toggle('active', spV122Mode === 'photo');
            updatePhotoBox();
        };

        window.applySpV122Genre = function (genreKey, silent) {
            const prof = SP_GENRE_PROFILES[genreKey];
            if (!prof) return;
            spV122Genre = genreKey;
            spState = { ...spState, ...prof.patch };
            document.querySelectorAll('#spV122GenreChips .sp-v122-chip').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.genre === genreKey);
            });
            renderSpStudioUI();
            updatePhotoBox();
            if (!silent) showToast(`🎭 Preset SP-Studio « ${prof.label} » appliqué`);
        };

        window.copySpV122PhotoPrompt = function () {
            updatePhotoBox();
            const val = document.getElementById('spV122PhotoOut')?.value || '';
            if (val) copyTextToClipboard(val, 'Prompt Photoréaliste');
        };

        window.applySpV122PhotoToChar = function () {
            updatePhotoBox();
            const char = appState.characters.find(c => c.id === appState.selectedCharId);
            if (!char) {
                showToast("Sélectionnez ou créez d'abord un personnage");
                return;
            }
            char.imagePrompt = buildPhotoPrompt(false);
            char.videoPrompt = buildPhotoPrompt(true);
            saveData();
            renderCharacterEditor();
            showToast(`📸 Prompts photoréalistes enregistrés sur « ${char.name} »`);
        };

        function ensureSpV122UI() {
            const controlsCol = document.querySelector('#spStudioModal .sp-controls-panel');
            if (controlsCol && !document.getElementById('spV122GenreBar')) {
                const bar = document.createElement('div');
                bar.id = 'spV122GenreBar';
                bar.className = 'sp-v122-genre-bar';
                const chips = Object.entries(SP_GENRE_PROFILES).map(([k, p]) =>
                    `<button type="button" class="sp-v122-chip" data-genre="${k}" onclick="applySpV122Genre('${k}', false)">${p.label}</button>`
                ).join('');
                bar.innerHTML = `
                    <div style="display:flex; flex-direction:column; gap:5px; flex:1; min-width:200px;">
                        <span style="font-size:0.73rem; font-weight:800; color:var(--accent);">🎭 Univers SP-Studio par genre :</span>
                        <div class="sp-v122-chips" id="spV122GenreChips">${chips}</div>
                    </div>
                    <div class="sp-v122-render-switch" role="group" aria-label="Rendu cible">
                        <button type="button" class="sp-v122-render-btn active" id="spV122BtnSp" onclick="setSpV122RenderMode('sp')">🎨 SP-Studio</button>
                        <button type="button" class="sp-v122-render-btn" id="spV122BtnPhoto" onclick="setSpV122RenderMode('photo')">📸 Photoréalisme</button>
                    </div>
                `;
                controlsCol.insertBefore(bar, controlsCol.firstChild);
            }

            const stagePanel = document.querySelector('#spStudioModal .sp-stage-panel');
            if (stagePanel && !document.getElementById('spV122PhotoBox')) {
                const pBox = document.createElement('div');
                pBox.id = 'spV122PhotoBox';
                pBox.className = 'sp-v122-photo-box hidden';
                pBox.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong style="font-size:0.74rem; color:#67e8f9;">📸 Prompt Photoréalisme</strong>
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="btn-mini" onclick="copySpV122PhotoPrompt()">Copier</button>
                            <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="applySpV122PhotoToChar()">Appliquer</button>
                        </div>
                    </div>
                    <textarea id="spV122PhotoOut" readonly></textarea>
                `;
                stagePanel.appendChild(pBox);
            }
        }

        const _origOpenSp = openSpStudioModal;
        openSpStudioModal = function (loadActiveChar = true) {
            _origOpenSp(loadActiveChar);
            ensureSpV122UI();
            const gKey = getActiveGenreKey();
            spV122Genre = gKey;
            const char = appState.characters.find(c => c.id === appState.selectedCharId);
            if (!loadActiveChar || !char || !char.spStudioConfig) {
                applySpV122Genre(gKey, true);
            } else {
                document.querySelectorAll('#spV122GenreChips .sp-v122-chip').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.genre === gKey);
                });
                updatePhotoBox();
            }
        };
        window.openSpStudioModal = openSpStudioModal;

        const _origRenderLive = renderSpStudioLive;
        renderSpStudioLive = function () {
            _origRenderLive();
            updatePhotoBox();
        };
        window.renderSpStudioLive = renderSpStudioLive;
    })();

    // V142 : Ferme automatiquement le menu Portrait de la Bible lors d'un clic extérieur ou Échap
    document.addEventListener('click', (e) => {
        document.querySelectorAll('details.portrait-menu[open]').forEach(d => {
            if (!d.contains(e.target)) d.open = false;
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('details.portrait-menu[open]').forEach(d => { d.open = false; });
        }
    });
