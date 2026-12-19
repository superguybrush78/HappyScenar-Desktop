// HappyScenar — ui/view-analytics.js : vue 4 Diagnostic Narratif & Script Doctor
    // --- VUE 4 : DIAGNOSTIC NARRATIF & SCRIPT DOCTOR ---
    function renderAnalytics() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let totalScenes = 0;
        let actCounts = { 1: 0, 2: 0, 3: 0 };
        const stepCounts = HERO_STEPS.map(step => {
            const count = (appState.scenes[step.id] || []).length;
            totalScenes += count;
            actCounts[step.act] += count;
            return count;
        });

        const alerts = [];
        alerts.push({ type: 'ok', text: `${genreProfile.icon} Genre du projet : ${genreProfile.label} — Codes clés : ${genreProfile.codes}` });

        if (totalScenes === 0) {
            alerts.push({ type: 'warn', text: "Aucune scène n'a encore été créée dans le séquencier." });
        } else {
            const p1 = Math.round((actCounts[1] / totalScenes) * 100);
            const p2 = Math.round((actCounts[2] / totalScenes) * 100);
            const p3 = Math.round((actCounts[3] / totalScenes) * 100);
            alerts.push({ type: 'ok', text: `Équilibre des Actes : Acte I (${p1}% — cible ~25%), Acte II (${p2}% — cible ~50%), Acte III (${p3}% — cible ~25%). Total : ${totalScenes} scène(s).` });
            if (actCounts[2] === 0) alerts.push({ type: 'warn', text: "L'Acte II (L'Initiation) ne contient aucune scène." });
            if ((appState.scenes[8] || []).length === 0) alerts.push({ type: 'warn', text: "L'Étape 8 (L'Épreuve Suprême / Point Médian) est vide : c'est le pivot central du récit." });
        }

        const hasShadow = appState.characters.some(c => c.archetype === "Ombre");
        const hasMentor = appState.characters.some(c => c.archetype === "Mentor");
        if (!hasShadow) alerts.push({ type: 'warn', text: "Archétype manquant : Aucun personnage « Ombre » (antagoniste ou blocage intérieur majeur) n'est défini." });
        if (!hasMentor) alerts.push({ type: 'warn', text: "Archétype manquant : Aucun personnage « Mentor » (guide ou donateur) n'est défini." });

        const step8Scenes = appState.scenes[8] || [];
        const mentorIds = appState.characters.filter(c => c.archetype === "Mentor").map(c => c.id);
        const mentorInStep8 = step8Scenes.some(s => (s.characterIds || []).some(id => mentorIds.includes(id)));
        if (mentorInStep8) {
            alerts.push({ type: 'warn', text: "Alerte Dramaturgique (Étape 8) : Un « Mentor » est présent dans l'Épreuve Suprême. Assurez-vous qu'il ne sauve pas le Héros à sa place." });
        }

        appState.characters.forEach(c => {
            let appears = false;
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach(s => {
                    if ((s.characterIds || []).includes(c.id)) appears = true;
                });
            });
            if (!appears) {
                alerts.push({ type: 'warn', text: `Casting inutilisé : « ${escapeHtml(c.name)} » (${escapeHtml(c.archetype)}) n'est encore associé à aucune scène.` });
            }
        });

        document.getElementById('diagnosticAlerts').innerHTML = alerts.map(a =>
            `<div class="alert-item ${a.type === 'warn' ? 'alert-warn' : 'alert-ok'}">${a.text}</div>`
        ).join('');

        const width = 1040, height = 285, padLeft = 42, padBottom = 66, padTop = 24, padRight = 24;
        const chartW = width - padLeft - padRight;
        const chartH = height - padTop - padBottom;
        const maxScenes = Math.max(...stepCounts, 4);
        const colW = chartW / 12;

        let barsSvg = '', points = [], labelsSvg = '', gridSvg = '';
        [0.25, 0.5, 0.75, 1].forEach(frac => {
            const gy = padTop + chartH - frac * chartH;
            gridSvg += `<line x1="${padLeft}" y1="${gy}" x2="${width - padRight}" y2="${gy}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3,4" />`;
        });

        HERO_STEPS.forEach((step, i) => {
            const xCenter = padLeft + i * colW + colW / 2;
            const barH = (stepCounts[i] / maxScenes) * chartH;
            const barY = padTop + chartH - barH;
            const actColor = step.act === 1 ? '#3b82f6' : (step.act === 2 ? '#ef4444' : '#10b981');

            barsSvg += `<rect x="${xCenter - 15}" y="${barY}" width="30" height="${barH}" fill="${actColor}" opacity="0.38" rx="4" />`;
            if (stepCounts[i] > 0) {
                barsSvg += `<text x="${xCenter}" y="${barY - 6}" fill="var(--text-main)" font-size="11" font-weight="600" text-anchor="middle">${stepCounts[i]}</text>`;
            }

            const tensionY = padTop + chartH - (step.tension / 100) * chartH;
            points.push(`${xCenter},${tensionY}`);
            const rawShort = String(step.short || '').replace(/^\d+\.\s*/, '');
            const cleanShort = rawShort.length > 11 ? rawShort.slice(0, 10).trim() + '…' : rawShort;
            labelsSvg += `<text x="${xCenter}" y="${height - 40}" fill="var(--text-muted)" font-size="10" text-anchor="middle">
                <tspan x="${xCenter}" dy="0" font-weight="700" fill="${actColor}">É.${step.id}</tspan>
                <tspan x="${xCenter}" dy="14" font-size="9.5" fill="var(--text-muted)">${escapeHtml(cleanShort)}</tspan>
            </text>`;
        });

        const firstPtX = padLeft + colW / 2;
        const lastPtX = padLeft + 11 * colW + colW / 2;
        const baseLineY = padTop + chartH;
        const areaPath = `<polygon fill="url(#hjTensionGrad)" points="${firstPtX},${baseLineY} ${points.join(' ')} ${lastPtX},${baseLineY}" />`;
        const polyline = `<polyline fill="none" stroke="var(--accent)" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round" points="${points.join(' ')}" />`;
        const dots = points.map((pt, idx) => {
            const [cx, cy] = pt.split(',');
            const stepId = HERO_STEPS[idx].id;
            const stepTitle = escapeHtml(HERO_STEPS[idx].title || `Étape ${stepId}`);
            return `<circle cx="${cx}" cy="${cy}" r="5.5" fill="var(--bg-panel)" stroke="var(--accent)" stroke-width="2.5" style="cursor:pointer;" onclick="switchView('structure'); selectStep(${stepId});"><title>${stepTitle} — Cliquer pour ouvrir</title></circle>`;
        }).join('');

        document.getElementById('tensionChartContainer').innerHTML = `
            <svg viewBox="0 0 ${width} ${height}" style="width:100%; min-width:780px; background:var(--ui-surface-0, #121417); border:1px solid var(--ui-hairline, #363c46); border-radius:9px;">
                <defs>
                    <linearGradient id="hjTensionGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.22" />
                        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01" />
                    </linearGradient>
                </defs>
                ${gridSvg}
                <line x1="${padLeft}" y1="${baseLineY}" x2="${width - padRight}" y2="${baseLineY}" stroke="rgba(148,163,184,0.25)" />
                ${areaPath}${barsSvg}${polyline}${dots}${labelsSvg}
            </svg>
        `;

        if (appState.characters.length === 0) {
            document.getElementById('matrixContainer').innerHTML = `<p style="color:var(--text-muted);">Aucun personnage créé.</p>`;
            return;
        }

        let headerRow = `<tr><th style="text-align:left;">Personnage (Archétype)</th>` +
            HERO_STEPS.map(s => `<th title="${s.title}">É.${s.id}</th>`).join('') + `</tr>`;

        let bodyRows = appState.characters.map(c => {
            const cells = HERO_STEPS.map(step => {
                const isPresent = (appState.scenes[step.id] || []).some(s => (s.characterIds || []).includes(c.id));
                return `<td>${isPresent ? '<span class="dot-present" title="Présent"></span>' : '·'}</td>`;
            }).join('');
            const avatar = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs" style="vertical-align:middle; margin-right:6px;">` : '';
            return `<tr><td class="char-col">${avatar}${escapeHtml(c.name)} <span style="color:var(--accent); font-size:0.75rem;">(${escapeHtml(c.archetype)})</span></td>${cells}</tr>`;
        }).join('');

        document.getElementById('matrixContainer').innerHTML = `<table class="matrix-table"><thead>${headerRow}</thead><tbody>${bodyRows}</tbody></table>`;
    }
