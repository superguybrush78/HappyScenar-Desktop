// HappyScenar — features/image-analysis.js : analyse visuelle (Canvas offline & Gemini Vision) + lightbox
    // --- ANALYSE VISUELLE (CANVAS & GEMINI) ---
    function analyzeImageOfflineCanvas(imageSrc) {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = function() {
                const canvas = document.createElement('canvas');
                canvas.width = 64; canvas.height = 64;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, 64, 64);
                try {
                    const data = ctx.getImageData(0, 0, 64, 64).data;
                    let totalLum = 0;
                    const colorBuckets = {};
                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i], g = data[i + 1], b = data[i + 2];
                        totalLum += (0.299 * r + 0.587 * g + 0.114 * b);
                        const qr = Math.round(r / 32) * 32, qg = Math.round(g / 32) * 32, qb = Math.round(b / 32) * 32;
                        const hex = "#" + [qr, qg, qb].map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');
                        colorBuckets[hex] = (colorBuckets[hex] || 0) + 1;
                    }
                    const avgLum = totalLum / (64 * 64);
                    const lightingDesc = avgLum < 75
                        ? "low-key chiaroscuro lighting, deep shadows, high contrast"
                        : (avgLum > 175 ? "high-key bright diffused lighting, airy highlights" : "balanced cinematic natural lighting, rich midtones");
                    const sortedColors = Object.entries(colorBuckets).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]);
                    resolve({
                        palette: sortedColors,
                        lighting: lightingDesc,
                        styleTags: `cinematic film still, ${lightingDesc}, color palette (${sortedColors.join(', ')}), 35mm lens, 8k --ar 16:9`
                    });
                } catch (err) {
                    resolve({ palette: ["#1e293b", "#d4af37"], lighting: "dramatic lighting", styleTags: "cinematic film still, 35mm lens --ar 16:9" });
                }
            };
            img.onerror = () => resolve({ palette: [], lighting: "cinematic lighting", styleTags: "cinematic film still, 35mm lens --ar 16:9" });
            img.src = imageSrc;
        });
    }

    async function callGeminiVision(imageDataUrl, instructionPrompt) {
        const apiKey = getGeminiKey();
        if (!apiKey) return null;
        let base64Data = "", mimeType = "image/jpeg";
        if (imageDataUrl.startsWith("data:")) {
            const parts = imageDataUrl.split(",");
            mimeType = parts[0].split(":")[1].split(";")[0];
            base64Data = parts[1];
        } else {
            base64Data = await new Promise((resolve) => {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.onload = () => {
                    const c = document.createElement("canvas");
                    c.width = img.width; c.height = img.height;
                    c.getContext("2d").drawImage(img, 0, 0);
                    resolve(c.toDataURL("image/jpeg", 0.8).split(",")[1]);
                };
                img.onerror = () => resolve(null);
                img.src = imageDataUrl;
            });
        }
        if (!base64Data) return null;
        const response = await fetch(geminiEndpoint(), {
            method: "POST",
            headers: geminiHeaders(),
            body: JSON.stringify({
                contents: [{ parts: [{ text: instructionPrompt }, { inline_data: { mime_type: mimeType, data: base64Data } }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });
        if (!response.ok) throw new Error("Erreur API Gemini (HTTP " + response.status + ")");
        const data = await response.json();
        return JSON.parse(data.candidates[0].content.parts[0].text);
    }

    async function analyzeMoodboardImage(itemId) {
        const item = (appState.moodboard || []).find(m => m.id === itemId);
        if (!item || !item.image) return;
        showToast("🔍 Analyse visuelle en cours...");
        const offlineData = await analyzeImageOfflineCanvas(item.image);
        item.palette = offlineData.palette;

        if (getGeminiKey()) {
            try {
                const prompt = `Tu es un directeur de la photographie. Analyse cette image de film de référence. Réponds en JSON avec 3 clés : "filmStyleSummary" (résumé en français max 15 mots), "globalStyleSuffix" (suffixe technique en anglais pour Midjourney/Flux résumant lumière, optique, colorimétrie), "referencePrompt" (prompt complet en anglais).`;
                const aiResult = await callGeminiVision(item.image, prompt);
                if (aiResult) {
                    item.caption = aiResult.filmStyleSummary || item.caption;
                    item.prompt = aiResult.referencePrompt || offlineData.styleTags;
                    if (aiResult.globalStyleSuffix) {
                        appState.aiStyle = aiResult.globalStyleSuffix;
                        document.getElementById('projectAiStyle').value = appState.aiStyle;
                    }
                    saveData(); renderMoodboard();
                    showToast("✨ Style du film extrait et appliqué !");
                    return;
                }
            } catch (e) { console.warn(e); }
        }
        item.prompt = offlineData.styleTags;
        appState.aiStyle = offlineData.styleTags;
        document.getElementById('projectAiStyle').value = appState.aiStyle;
        saveData(); renderMoodboard();
        showToast("🎨 Palette & éclairage extraits (hors-ligne) !");
    }

    async function analyzeSceneReferenceImage(sceneId) {
        const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!scene || !scene.image) return;
        showToast("🔍 Analyse du plan de référence...");
        const offlineData = await analyzeImageOfflineCanvas(scene.image);
        const charsPresent = (scene.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
        const charDesc = charsPresent.length > 0 ? charsPresent.map(c => `${c.name} (${c.appearance || c.archetype})`).join(", ") : "the protagonist";

        if (getGeminiKey()) {
            try {
                const prompt = `Transpose l'esthétique, le cadrage et la lumière de cette image de référence à la scène suivante : Lieu "${scene.heading}", Personnages "${charDesc}", Action "${scene.synopsis}". Réponds en JSON avec 2 clés en anglais : "imagePrompt" et "videoPrompt".`;
                const aiResult = await callGeminiVision(scene.image, prompt);
                if (aiResult) {
                    scene.imagePrompt = aiResult.imagePrompt;
                    scene.videoPrompt = aiResult.videoPrompt;
                    saveData(); renderScenes();
                    showToast("✨ Mise en scène transposée !");
                    return;
                }
            } catch (e) { console.warn(e); }
        }
        scene.imagePrompt = `Cinematic shot inspired by reference framing, ${scene.heading}. Featuring ${charDesc}. Action: ${scene.synopsis || 'dramatic scene'}. ${offlineData.lighting}, color palette ${offlineData.palette.join(', ')}, 35mm lens, 8k --ar 16:9`;
        scene.videoPrompt = `Cinematic camera movement matching reference mood, ${scene.heading}. ${charDesc} performing: ${scene.synopsis || 'subtle dramatic action'}. ${offlineData.lighting}, 24fps.`;
        saveData(); renderScenes();
        showToast("🎨 Ambiance appliquée aux prompts !");
    }

    function openLightbox(src) {
        const clean = safeImageSrc(src);
        if (!clean) return;
        document.getElementById('lightboxImg').src = clean;
        document.getElementById('lightbox').classList.remove('hidden');
    }
    function closeLightbox() { document.getElementById('lightbox').classList.add('hidden'); }
