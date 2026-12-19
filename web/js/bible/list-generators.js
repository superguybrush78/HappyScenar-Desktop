// HappyScenar — bible/list-generators.js : studios générateurs par listes — objets/artefacts & faits canoniques (ex-08b §5)
    // =========================================================================
    // V74 : STUDIOS GÉNÉRATEURS PAR LISTES — OBJETS/ARTEFACTS & FAITS CANONIQUES
    // =========================================================================
    var ITEM_STUDIO_PRESETS = {
        ring:    { name: "L'Anneau Scellé", category: "Artefact / MacGuffin", status: "Caché", materialIdx: 0, wearIdx: 3, powerIdx: 0, costIdx: 0 },
        blade:   { name: "Lame de l'Aube", category: "Arme / Outil", status: "Intact", materialIdx: 1, wearIdx: 4, powerIdx: 1, costIdx: 1 },
        map:     { name: "Carte aux Runes Lunaires", category: "Indice / Document", status: "Intact", materialIdx: 2, wearIdx: 0, powerIdx: 2, costIdx: 2 },
        key:     { name: "Clé du Passage Oublié", category: "Artefact / MacGuffin", status: "Caché", materialIdx: 4, wearIdx: 0, powerIdx: 2, costIdx: 4 },
        journal: { name: "Carnet Chiffré", category: "Indice / Document", status: "Volé", materialIdx: 4, wearIdx: 4, powerIdx: 3, costIdx: 4 },
        chip:    { name: "Puce Mémorielle Alpha", category: "Technologie", status: "Caché", materialIdx: 5, wearIdx: 1, powerIdx: 3, costIdx: 1 },
        locket:  { name: "Médaillon de Famille", category: "Souvenir / Symbole", status: "Intact", materialIdx: 0, wearIdx: 0, powerIdx: 5, costIdx: 5 },
        elixir:  { name: "Fiole d'Élixir Stellaire", category: "Artefact / MacGuffin", status: "Intact", materialIdx: 7, wearIdx: 3, powerIdx: 4, costIdx: 3 }
    };

    var FACT_STUDIO_PRESETS = {
        magic_cost: { title: "Le Prix de la Magie Ancienne", category: "Règle de l'univers", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 0, visIdx: 1, impactIdx: 2 },
        betrayal:   { title: "La Trahison du Serment d'Origine", category: "Événement passé", certainty: "Canon établi", timeframeIdx: 2, domainIdx: 5, visIdx: 3, impactIdx: 4 },
        deadline:   { title: "L'Ultimatum du Dernier Rayon", category: "Chronologie", certainty: "Canon établi", timeframeIdx: 4, domainIdx: 4, visIdx: 1, impactIdx: 0 },
        lineage:    { title: "La Véritable Filiation du Héros", category: "Secret / Révélation", certainty: "Canon établi", timeframeIdx: 5, domainIdx: 3, visIdx: 2, impactIdx: 2 },
        oath:       { title: "La Règle Sacrée du Pacte", category: "Relation / Pacte", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 5, visIdx: 0, impactIdx: 1 },
        tech_rule:  { title: "La Limite Critique du Système", category: "Règle de l'univers", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 1, visIdx: 1, impactIdx: 5 },
        cataclysm:  { title: "La Chute de la Cité Ancienne", category: "Événement passé", certainty: "Canon établi", timeframeIdx: 1, domainIdx: 2, visIdx: 0, impactIdx: 4 },
        red_herring:{ title: "La Rumeur Orchestrée par l'Ombre", category: "Secret / Révélation", certainty: "Fausse piste", timeframeIdx: 3, domainIdx: 2, visIdx: 4, impactIdx: 3 }
    };

    function buildItemStudioCardSVG(name, category, status, accentHex) {
        const iconMap = {
            "Artefact / MacGuffin": "💍",
            "Indice / Document": "🗺️",
            "Arme / Outil": "⚔️",
            "Souvenir / Symbole": "📿",
            "Technologie": "💾",
            "Autre": "🎒"
        };
        const ico = iconMap[category] || "🎒";
        const safeName = String(name || "Nouvel Objet").replace(/[<>&"]/g, '').slice(0, 28);
        const safeSub = `${category} • ${status}`.replace(/[<>&"]/g, '');
        const col = accentHex || "#f59e0b";
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
            <defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#141821"/><stop offset="100%" stop-color="#0a0d12"/>
            </linearGradient></defs>
            <rect width="320" height="180" fill="url(#ig)"/>
            <circle cx="160" cy="68" r="36" fill="${col}" opacity="0.16"/>
            <rect x="10" y="10" width="300" height="160" rx="10" fill="none" stroke="${col}" stroke-width="2" opacity="0.72"/>
            <text x="160" y="79" text-anchor="middle" font-size="36">${ico}</text>
            <text x="160" y="122" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#f8fafc">${safeName}</text>
            <text x="160" y="144" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" fill="${col}">${safeSub}</text>
        </svg>`;
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    function openItemStudioModal() {
        const ownerSel = document.getElementById('isOwner');
        const originSel = document.getElementById('isOrigin');
        if (ownerSel) {
            ownerSel.innerHTML = `<option value="">— Aucun / Non attribué —</option>` +
                (appState.characters || []).map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.archetype)})</option>`).join('');
        }
        if (originSel) {
            originSel.innerHTML = `<option value="">— Lieu non précisé —</option>` +
                (appState.locations || []).map(l => `<option value="${l.id}">${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('');
        }
        const cur = getActiveItem();
        if (cur) {
            document.getElementById('isName').value = cur.name || '';
            if (cur.category) document.getElementById('isCategory').value = cur.category;
            if (cur.status) document.getElementById('isStatus').value = cur.status;
            if (ownerSel) ownerSel.value = cur.ownerCharId ? String(cur.ownerCharId) : '';
            if (originSel) originSel.value = cur.originLocId ? String(cur.originLocId) : '';
        }
        document.getElementById('isPresetSelect').value = '';
        updateItemStudioPreview();
        document.getElementById('itemStudioModal').classList.remove('hidden');
    }

    function closeItemStudioModal() {
        const m = document.getElementById('itemStudioModal');
        if (m) m.classList.add('hidden');
    }

    function applyItemStudioPreset(key) {
        const p = ITEM_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('isName').value = p.name;
        document.getElementById('isCategory').value = p.category;
        document.getElementById('isStatus').value = p.status;
        document.getElementById('isMaterial').selectedIndex = p.materialIdx;
        document.getElementById('isWear').selectedIndex = p.wearIdx;
        document.getElementById('isPower').selectedIndex = p.powerIdx;
        document.getElementById('isCost').selectedIndex = p.costIdx;
        updateItemStudioPreview();
    }

    function randomizeItemStudio() {
        const randNames = ["Sceau des Brumes", "Boussole d'Obsidienne", "Clé de l'Observatoire", "Lame d'Argent Froid", "Médaillon Brisé", "Grimoire d'Écume", "Cristal d'Écho", "Lettre Scellée"];
        document.getElementById('isName').value = randNames[Math.floor(Math.random() * randNames.length)];
        ['isCategory', 'isStatus', 'isMaterial', 'isWear', 'isPower', 'isCost'].forEach(id => {
            const sel = document.getElementById(id);
            if (sel && sel.options.length) sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        });
        updateItemStudioPreview();
    }

    function updateItemStudioPreview() {
        const name = (document.getElementById('isName').value || '').trim() || 'Objet Mystérieux';
        const category = document.getElementById('isCategory').value;
        const status = document.getElementById('isStatus').value;
        const [matEn, matFr, matCol] = (document.getElementById('isMaterial').value || '||#f59e0b').split('|');
        const [wearEn, wearFr] = (document.getElementById('isWear').value || '|').split('|');
        const [powFr, powEn] = (document.getElementById('isPower').value || '|').split('|');
        const costFr = document.getElementById('isCost').value;
        const ownerId = document.getElementById('isOwner').value ? Number(document.getElementById('isOwner').value) : null;
        const originId = document.getElementById('isOrigin').value ? Number(document.getElementById('isOrigin').value) : null;
        const ownerObj = (appState.characters || []).find(c => c.id === ownerId);
        const originObj = (appState.locations || []).find(l => l.id === originId);

        const imgSrc = buildItemStudioCardSVG(name, category, status, matCol);
        const previewImg = document.getElementById('isLivePreviewImg');
        if (previewImg) previewImg.src = imgSrc;

        const descFr = `${name} (${category}, statut : ${status}) en ${matFr}, ${wearFr}.`;
        const sigFr = `Pouvoir / rôle : ${powFr}. Risque narratif : ${costFr}.` +
            (ownerObj ? ` Porteur actuel : ${ownerObj.name}.` : '') +
            (originObj ? ` Origine : ${originObj.name}.` : '');

        const summaryBox = document.getElementById('isSummaryBox');
        if (summaryBox) {
            summaryBox.innerHTML = `<strong>${escapeHtml(name)}</strong> — ${escapeHtml(descFr)}<br><span style="color:var(--text-muted);">${escapeHtml(sigFr)}</span>`;
        }

        const styleSuffix = (appState.aiStyle || '').trim() || 'cinematic film still, 8k --ar 16:9';
        const isEn = (appState.promptLang || 'fr') === 'en';
        const imgPrompt = isEn
            ? `Macro cinematic insert shot of "${name}" (${category}), crafted from ${matEn}, ${wearEn}, subtle narrative aura (${powEn}), dramatic chiaroscuro rim lighting, shallow depth of field, ${styleSuffix}`
            : `Plan macro cinématographique sur « ${name} » (${category}), façonné en ${matFr}, ${wearFr}, détail narratif suggérant qu'il ${powFr}, éclairage dramatique en contre-jour, faible profondeur de champ, ${styleSuffix}`;
        const vidPrompt = isEn
            ? `Slow cinematic macro dolly-in circling "${name}" made of ${matEn}, ${wearEn}, fine dust motes floating in dramatic light as subtle energy hints that it ${powEn}, 24fps`
            : `Travelling macro circulaire très lent sur « ${name} » en ${matFr}, ${wearFr}, fines particules en suspension dans une lumière dramatique, 24fps`;

        document.getElementById('isOutImage').value = imgPrompt;
        document.getElementById('isOutVideo').value = vidPrompt;
        if (typeof updatePromptLangButtonsUI === 'function') updatePromptLangButtonsUI();
    }

    function collectItemStudioPayload() {
        const name = (document.getElementById('isName').value || '').trim() || 'Nouvel Objet';
        const category = document.getElementById('isCategory').value;
        const status = document.getElementById('isStatus').value;
        const [, matFr, matCol] = (document.getElementById('isMaterial').value || '||#f59e0b').split('|');
        const [, wearFr] = (document.getElementById('isWear').value || '|').split('|');
        const [powFr] = (document.getElementById('isPower').value || '|').split('|');
        const costFr = document.getElementById('isCost').value;
        const ownerCharId = document.getElementById('isOwner').value ? Number(document.getElementById('isOwner').value) : null;
        const originLocId = document.getElementById('isOrigin').value ? Number(document.getElementById('isOrigin').value) : null;
        return {
            name, category, status, ownerCharId, originLocId,
            description: `Façonné en ${matFr}, ${wearFr}.`,
            significance: `Fonction clé : ${powFr}. Enjeu / risque : ${costFr}.`,
            image: buildItemStudioCardSVG(name, category, status, matCol),
            imagePrompt: document.getElementById('isOutImage').value.trim(),
            videoPrompt: document.getElementById('isOutVideo').value.trim()
        };
    }

    function applyItemStudioToCurrent() {
        const cur = getActiveItem();
        if (!cur) { createItemFromStudio(); return; }
        Object.assign(cur, collectItemStudioPayload());
        saveData();
        setBibleSection('items');
        renderItemsSidebar();
        renderItemEditor();
        closeItemStudioModal();
        showToast(`🎒 Objet « ${cur.name} » mis à jour !`);
    }

    function createItemFromStudio() {
        const payload = collectItemStudioPayload();
        createNewItem(payload);
        switchView('characters');
        setBibleSection('items');
        closeItemStudioModal();
    }

    function downloadItemStudioPNG() {
        const img = document.getElementById('isLivePreviewImg');
        if (!img || !img.src) return;
        const canvas = document.createElement('canvas');
        canvas.width = 960; canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const loader = new Image();
        loader.onload = () => {
            ctx.drawImage(loader, 0, 0, 960, 540);
            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `${slugAscii(document.getElementById('isName').value || 'objet', 'objet')}.png`;
            a.click();
        };
        loader.src = img.src;
    }

    // ---------- STUDIO FAITS CANONIQUES & RÈGLES DU MONDE ----------
    function openFactStudioModal() {
        const entSel = document.getElementById('fsEntity');
        if (entSel) {
            const charOpts = (appState.characters || []).map(c => `<option value="char:${c.id}">👤 ${escapeHtml(c.name)}</option>`).join('');
            const locOpts = (appState.locations || []).map(l => `<option value="loc:${l.id}">📍 ${escapeHtml(l.name)}</option>`).join('');
            entSel.innerHTML = `<option value="">— Aucun élément lié —</option>` +
                (charOpts ? `<optgroup label="Personnages">${charOpts}</optgroup>` : '') +
                (locOpts ? `<optgroup label="Lieux">${locOpts}</optgroup>` : '');
        }
        const cur = getActiveCanonFact();
        if (cur) {
            document.getElementById('fsTitle').value = cur.title || '';
            if (cur.category) document.getElementById('fsCategory').value = cur.category;
            if (cur.certainty) document.getElementById('fsCertainty').value = cur.certainty;
        }
        document.getElementById('fsPresetSelect').value = '';
        updateFactStudioPreview();
        document.getElementById('factStudioModal').classList.remove('hidden');
    }

    function closeFactStudioModal() {
        const m = document.getElementById('factStudioModal');
        if (m) m.classList.add('hidden');
    }

    function applyFactStudioPreset(key) {
        const p = FACT_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('fsTitle').value = p.title;
        document.getElementById('fsCategory').value = p.category;
        document.getElementById('fsCertainty').value = p.certainty;
        document.getElementById('fsTimeframe').selectedIndex = p.timeframeIdx;
        document.getElementById('fsDomain').selectedIndex = p.domainIdx;
        document.getElementById('fsVisibility').selectedIndex = p.visIdx;
        document.getElementById('fsImpact').selectedIndex = p.impactIdx;
        updateFactStudioPreview();
    }

    function randomizeFactStudio() {
        const randTitles = ["La Loi du Dernier Serment", "L'Éclipse du Secteur Nord", "Le Pacte des Anciens", "La Faille du Protocole", "Le Secret de la Lignée", "La Règle d'Or de l'Ombre"];
        document.getElementById('fsTitle').value = randTitles[Math.floor(Math.random() * randTitles.length)];
        ['fsCategory', 'fsCertainty', 'fsTimeframe', 'fsDomain', 'fsVisibility', 'fsImpact'].forEach(id => {
            const sel = document.getElementById(id);
            if (sel && sel.options.length) sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        });
        updateFactStudioPreview();
    }

    function updateFactStudioPreview() {
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const timeframe = document.getElementById('fsTimeframe').value;
        const [domFr, domEn] = (document.getElementById('fsDomain').value || '|').split('|');
        const visFr = document.getElementById('fsVisibility').value;
        const impactFr = document.getElementById('fsImpact').value;
        const entSel = document.getElementById('fsEntity');
        const entLabel = (entSel && entSel.value && entSel.selectedOptions[0]) ? entSel.selectedOptions[0].textContent.replace(/^[👤📍]\s*/, '') : '';

        const detailsFr = `Concerne ${domFr}${entLabel ? ` (lié à ${entLabel})` : ''}. ${visFr}. Sur le plan dramatique, ce fait ${impactFr}.`;
        const summaryBox = document.getElementById('fsSummaryBox');
        if (summaryBox) {
            summaryBox.innerHTML = `<strong>${escapeHtml(title)}</strong> <span class="canon-status-pill">${escapeHtml(certainty)}</span><br><span style="color:var(--text-muted);">${escapeHtml(category)} • ${escapeHtml(timeframe)} — ${escapeHtml(detailsFr)}</span>`;
        }

        const styleSuffix = (appState.aiStyle || '').trim() || 'cinematic film still, 8k --ar 16:9';
        const isEn = (appState.promptLang || 'fr') === 'en';
        const imgPrompt = isEn
            ? `Cinematic mythic flashback illustration representing "${title}"${entLabel ? ` featuring ${entLabel}` : ''}, centered on ${domEn}, dramatic volumetric lighting, symbolic composition, ${styleSuffix}`
            : `Illustration cinématographique / flashback illustrant « ${title} »${entLabel ? ` autour de ${entLabel}` : ''}, centrée sur ${domFr}, lumière dramatique volumétrique, composition symbolique, ${styleSuffix}`;
        const vidPrompt = isEn
            ? `Slow atmospheric prologue montage illustrating "${title}"${entLabel ? ` (${entLabel})` : ''}, sweeping camera reveal over ${domEn}, deep dramatic shadows and subtle particles, 24fps`
            : `Séquence prologue / flashback au ralenti illustrant « ${title} »${entLabel ? ` (${entLabel})` : ''}, mouvement de caméra ample sur ${domFr}, ambiance dramatique, 24fps`;

        document.getElementById('fsOutImage').value = imgPrompt;
        document.getElementById('fsOutVideo').value = vidPrompt;
        if (typeof updatePromptLangButtonsUI === 'function') updatePromptLangButtonsUI();
    }

    function collectFactStudioPayload() {
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Nouveau Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const timeframe = document.getElementById('fsTimeframe').value;
        const [domFr] = (document.getElementById('fsDomain').value || '|').split('|');
        const visFr = document.getElementById('fsVisibility').value;
        const impactFr = document.getElementById('fsImpact').value;
        const entSel = document.getElementById('fsEntity');
        const entLabel = (entSel && entSel.value && entSel.selectedOptions[0]) ? entSel.selectedOptions[0].textContent.replace(/^[👤📍]\s*/, '') : '';
        return {
            title, category, certainty, timeframe,
            details: `Concerne ${domFr}${entLabel ? ` (lié à ${entLabel})` : ''}. ${visFr}. Conséquence dramatique : ${impactFr}.`,
            imagePrompt: document.getElementById('fsOutImage').value.trim(),
            videoPrompt: document.getElementById('fsOutVideo').value.trim()
        };
    }

    function applyFactStudioToCurrent() {
        const cur = getActiveCanonFact();
        if (!cur) { createFactFromStudio(); return; }
        Object.assign(cur, collectFactStudioPayload());
        saveData();
        setBibleSection('facts');
        renderFactsSidebar();
        renderFactEditor();
        closeFactStudioModal();
        showToast(`📜 Fait canonique « ${cur.title} » mis à jour !`);
    }

    function createFactFromStudio() {
        const payload = collectFactStudioPayload();
        createNewCanonFact(payload);
        switchView('characters');
        setBibleSection('facts');
        closeFactStudioModal();
    }

    // Fermeture via Échap pour les 2 nouvelles modales V74
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeItemStudioModal();
            closeFactStudioModal();
        }
    });


