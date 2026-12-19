// HappyScenar — bible/nano-banana-gen.js : génération d'images Nano Banana sur lieux, objets & faits (ex-08b §9)
    // =========================================================================
    // V75.1 : GÉNÉRATION D'IMAGES 🍌 NANO BANANA SUR LIEUX, OBJETS & FAITS
    // =========================================================================
    async function runLocationNanoBanana(locId) {
        const loc = (appState.locations || []).find(x => x.id === locId);
        if (!loc) return;
        const prompt = (loc.imagePrompt || '').trim()
            || `Wide establishing cinema shot of ${loc.prefix || 'INT.'} ${loc.name} (${loc.narrativeRole || 'Décor'}). ${loc.description || ''} ${loc.atmosphere || ''} ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Décor Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt décor copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération du décor via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                loc.image = dataUrl;
                if (!loc.imagePrompt) loc.imagePrompt = prompt;
                saveData();
                renderLocationEditor();
                renderLocationsSidebar();
                if (typeof autoComposeAllSceneVisuals === 'function') {
                    autoComposeAllSceneVisuals(appState, false);
                }
                showToast("✅ Décor généré par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Décor Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }

    async function runItemNanoBanana(itemId) {
        const it = (appState.items || []).find(x => x.id === itemId);
        if (!it) return;
        const prompt = (it.imagePrompt || '').trim()
            || `Macro cinematic insert shot of ${it.name} (${it.category || 'Artefact'}). ${it.description || ''} ${it.significance || ''} dramatic rim lighting, shallow depth of field, ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Objet Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt objet copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération du visuel d'objet via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                it.image = dataUrl;
                if (!it.imagePrompt) it.imagePrompt = prompt;
                saveData();
                renderItemEditor();
                renderItemsSidebar();
                showToast("✅ Visuel d'objet généré par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Objet Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }

    async function runFactNanoBanana(factId) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        const prompt = (f.imagePrompt || '').trim()
            || `Cinematic flashback illustration depicting '${f.title}' (${f.category || 'Règle'}). ${f.details || ''} dramatic volumetric lighting, ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Fait Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt illustration copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération de l'illustration via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                f.image = dataUrl;
                if (!f.imagePrompt) f.imagePrompt = prompt;
                saveData();
                renderFactEditor();
                renderFactsSidebar();
                showToast("✅ Illustration générée par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Fait Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }


