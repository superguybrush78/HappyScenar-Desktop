// HappyScenar — characters/prompt-studio.js : studio générateur de prompts image & vidéo depuis une description (ex-04 §1)
    // =========================================================================
    // V31 : STUDIO GÉNÉRATEUR DE PROMPTS IMAGE & VIDÉO DEPUIS UNE DESCRIPTION
    // =========================================================================
    function openPromptStudioModal() {
        document.getElementById('promptStudioModal').classList.remove('hidden');
        const descEl = document.getElementById('psDescription');
        if (descEl && !descEl.value.trim()) {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            if (stepScenes.length > 0 && stepScenes[stepScenes.length - 1].synopsis) {
                descEl.value = stepScenes[stepScenes.length - 1].synopsis;
            }
        }
        generateStudioPrompts();
    }

    function closePromptStudioModal() {
        document.getElementById('promptStudioModal').classList.add('hidden');
    }

    function generateStudioPrompts() {
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        const outImg = document.getElementById('psOutImage');
        const outVid = document.getElementById('psOutVideo');
        if (!outImg || !outVid) return;

        if (!desc) {
            outImg.value = '';
            outVid.value = '';
            return;
        }

        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const shotEl = document.getElementById('psShotType');
        const lightEl = document.getElementById('psLighting');
        const motEl = document.getElementById('psCameraMotion');
        const shot = lang === 'fr' ? shotEl.options[shotEl.selectedIndex].text : shotEl.value;
        const lighting = lang === 'fr' ? lightEl.options[lightEl.selectedIndex].text : lightEl.value;
        const motion = lang === 'fr' ? motEl.options[motEl.selectedIndex].text : motEl.value;
        const target = document.getElementById('psTargetAI').value;
        const rawStyle = (appState.aiStyle || genreProfile.aiStyle || '').replace(/--ar\s+\S+/g, '').trim();
        const baseStyle = lang === 'fr' ? translatePromptTextOffline(rawStyle, 'fr') : rawStyle;

        if (lang === 'fr') {
            if (target === 'mj') {
                outImg.value = `${shot}, ${desc}. Lumière : ${lighting}, composition cinématographique riche, belle profondeur de champ, ${baseStyle} --ar 16:9 --style raw`;
                outVid.value = `${motion}, ${shot}. ${desc}. Lumière : ${lighting}, mouvement fluide et naturel, profondeur atmosphérique, vidéo cinéma 24 ips, format 16:9.`;
            } else if (target === 'vids') {
                outImg.value = `Plan storyboard (${genreProfile.label}) : ${shot} — ${desc}. Lumière : ${lighting}. Style visuel : ${baseStyle}, cadrage propre 16:9.`;
                outVid.value = `[Prompt Google Vids] Créer une scène vidéo cinématographique (${genreProfile.label}, 16:9). Visuel : ${shot}, ${desc}. Caméra : ${motion}. Lumière et ambiance : ${lighting}. Style : ${baseStyle}. Rythme fluide adapté à une voix-off narrative.`;
            } else if (target === 'flux') {
                outImg.value = `Photogramme de film (${genreProfile.label}). ${shot} montrant ${desc}. Éclairé par : ${lighting}, textures détaillées, grain argentique naturel, ${baseStyle}.`;
                outVid.value = `Séquence vidéo cinématographique (${genreProfile.label}) : ${motion}. ${desc}. Lumière : ${lighting}, physique réaliste et micro-expressions, éclairage cohérent, 24 ips.`;
            } else {
                outImg.value = `[${genreProfile.label}] ${shot}, ${desc}, lumière ${lighting}, objectif anamorphique 35mm, ${baseStyle}`;
                outVid.value = `[${genreProfile.label}] ${motion}. Sujet et action : ${desc}. Éclairage : ${lighting}. Mouvement cinéma fluide 24 ips, cadrage stable, sans scintillement.`;
            }
        } else {
            if (target === 'mj') {
                outImg.value = `${shot}, ${desc}. ${lighting}, rich cinematic composition, depth of field, ${baseStyle} --ar 16:9 --style raw`;
                outVid.value = `${motion}, ${shot}. ${desc}. ${lighting}, natural fluid motion, atmospheric depth, smooth 24fps cinematic video, 16:9 widescreen.`;
            } else if (target === 'vids') {
                outImg.value = `Storyboard frame (${genreProfile.label}): ${shot} — ${desc}. Lighting: ${lighting}. Visual style: ${baseStyle}, 16:9 clean framing.`;
                outVid.value = `[Google Vids Prompt] Create a cinematic ${genreProfile.label} video scene (16:9). Visuals: ${shot}, ${desc}. Camera: ${motion}. Lighting & mood: ${lighting}. Style: ${baseStyle}. Smooth pacing suitable for voiceover and visual storytelling.`;
            } else if (target === 'flux') {
                outImg.value = `A cinematic ${genreProfile.label} still frame. ${shot} showing ${desc}. Illuminated with ${lighting}, crisp textures, natural film grain, ${baseStyle}.`;
                outVid.value = `Cinematic video sequence (${genreProfile.label}): ${motion}. ${desc}. ${lighting}, realistic physics and micro-expressions, consistent lighting, 24fps.`;
            } else {
                outImg.value = `[${genreProfile.label}] ${shot}, ${desc}, ${lighting}, 35mm anamorphic lens, ${baseStyle}`;
                outVid.value = `[${genreProfile.label}] ${motion}. Subject & action: ${desc}. Lighting: ${lighting}. Smooth 24fps film motion, stable framing, no flicker.`;
            }
        }
    }

    function applyStudioPromptsToLastScene() {
        const imgP = (document.getElementById('psOutImage')?.value || '').trim();
        const vidP = (document.getElementById('psOutVideo')?.value || '').trim();
        if (!imgP && !vidP) { showToast("Saisissez d'abord une description."); return; }

        const stepId = appState.currentStepId || 1;
        if (!appState.scenes[stepId] || appState.scenes[stepId].length === 0) {
            addScene();
        }
        const list = appState.scenes[stepId];
        const targetScene = list[list.length - 1];
        if (imgP) targetScene.imagePrompt = imgP;
        if (vidP) targetScene.videoPrompt = vidP;
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        if (desc && !targetScene.synopsis) targetScene.synopsis = desc;

        saveData();
        renderScenes();
        closePromptStudioModal();
        showToast("📥 Prompts Image & Vidéo appliqués à la scène !");
    }

    function downloadSingleStudioPrompts() {
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        const imgP = (document.getElementById('psOutImage')?.value || '').trim();
        const vidP = (document.getElementById('psOutVideo')?.value || '').trim();
        if (!imgP && !vidP) { showToast("Aucun prompt à exporter."); return; }
        const content = `DESCRIPTION :
${desc}

--- PROMPT IMAGE ---
${imgP}

--- PROMPT VIDÉO ---
${vidP}
`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sanitizeFileSlug(appState.title)}_prompt_ia.txt`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast("⬇️ Prompts Image & Vidéo exportés (.txt) !");
    }


