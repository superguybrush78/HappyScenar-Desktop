// HappyScenar — characters/bilingual-prompts.js : gestion bilingue des prompts FR/EN (ex-04 §5)
    // =========================================================================
    // V36 : GESTION BILINGUE DES PROMPTS (🇫🇷 FR / 🇬🇧 EN)
    // =========================================================================
    const PROMPT_TRANSLATION_PAIRS = [
        // En-têtes & formats
        ["[Google Vids Prompt] Create a cinematic", "[Prompt Google Vids] Créer une scène cinématographique"],
        ["[Google Vids Character Clip] Cinematic character introduction", "[Clip Personnage Google Vids] Présentation cinématographique"],
        ["Storyboard frame", "Plan storyboard"],
        ["Cinematic video sequence", "Séquence vidéo cinématographique"],
        ["Cinematic screen test video", "Vidéo essai caméra cinéma"],
        ["Character motion test", "Test d'animation personnage"],
        ["Character portrait of", "Portrait de personnage de"],
        ["Character portrait", "Portrait de personnage"],
        ["Stylized character portrait of", "Portrait stylisé de personnage de"],
        ["Character animation of", "Animation de personnage de"],
        ["A cinematic", "Un photogramme cinématographique"],
        ["still frame", "plan fixe"],
        // Cadrages
        ["Wide establishing shot", "Plan large d'ensemble"],
        ["Medium wide shot", "Plan moyen large"],
        ["Medium close-up", "Plan rapproché poitrine"],
        ["Extreme close-up", "Très gros plan"],
        ["Low-angle heroic shot", "Contre-plongée héroïque"],
        ["Over-the-shoulder shot", "Plan par-dessus l'épaule"],
        // Mouvements caméra
        ["Slow cinematic dolly-in camera movement", "Mouvement de caméra travelling avant lent"],
        ["Smooth tracking shot following the subject", "Travelling latéral fluide suivant le sujet"],
        ["Gentle slow pull-back revealing the environment", "Travelling arrière lent révélant le décor"],
        ["Subtle handheld camera movement for realism", "Caméra épaule subtile et réaliste"],
        ["Slow panoramic pan across the scene", "Panoramique lent sur la scène"],
        ["Static tripod shot with subtle environmental motion", "Plan fixe sur trépied avec légers mouvements d'ambiance"],
        ["Slow camera push-in", "Travelling avant lent"],
        ["Cinematic camera movement matching reference mood", "Mouvement de caméra cinéma fidèle à l'ambiance de référence"],
        // Lumières & rendu
        ["cinematic atmospheric lighting", "éclairage cinématographique atmosphérique"],
        ["golden hour warm sunlight", "lumière chaude de l'heure dorée"],
        ["low-key chiaroscuro lighting, deep shadows", "clair-obscur sombre, ombres profondes"],
        ["low-key chiaroscuro lighting", "éclairage clair-obscur sombre"],
        ["moody neon reflections at night", "reflets néons nocturnes atmosphériques"],
        ["soft natural diffused daylight", "lumière naturelle douce et diffuse"],
        ["balanced cinematic natural lighting, rich midtones", "éclairage naturel cinématographique équilibré, tons moyens riches"],
        ["high-key bright diffused lighting, airy highlights", "éclairage lumineux diffus, hautes lumières aériennes"],
        ["Volumetric lighting", "Éclairage volumétrique"],
        ["volumetric lighting", "éclairage volumétrique"],
        ["atmospheric lighting", "éclairage atmosphérique"],
        ["dramatic lighting", "éclairage dramatique"],
        // Optiques & textures
        ["cinematic sci-fi film still", "photogramme de film de science-fiction"],
        ["classic cinema western film still", "photogramme de film western classique"],
        ["warm romantic cinema still", "photogramme de comédie romantique chaleureuse"],
        ["dark neo-noir thriller film still", "photogramme de thriller néo-noir sombre"],
        ["epic fantasy cinema still", "photogramme de film fantasy épique"],
        ["intimate indie drama film still", "photogramme de drame indépendant intimiste"],
        ["atmospheric horror film still", "photogramme de film d'horreur atmosphérique"],
        ["stylized theatrical animated feature film still", "photogramme de film d'animation stylisé"],
        ["cinematic film still", "photogramme cinématographique"],
        ["anamorphic lens flare", "reflet d'objectif anamorphique"],
        ["35mm anamorphic lens", "objectif anamorphique 35mm"],
        ["35mm lens", "objectif 35mm"],
        ["50mm prime lens", "objectif fixe 50mm"],
        ["50mm lens", "objectif 50mm"],
        ["24mm wide angle lens", "objectif grand-angle 24mm"],
        ["shallow depth of field", "faible profondeur de champ"],
        ["depth of field", "profondeur de champ"],
        ["35mm film grain", "grain argentique 35mm"],
        ["subtle film grain", "grain argentique subtil"],
        ["natural film grain", "grain argentique naturel"],
        ["color palette", "palette de couleurs"],
        // Connecteurs & descriptions
        ["Featuring", "Avec"],
        ["in motion:", "en action :"],
        ["Action & camera:", "Action & caméra :"],
        ["Subject & action:", "Sujet & action :"],
        ["Lighting & mood:", "Lumière & ambiance :"],
        ["Lighting:", "Lumière :"],
        ["Visual style:", "Style visuel :"],
        ["Mood/audio cue:", "Ambiance sonore :"],
        ["Composition with strong", "Composition avec forte"],
        ["Subtle atmospheric particles", "Particules atmosphériques subtiles"],
        ["natural facial expressions", "expressions faciales naturelles"],
        ["smooth 24fps film motion", "mouvement cinéma fluide 24 ips"],
        ["dramatic tension", "tension dramatique"],
        ["Subtle breathing and micro-expression portrait of", "Portrait vidéo avec respiration subtile et micro-expressions de"],
        ["eye blink, slight head turn toward light", "battement de paupières, léger mouvement de tête vers la lumière"],
        ["Expressive eyes reflecting inner conflict", "Regard expressif reflétant son conflit intérieur"],
        ["a lone protagonist", "un protagoniste solitaire"],
        ["Smooth pacing suitable for voiceover and visual storytelling", "Rythme fluide adapté à une voix-off narrative"],
        ["stable framing, no flicker", "cadrage stable, sans scintillement"],
        ["24fps", "24 ips"]
    ];

    function getPromptLang() {
        return appState.promptLang === 'fr' ? 'fr' : 'en';
    }

    function updatePromptLangButtonsUI() {
        const lang = getPromptLang();
        document.querySelectorAll('.global-lang-fr, .sync-lang-fr').forEach(b => b.classList.toggle('active', lang === 'fr'));
        document.querySelectorAll('.global-lang-en, .sync-lang-en').forEach(b => b.classList.toggle('active', lang === 'en'));
    }

    function setGlobalPromptLang(lang) {
        appState.promptLang = (lang === 'fr') ? 'fr' : 'en';
        saveData();
        updatePromptLangButtonsUI();
        if (!document.getElementById('promptStudioModal')?.classList.contains('hidden')) {
            generateStudioPrompts();
        }
        if (!document.getElementById('charStudioModal')?.classList.contains('hidden')) {
            updateCharStudioPreview();
        }
        showToast(appState.promptLang === 'fr' ? "🇫🇷 Langue des prompts basculée en Français !" : "🇬🇧 Langue des prompts basculée en Anglais !");
    }

    function translatePromptTextOffline(text, targetLang) {
        if (!text || !text.trim()) return text;
        let out = text;
        const pairs = [...PROMPT_TRANSLATION_PAIRS].sort((a, b) => {
            const srcA = targetLang === 'fr' ? a[0] : a[1];
            const srcB = targetLang === 'fr' ? b[0] : b[1];
            return srcB.length - srcA.length;
        });
        for (const [enStr, frStr] of pairs) {
            const src = targetLang === 'fr' ? enStr : frStr;
            const dst = targetLang === 'fr' ? frStr : enStr;
            const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            out = out.replace(new RegExp(escaped, 'gi'), dst);
        }
        return out;
    }

    async function translatePromptWithOptionalGemini(text, targetLang) {
        const apiKey = getGeminiKey();
        if (!apiKey || !text || !text.trim()) return null;
        try {
            const langLabel = targetLang === 'fr' ? 'français' : 'anglais';
            const response = await fetch(geminiEndpoint(), {
                method: "POST",
                headers: geminiHeaders(),
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Traduis ce prompt de génération IA (image ou vidéo) en ${langLabel} cinématographique naturel en conservant les paramètres techniques (comme --ar 16:9, --style raw, 35mm, 8k). Réponds uniquement par le prompt traduit sans guillemets ni commentaire :\n\n${text}`
                        }]
                    }]
                })
            });
            if (!response.ok) return null;
            const data = await response.json();
            const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            return translated || null;
        } catch (e) {
            return null;
        }
    }

    async function switchFieldPromptLang(entityType, entityId, fieldName, targetLang) {
        appState.promptLang = targetLang;
        updatePromptLangButtonsUI();

        let obj = null;
        if (entityType === 'scene') {
            obj = (appState.scenes[appState.currentStepId] || []).find(s => s.id === entityId);
        } else if (entityType === 'character') {
            obj = (appState.characters || []).find(c => c.id === entityId);
        } else if (entityType === 'moodboard') {
            obj = (appState.moodboard || []).find(m => m.id === entityId);
        }
        if (!obj) return;

        const currentVal = (obj[fieldName] || '').trim();
        if (!currentVal) {
            if (entityType === 'scene') {
                autoGenerateScenePrompts(entityId, targetLang);
            } else if (entityType === 'character') {
                autoGenerateCharPrompts(targetLang);
            } else {
                showToast("Le prompt est vide : analysez d'abord l'image.");
            }
            return;
        }

        // Conversion instantanée hors-ligne
        let converted = translatePromptTextOffline(currentVal, targetLang);

        // Si clé Gemini configurée, traduction fluide complète en plus
        if (getGeminiKey()) {
            showToast(targetLang === 'fr' ? "🇫🇷 Traduction IA en français..." : "🇬🇧 Traduction IA en anglais...");
            const aiTrans = await translatePromptWithOptionalGemini(currentVal, targetLang);
            if (aiTrans) converted = aiTrans;
        }

        obj[fieldName] = converted;
        saveData();

        if (entityType === 'scene') renderScenes();
        else if (entityType === 'character') renderCharacterEditor();
        else if (entityType === 'moodboard') renderMoodboard();

        showToast(targetLang === 'fr' ? "🇫🇷 Prompt basculé en Français !" : "🇬🇧 Prompt basculé en Anglais !");
    }


