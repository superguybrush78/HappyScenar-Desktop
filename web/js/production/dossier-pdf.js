// HappyScenar — production/dossier-pdf.js : dossier de production imprimable / PDF (ex-12 §1)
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

