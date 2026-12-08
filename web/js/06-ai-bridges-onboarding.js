// HappyScenar — 06-ai-bridges-onboarding.js : Ponts IA (Nano Banana, Google Vids, ElevenLabs, Pack Production) & Accueil guidé 3 étapes

    // =========================================================================
    // V61 : PONT IA DÉPORTÉES (GEMINI NANO BANANA, GOOGLE VIDS, ELEVENLABS)
    //       + IMPORT MP4/MP3 + GÉNÉRATION API DIRECTE + PACK PRODUCTION LOT
    // =========================================================================
    function safeVideoSrc(url) {
        if (typeof url !== 'string') return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^(data:video\/(?:mp4|webm|ogg|quicktime);|https?:\/\/|blob:)/i.test(trimmed)) return trimmed;
        return '';
    }

    var hjPreviewVoiceAudioEl = null;
    function togglePreviewSceneVoiceAudio(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc || !sc.voiceAudio) return;
        if (hjPreviewVoiceAudioEl && hjPreviewVoiceAudioEl.dataset && hjPreviewVoiceAudioEl.dataset.sceneId === String(sceneId)) {
            try { hjPreviewVoiceAudioEl.pause(); } catch (e) {}
            hjPreviewVoiceAudioEl = null;
            renderScenes();
            return;
        }
        if (hjPreviewVoiceAudioEl) {
            try { hjPreviewVoiceAudioEl.pause(); } catch (e) {}
            hjPreviewVoiceAudioEl = null;
        }
        const clean = safeAudioSrc(sc.voiceAudio);
        if (!clean) { showToast("⚠️ Audio voix illisible."); return; }
        const a = new Audio(clean);
        a.dataset = { sceneId: String(sceneId) };
        hjPreviewVoiceAudioEl = a;
        a.onended = () => { if (hjPreviewVoiceAudioEl === a) { hjPreviewVoiceAudioEl = null; renderScenes(); } };
        a.onerror = () => { if (hjPreviewVoiceAudioEl === a) { hjPreviewVoiceAudioEl = null; renderScenes(); } showToast("⚠️ Impossible de lire l'audio voix."); };
        a.play().catch(() => showToast("⚠️ Lecture audio bloquée par le navigateur."));
        renderScenes();
    }

    function renderCharacterElevenLabsHTML(char) {
        const voices = getCachedElevenLabsVoices();
        const curId = char.elevenLabsVoiceId || '';
        const selectHtml = voices.length > 0
            ? `<select style="flex:1; min-width:160px; padding:6px 8px; font-size:0.8rem;" onchange="if(this.value) { updateCharacterField('elevenLabsVoiceId', this.value); renderCharacterEditor(); }">
                <option value="">-- Choisir dans mes voix ElevenLabs (${voices.length}) --</option>
                ${voices.map(v => `<option value="${escapeHtml(v.voice_id)}" ${v.voice_id === curId ? 'selected' : ''}>${escapeHtml(v.name)}${v.category ? ' (' + escapeHtml(v.category) + ')' : ''}</option>`).join('')}
               </select>`
            : '';
        return `
            <div class="form-group" style="margin-top:12px; margin-bottom:0; padding:10px; background:rgba(168,85,247,0.08); border:1px solid rgba(168,85,247,0.32); border-radius:6px;">
                <label style="color:#e9d5ff;">🎙️ Voix ElevenLabs (IA Déportée)</label>
                <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                    ${selectHtml}
                    <input type="text" style="flex:1; min-width:160px; padding:6px 8px; font-size:0.82rem;" placeholder="Voice ID ElevenLabs (ex: 21m00Tcm4TlvDq8ikWAM)" value="${escapeHtml(curId)}" onchange="updateCharacterField('elevenLabsVoiceId', this.value.trim())">
                    <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="testCharacterElevenLabsVoice(${char.id})" title="Tester cette voix via API ElevenLabs (ou ouvrir ElevenLabs)">🔊 Tester</button>
                </div>
            </div>
        `;
    }

    function renderSceneRemoteAIBridgeHTML(scene) {
        const hasApiGemini = !!getGeminiKey();
        const hasApiEleven = !!getElevenLabsKey();
        const hasClip = !!(scene.videoClip && safeVideoSrc(scene.videoClip));
        const hasVoice = !!(scene.voiceAudio && safeAudioSrc(scene.voiceAudio));
        const isPlayingVoice = !!(hjPreviewVoiceAudioEl && hjPreviewVoiceAudioEl.dataset && hjPreviewVoiceAudioEl.dataset.sceneId === String(scene.id));

        return `
            <div class="ia-bridge-panel">
                <div class="ia-bridge-header">
                    <span><strong style="color:var(--text-main);">🚀 Pont IA Déportées</strong> — envoyez en 1 clic, importez le résultat pour l'Animatique</span>
                    <button type="button" class="btn-mini" onclick="openApiModal()" title="Configurer vos clés API Gemini & ElevenLabs">⚙️ ${hasApiGemini || hasApiEleven ? 'APIs actives' : 'Configurer APIs'}</button>
                </div>
                <div class="ia-bridge-grid">
                    <!-- 1. GEMINI NANO BANANA (IMAGE) -->
                    <div class="ia-bridge-card banana">
                        <div class="ia-bridge-title" style="color:#fde047;">
                            <span>🍌 Nano Banana (Image)</span>
                            ${scene.image ? '<span class="ia-media-pill">✓ Image</span>' : ''}
                        </div>
                        <div class="ia-bridge-actions">
                            <button type="button" class="btn-mini" style="border-color:#facc15; color:#fde047; font-weight:700;" onclick="runSceneNanoBanana(${scene.id})" title="${hasApiGemini ? 'Générer l\'image directement via API Gemini Nano Banana' : 'Copier le prompt Image calibré et ouvrir Gemini'}">${hasApiGemini ? '✨ Générer API' : '📋+🍌 Ouvrir Gemini'}</button>
                            <button type="button" class="btn-mini" onclick="document.getElementById('sceneImgInput_${scene.id}').click()" title="Importer l'image téléchargée depuis Gemini / Nano Banana">🖼️ Image</button>
                            <button type="button" class="btn-mini" onclick="setSceneImageUrl(${scene.id})" title="Coller une URL directe d'image">🔗 URL</button>
                            <button type="button" class="btn-mini" onclick="copyNanoBananaPrompt(${scene.id}, this)" title="Copier le prompt calibré pour Nano Banana">📋 Prompt</button>
                            ${scene.image ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="updateScene(${scene.id}, 'image', ''); renderScenes();" title="Retirer l'image">✕</button>` : ''}
                        </div>
                    </div>

                    <!-- 2. GOOGLE VIDS (CLIP VIDÉO MP4) -->
                    <div class="ia-bridge-card vids">
                        <div class="ia-bridge-title" style="color:#7dd3fc;">
                            <span>🎬 Google Vids (Clip)</span>
                            ${hasClip ? '<span class="ia-media-pill">✓ MP4</span>' : ''}
                        </div>
                        <div class="ia-bridge-actions">
                            <button type="button" class="btn-mini" style="border-color:#38bdf8; color:#7dd3fc; font-weight:700;" onclick="openGoogleVidsForScene(${scene.id})" title="Copier le brief Google Vids complet et ouvrir vids.google.com">📋+🎬 Ouvrir Vids</button>
                            <button type="button" class="btn-mini" onclick="document.getElementById('sceneVidFile_${scene.id}').click()" title="Importer le clip MP4/WebM exporté de Google Vids">📹 MP4</button>
                            <button type="button" class="btn-mini" onclick="setSceneVideoClipUrl(${scene.id})" title="Coller une URL directe de clip vidéo">🔗 URL</button>
                            <button type="button" class="btn-mini" onclick="copyGoogleVidsPrompt(${scene.id}, this)" title="Copier le brief/prompt complet pour Google Vids">📋 Prompt</button>
                            ${hasClip ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="updateScene(${scene.id}, 'videoClip', ''); renderScenes();" title="Retirer le clip vidéo">✕</button>` : ''}
                        </div>
                        <input type="file" id="sceneVidFile_${scene.id}" accept="video/mp4,video/webm,video/*" style="display:none" onchange="uploadSceneVideoClip(${scene.id}, event)">
                    </div>

                    <!-- 3. ELEVENLABS (VOIX MP3) -->
                    <div class="ia-bridge-card eleven">
                        <div class="ia-bridge-title" style="color:#e9d5ff;">
                            <span>🎙️ ElevenLabs (Voix)</span>
                            ${hasVoice ? '<span class="ia-media-pill">✓ MP3</span>' : ''}
                        </div>
                        <div class="ia-bridge-actions">
                            <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff; font-weight:700;" onclick="runSceneElevenLabs(${scene.id})" title="${hasApiEleven ? 'Générer l\'audio des dialogues via API ElevenLabs' : 'Copier le texte propre des dialogues et ouvrir ElevenLabs'}">${hasApiEleven ? '✨ Générer API' : '📋+🎙️ Ouvrir Eleven'}</button>
                            <button type="button" class="btn-mini" onclick="document.getElementById('sceneVoiceFile_${scene.id}').click()" title="Importer le MP3/WAV téléchargé depuis ElevenLabs">🎧 MP3</button>
                            <button type="button" class="btn-mini" onclick="copyElevenLabsPrompt(${scene.id}, this)" title="Copier le texte propre des dialogues pour ElevenLabs">📋 Prompt</button>
                            ${hasVoice ? `<button type="button" class="btn-mini" style="border-color:#10b981; color:#6ee7b7;" onclick="togglePreviewSceneVoiceAudio(${scene.id})" title="Écouter la voix ElevenLabs">${isPlayingVoice ? '⏹️' : '▶️'}</button>` : ''}
                            ${hasVoice ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="updateScene(${scene.id}, 'voiceAudio', ''); renderScenes();" title="Retirer l'audio voix">✕</button>` : ''}
                        </div>
                        <input type="file" id="sceneVoiceFile_${scene.id}" accept="audio/mpeg,audio/wav,audio/*" style="display:none" onchange="uploadSceneVoiceAudio(${scene.id}, event)">
                    </div>
                </div>
            </div>
        `;
    }

    // ---------- 1. NANO BANANA (GEMINI IMAGE) ----------
    function buildNanoBananaScenePrompt(scene) {
        if (!scene) return '';
        let prompt = (scene.imagePrompt || '').trim();
        if (!prompt) {
            const chars = (scene.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
            const charStr = chars.map(c => `${c.name}${c.appearance ? ' (' + c.appearance + ')' : ''}`).join(', ');
            const style = appState.aiStyle || (GENRE_PROFILES[appState.genre] || GENRE_PROFILES.sf).aiStyle;
            prompt = `Cinematic 16:9 film still — ${scene.heading || 'Scene'}. ${charStr ? 'Characters: ' + charStr + '. ' : ''}${scene.synopsis || ''}. ${style}`.trim();
        }
        return prompt;
    }

    function copyNanoBananaPrompt(sceneId, btnEl) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const prompt = buildNanoBananaScenePrompt(sc);
        copyTextToClipboard(prompt, 'Prompt Nano Banana', btnEl);
    }

    async function generateImageWithGeminiBanana(promptText) {
        const apiKey = getGeminiKey();
        if (!apiKey) return null;
        const model = getGeminiImageModel();
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify({
                contents: [{ parts: [{ text: promptText }] }],
                generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
            })
        });
        if (!res.ok) {
            const errTxt = await res.text().catch(() => '');
            throw new Error(`HTTP ${res.status} ${errTxt.slice(0, 120)}`);
        }
        const data = await res.json();
        const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
        for (const p of parts) {
            const inline = p.inlineData || p.inline_data;
            if (inline && inline.data) {
                const mime = inline.mimeType || inline.mime_type || 'image/png';
                return `data:${mime};base64,${inline.data}`;
            }
        }
        throw new Error("Aucune image retournée par ce modèle Gemini.");
    }

    async function runSceneNanoBanana(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const prompt = buildNanoBananaScenePrompt(sc);
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt copié & Gemini ouvert ! Collez le prompt puis Ctrl+V sur la scène.", 4500);
            return;
        }
        showToast("🍌 Génération de l'image via Gemini Nano Banana en cours...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                sc.image = dataUrl;
                if (!sc.imagePrompt) sc.imagePrompt = prompt;
                saveData();
                renderScenes();
                showToast("✅ Image générée par Nano Banana et ajoutée à la scène !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié pour collage manuel.`, 5500);
        }
    }

    async function runCharNanoBanana(charId) {
        const c = (appState.characters || []).find(x => x.id === charId);
        if (!c) return;
        const prompt = (c.imagePrompt || '').trim() || `Cinematic character portrait of ${c.name} (${c.archetype}). ${c.appearance || ''}. ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Portrait Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt portrait copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération du portrait via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                c.image = dataUrl;
                if (!c.imagePrompt) c.imagePrompt = prompt;
                saveData();
                renderCharacterEditor();
                renderCharactersSidebar();
                showToast("✅ Portrait généré par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Portrait Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }

    // ---------- 2. GOOGLE VIDS (BRIEF 1-CLIC + IMPORT MP4/WEBM) ----------
    function buildGoogleVidsSceneBrief(scene, stepTitle = '') {
        const chars = (scene.characterIds || []).map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
        const charNames = chars.map(c => c.name).join(', ');
        const lines = [
            `[GOOGLE VIDS — SCÈNE] ${scene.heading || 'SCÈNE'}`,
            stepTitle ? `Étape : ${stepTitle}` : '',
            scene.durationSec ? `Durée cible : ${scene.durationSec} secondes` : 'Durée cible : 6 secondes',
            charNames ? `Personnages : ${charNames}` : '',
            scene.synopsis ? `Action visuelle : ${scene.synopsis}` : '',
            scene.videoPrompt ? `Direction caméra / Vidéo : ${scene.videoPrompt}` : '',
            scene.dialogue ? `Voix / Dialogue :\n${scene.dialogue}` : '',
            scene.soundAmbience ? `Ambiance sonore : ${scene.soundAmbience}` : '',
            (scene.music && scene.music.title) ? `Musique : ${scene.music.title}` : ''
        ].filter(Boolean);
        return lines.join('\n');
    }

    function openGoogleVidsForScene(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const step = HERO_STEPS.find(st => (appState.scenes[st.id] || []).some(x => x.id === sceneId));
        const brief = buildGoogleVidsSceneBrief(sc, step ? step.title : '');
        copyTextToClipboard(brief, 'Brief Google Vids');
        window.open('https://vids.google.com/', '_blank', 'noopener');
        showToast("🎬 Brief Google Vids copié & Google Vids ouvert ! Importez ensuite votre MP4.", 4500);
    }

    function copyGoogleVidsPrompt(sceneId, btnEl) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const step = HERO_STEPS.find(st => (appState.scenes[st.id] || []).some(x => x.id === sceneId));
        const brief = buildGoogleVidsSceneBrief(sc, step ? step.title : '');
        copyTextToClipboard(brief, 'Prompt Google Vids', btnEl);
    }

    function uploadSceneVideoClip(sceneId, event) {
        const file = event.target && event.target.files && event.target.files[0];
        if (!file) return;
        if (file.size > 35 * 1024 * 1024) {
            showToast("⚠️ Clip trop lourd (> 35 Mo). Utilisez un clip court ou une URL directe.", 5000);
            event.target.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            updateScene(sceneId, 'videoClip', e.target.result);
            renderScenes();
            showToast(`📹 Clip vidéo « ${file.name} » attaché à la scène (prêt pour l'Animatique) !`);
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    function setSceneVideoClipUrl(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        const cur = (sc && sc.videoClip && !sc.videoClip.startsWith('data:')) ? sc.videoClip : '';
        const url = prompt("Collez l'URL directe d'un clip vidéo (.mp4 / .webm) :", cur);
        if (url === null) return;
        const clean = safeVideoSrc(url);
        if (url.trim() && !clean) {
            showToast("⚠️ URL vidéo invalide (utilisez https://...).");
            return;
        }
        updateScene(sceneId, 'videoClip', clean);
        renderScenes();
        showToast(clean ? "🔗 Clip vidéo lié à la scène !" : "Clip vidéo retiré.");
    }

    // ---------- 3. ELEVENLABS (CATALOGUE VOIX, GÉNÉRATION API, IMPORT MP3) ----------
    async function fetchElevenLabsVoicesCatalog() {
        const key = ((document.getElementById('elevenApiKeyInput') || {}).value || getElevenLabsKey()).trim();
        if (!key) {
            showToast("⚠️ Renseignez d'abord votre clé API ElevenLabs.");
            return;
        }
        localStorage.setItem('herosJourneyElevenKey', key);
        const st = document.getElementById('elevenVoicesStatus');
        if (st) st.textContent = '⏳ Chargement des voix ElevenLabs...';
        try {
            const res = await fetch('https://api.elevenlabs.io/v1/voices', {
                headers: { 'xi-api-key': key }
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            const voices = (data.voices || []).map(v => ({
                voice_id: v.voice_id,
                name: v.name,
                category: v.category || ''
            }));
            localStorage.setItem('herosJourneyElevenVoices', JSON.stringify(voices));
            if (st) st.textContent = `✅ ${voices.length} voix ElevenLabs chargées !`;
            showToast(`🎙️ ${voices.length} voix ElevenLabs chargées !`);
            if (!document.getElementById('viewCharacters').classList.contains('hidden')) renderCharacterEditor();
        } catch (err) {
            console.warn(err);
            if (st) st.textContent = `⚠️ Impossible de charger les voix (${err.message}).`;
            showToast(`⚠️ Erreur ElevenLabs : ${err.message}`);
        }
    }

    async function synthesizeElevenLabsSegment(text, voiceId) {
        const key = getElevenLabsKey();
        if (!key) throw new Error("Clé API ElevenLabs manquante");
        const vId = (voiceId || getElevenLabsDefaultVoice() || ELEVEN_VOICE_DEFAULT).trim();
        const model = getElevenLabsModel();
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vId)}`, {
            method: 'POST',
            headers: {
                'xi-api-key': key,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg'
            },
            body: JSON.stringify({
                text: text,
                model_id: model,
                voice_settings: { stability: 0.45, similarity_boost: 0.78 }
            })
        });
        if (!res.ok) {
            const errTxt = await res.text().catch(() => '');
            throw new Error(`HTTP ${res.status} ${errTxt.slice(0, 100)}`);
        }
        return await res.arrayBuffer();
    }

    function arrayBuffersToMp3DataUrl(buffers) {
        const total = buffers.reduce((s, b) => s + b.byteLength, 0);
        const merged = new Uint8Array(total);
        let offset = 0;
        buffers.forEach(b => {
            merged.set(new Uint8Array(b), offset);
            offset += b.byteLength;
        });
        let binary = '';
        const chunk = 0x8000;
        for (let i = 0; i < merged.length; i += chunk) {
            binary += String.fromCharCode.apply(null, merged.subarray(i, i + chunk));
        }
        return 'data:audio/mpeg;base64,' + btoa(binary);
    }

    async function testCharacterElevenLabsVoice(charId) {
        const c = (appState.characters || []).find(x => x.id === charId);
        if (!c) return;
        const sampleText = `Bonjour, je suis ${c.name}. Voici ma voix pour ce scénario.`;
        if (!getElevenLabsKey()) {
            copyTextToClipboard(sampleText, 'Texte test ElevenLabs');
            window.open('https://elevenlabs.io/app/speech-synthesis/text-to-speech', '_blank', 'noopener');
            showToast("🎙️ Texte copié & ElevenLabs ouvert !", 4000);
            return;
        }
        showToast(`🎙️ Test ElevenLabs pour ${c.name}...`);
        try {
            const buf = await synthesizeElevenLabsSegment(sampleText, c.elevenLabsVoiceId);
            const url = arrayBuffersToMp3DataUrl([buf]);
            const a = new Audio(url);
            a.play().catch(() => {});
        } catch (err) {
            showToast(`⚠️ Erreur ElevenLabs : ${err.message}`, 5000);
        }
    }

    function buildCleanElevenLabsScript(scene) {
        const parsed = parseDialogueText(scene.dialogue || '').filter(l => l.mode !== 'stage' && String(l.text || '').trim());
        if (parsed.length === 0) return (scene.dialogue || '').trim();
        return parsed.map(l => cleanTextForSpeech(l.text)).join('\n');
    }

    function copyElevenLabsPrompt(sceneId, btnEl) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const cleanScript = buildCleanElevenLabsScript(sc);
        if (!cleanScript) {
            showToast("⚠️ Ajoutez d'abord des dialogues dans cette scène.");
            return;
        }
        copyTextToClipboard(cleanScript, 'Prompt ElevenLabs', btnEl);
    }

    async function runSceneElevenLabs(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const parsed = parseDialogueText(sc.dialogue || '').filter(l => l.mode !== 'stage' && String(l.text || '').trim());
        if (parsed.length === 0) {
            showToast("⚠️ Ajoutez d'abord des dialogues dans cette scène.");
            return;
        }
        const cleanScript = buildCleanElevenLabsScript(sc);
        if (!getElevenLabsKey()) {
            copyTextToClipboard(cleanScript, 'Dialogue propre ElevenLabs');
            window.open('https://elevenlabs.io/app/speech-synthesis/text-to-speech', '_blank', 'noopener');
            showToast("🎙️ Dialogue copié & ElevenLabs ouvert ! Importez ensuite le MP3 sur la scène.", 4500);
            return;
        }
        showToast(`🎙️ Génération ElevenLabs de ${parsed.length} réplique(s)...`, 6000);
        try {
            const buffers = [];
            for (const line of parsed) {
                const ch = findCharacterBySpeakerName(line.speaker);
                const voiceId = (ch && ch.elevenLabsVoiceId) ? ch.elevenLabsVoiceId : getElevenLabsDefaultVoice();
                const txt = cleanTextForSpeech(line.text);
                if (!txt) continue;
                const buf = await synthesizeElevenLabsSegment(txt, voiceId);
                buffers.push(buf);
            }
            if (buffers.length > 0) {
                sc.voiceAudio = arrayBuffersToMp3DataUrl(buffers);
                saveData();
                renderScenes();
                showToast("✅ Audio voix ElevenLabs généré et attaché à la scène !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(cleanScript, 'Dialogue ElevenLabs');
            showToast(`⚠️ Erreur API ElevenLabs (${err.message}). Dialogue copié.`, 5500);
        }
    }

    function uploadSceneVoiceAudio(sceneId, event) {
        const file = event.target && event.target.files && event.target.files[0];
        if (!file) return;
        if (file.size > 15 * 1024 * 1024) {
            showToast("⚠️ Fichier audio trop lourd (> 15 Mo).", 4500);
            event.target.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            updateScene(sceneId, 'voiceAudio', e.target.result);
            renderScenes();
            showToast(`🎧 Voix ElevenLabs « ${file.name} » attachée (jouée dans l'Animatique) !`);
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    // ---------- 4. EXPORT PACK PRODUCTION PAR LOT (BANANA, VIDS, ELEVENLABS) ----------
    var currentProductionPackTab = 'all';

    function buildProductionPackText(mode = 'all') {
        const title = appState.title || 'MON SCÉNARIO';
        const genreLabel = (GENRE_PROFILES[appState.genre] || GENRE_PROFILES.sf).label;
        const out = [`# 🚀 PACK PRODUCTION IA DÉPORTÉES — ${title}`, `Genre : ${genreLabel}`, ''];

        if (mode === 'all' || mode === 'banana') {
            out.push('====================================================================');
            out.push('🍌 SECTION 1 : GEMINI / NANO BANANA (PROMPTS IMAGES)');
            out.push('====================================================================', '');
            out.push('--- PERSONNAGES ---');
            (appState.characters || []).forEach((c, idx) => {
                const p = (c.imagePrompt || '').trim() || `Cinematic portrait of ${c.name} (${c.archetype}). ${c.appearance || ''}. ${appState.aiStyle || ''}`.trim();
                out.push(`${idx + 1}. ${c.name} [${c.archetype}]\n   ${p}\n`);
            });
            if ((appState.locations || []).length > 0) {
                out.push('--- LIEUX & DÉCORS (16:9) ---');
                appState.locations.forEach((l, idx) => {
                    const p = (l.imagePrompt || '').trim() || `Wide establishing shot of ${l.name}. ${l.description || ''} ${appState.aiStyle || ''}`.trim();
                    out.push(`${idx + 1}. ${l.prefix || 'INT.'} ${l.name}\n   ${p}\n`);
                });
            }
            if ((appState.items || []).some(it => it.imagePrompt && it.imagePrompt.trim())) {
                out.push('--- OBJETS & ARTEFACTS ---');
                appState.items.filter(it => it.imagePrompt && it.imagePrompt.trim()).forEach((it, idx) => {
                    out.push(`${idx + 1}. ${it.name} [${it.category || 'Objet'}]\n   ${it.imagePrompt.trim()}\n`);
                });
            }
            if ((appState.canonFacts || []).some(f => f.imagePrompt && f.imagePrompt.trim())) {
                out.push('--- FAITS CANONIQUES / FLASHBACKS ---');
                appState.canonFacts.filter(f => f.imagePrompt && f.imagePrompt.trim()).forEach((f, idx) => {
                    out.push(`${idx + 1}. ${f.title} [${f.category || 'Règle'}]\n   ${f.imagePrompt.trim()}\n`);
                });
            }
            out.push('--- SCÈNES (16:9) ---');
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach((sc, idx) => {
                    out.push(`[Étape ${step.id} — Plan ${idx + 1}] ${sc.heading}\n${buildNanoBananaScenePrompt(sc)}\n`);
                });
            });
        }

        if (mode === 'all' || mode === 'vids') {
            out.push('====================================================================');
            out.push('🎬 SECTION 2 : GOOGLE VIDS (FICHES SCÈNES & STORYBOARD)');
            out.push('====================================================================', '');
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach((sc, idx) => {
                    out.push(`### Étape ${step.id} — Plan ${idx + 1}`);
                    out.push(buildGoogleVidsSceneBrief(sc, step.title));
                    out.push('');
                });
            });
        }

        if (mode === 'all' || mode === 'eleven') {
            out.push('====================================================================');
            out.push('🎙️ SECTION 3 : ELEVENLABS (SCRIPT VOIX PAR PERSONNAGE & SCÈNE)');
            out.push('====================================================================', '');
            out.push('--- CASTING VOICE IDs ---');
            (appState.characters || []).forEach(c => {
                out.push(`- ${c.name} (${c.archetype}) : Voice ID = ${c.elevenLabsVoiceId || '(non défini)'}`);
            });
            out.push('');
            HERO_STEPS.forEach(step => {
                (appState.scenes[step.id] || []).forEach((sc, idx) => {
                    const lines = parseDialogueText(sc.dialogue || '').filter(l => l.mode !== 'stage' && String(l.text || '').trim());
                    if (lines.length === 0) return;
                    out.push(`### Étape ${step.id} — Plan ${idx + 1} : ${sc.heading}`);
                    lines.forEach((l, li) => {
                        const ch = findCharacterBySpeakerName(l.speaker);
                        const vTag = (ch && ch.elevenLabsVoiceId) ? ` [VoiceID: ${ch.elevenLabsVoiceId}]` : '';
                        out.push(`  ${li + 1}. ${l.speaker || 'NARRATEUR'}${vTag} :\n     ${cleanTextForSpeech(l.text)}`);
                    });
                    out.push('');
                });
            });
        }

        return out.join('\n').trim();
    }

    function openProductionPackModal() {
        document.getElementById('productionPackModal').classList.remove('hidden');
        renderProductionPackTab('all');
    }

    function closeProductionPackModal() {
        document.getElementById('productionPackModal').classList.add('hidden');
    }

    function renderProductionPackTab(mode) {
        currentProductionPackTab = mode;
        ['all', 'banana', 'vids', 'eleven'].forEach(k => {
            const b = document.getElementById(`packTab_${k}`);
            if (b) b.classList.toggle('active', k === mode);
        });
        const box = document.getElementById('prodPackPreview');
        if (box) box.textContent = buildProductionPackText(mode);
    }

    function downloadProductionPack(ext = 'md') {
        const text = buildProductionPackText(currentProductionPackTab);
        const slug = (appState.title || 'scenario').toLowerCase().replace(/[^a-z0-9]+/g, '_');
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slug}_pack_ia_${currentProductionPackTab}.${ext}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast(`⬇️ Pack IA (.${ext}) téléchargé !`);
    }


    // =========================================================================
    // V62 : MOTIVATION CRÉATEUR — MODE ÉCRITURE/PROD, BARRE PROGRESSION, ACCUEIL 3 ÉTAPES
    // =========================================================================
    var hjSceneMode = localStorage.getItem('hjSceneWorkspaceMode') || 'write';
    var obCurrentStep = 1;
    var obSelectedGenre = 'sf';

    function setSceneWorkspaceMode(mode) {
        hjSceneMode = (mode === 'write') ? 'write' : 'prod';
        localStorage.setItem('hjSceneWorkspaceMode', hjSceneMode);
        applySceneModeUI();
        showToast(hjSceneMode === 'write'
            ? "✍️ Mode Écriture activé : focus total sur l'histoire et les dialogues."
            : "🎬 Mode Production IA activé : Son, Musique, Prompts & Pont IA affichés.");
    }

    function applySceneModeUI() {
        const container = document.getElementById('scenesContainer');
        if (container) container.classList.toggle('scene-mode-write', hjSceneMode === 'write');
        const btnW = document.getElementById('btnSceneModeWrite');
        const btnP = document.getElementById('btnSceneModeProd');
        if (btnW) btnW.classList.toggle('active', hjSceneMode === 'write');
        if (btnP) btnP.classList.toggle('active', hjSceneMode !== 'write');
    }

    function jumpToActNextStep(actNum) {
        const actSteps = HERO_STEPS.filter(s => s.act === actNum);
        const firstEmpty = actSteps.find(s => (appState.scenes[s.id] || []).length === 0);
        const target = firstEmpty || actSteps[0];
        if (target) selectStep(target.id);
    }

    function renderCreativeProgressBar() {
        if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
        const bar = document.getElementById('creativeProgressBar');
        if (!bar) return;

        let totalScenes = 0;
        let coveredSteps = 0;

        HERO_STEPS.forEach(st => {
            const list = appState.scenes[st.id] || [];
            if (list.length > 0) coveredSteps++;
            totalScenes += list.length;
        });

        const totalSec = typeof getTotalFilmDurationSec === 'function' ? getTotalFilmDurationSec() : 0;
        const durText = totalSec > 0 && typeof formatDurationMMSS === 'function'
            ? formatDurationMMSS(totalSec)
            : (totalScenes > 0 ? `~${formatDurationMMSS(totalScenes * 6)}` : '0:00');

        const actsMeta = [
            { num: 1, label: 'Acte I', color: 'var(--act1)', steps: [1, 2, 3, 4, 5] },
            { num: 2, label: 'Acte II', color: 'var(--act2)', steps: [6, 7, 8, 9] },
            { num: 3, label: 'Acte III', color: 'var(--act3)', steps: [10, 11, 12] }
        ];

        const actsHtml = actsMeta.map(a => {
            const doneCount = a.steps.filter(id => (appState.scenes[id] || []).length > 0).length;
            const isDone = doneCount === a.steps.length;
            return `<button type="button" class="cp-act-chip ${isDone ? 'done' : ''}" style="color:${isDone ? '#6ee7b7' : a.color};" onclick="jumpToActNextStep(${a.num})" title="Aller à la prochaine étape à écrire de l'${a.label}">${isDone ? '✅ ' : ''}${a.label} ${doneCount}/${a.steps.length}</button>`;
        }).join('');

        bar.innerHTML = `
            <div class="cp-compact-acts">${actsHtml}</div>
            <div class="cp-compact-right">
                <span>🎬 <strong style="color:var(--text-main);">${totalScenes}</strong> scène${totalScenes > 1 ? 's' : ''}</span>
                <span>•</span>
                <span>📈 <strong style="color:var(--accent);">${coveredSteps}/12</strong> étapes</span>
                <span>•</span>
                <span>⏱️ <strong style="color:var(--text-main);">${durText}</strong></span>
            </div>
        `;
    }

    // ---------- PARCOURS D'ACCUEIL GUIDÉ EN 3 ÉTAPES ----------
    function renderOnboardingGenres() {
        const grid = document.getElementById('obGenreGrid');
        if (!grid) return;
        grid.innerHTML = Object.entries(GENRE_PROFILES).map(([key, p]) => `
            <button type="button" class="ob-genre-card ${key === obSelectedGenre ? 'selected' : ''}" onclick="selectOnboardingGenre('${key}')">
                <span class="ob-ico">${p.icon}</span>
                <span>${escapeHtml(p.label.split(' (')[0])}</span>
            </button>
        `).join('');
    }

    function selectOnboardingGenre(genreKey) {
        obSelectedGenre = genreKey;
        renderOnboardingGenres();
    }

    function setOnboardingStep(step) {
        obCurrentStep = Math.max(1, Math.min(3, step));
        [1, 2, 3].forEach(n => {
            const body = document.getElementById(`obStepBody_${n}`);
            const pill = document.getElementById(`obPill_${n}`);
            if (body) body.classList.toggle('hidden', n !== obCurrentStep);
            if (pill) {
                pill.classList.toggle('active', n === obCurrentStep);
                pill.classList.toggle('completed', n < obCurrentStep);
            }
        });
        const prevBtn = document.getElementById('obPrevBtn');
        const nextBtn = document.getElementById('obNextBtn');
        const finBtn = document.getElementById('obFinishBtn');
        if (prevBtn) prevBtn.style.visibility = obCurrentStep === 1 ? 'hidden' : 'visible';
        if (nextBtn) nextBtn.classList.toggle('hidden', obCurrentStep === 3);
        if (finBtn) finBtn.classList.toggle('hidden', obCurrentStep !== 3);
    }

    function openOnboardingModal() {
        obSelectedGenre = appState.genre || 'sf';
        const hero = (appState.characters || []).find(c => c.archetype === 'Héros') || (appState.characters || [])[0];
        const tIn = document.getElementById('obTitleInput');
        if (tIn) tIn.value = (appState.title && appState.title !== 'MON NOUVEAU SCÉNARIO' && appState.title !== 'NOUVEAU SCÉNARIO') ? appState.title : '';
        const iIn = document.getElementById('obIdeaInput');
        if (iIn) iIn.value = appState.logline || '';
        const hName = document.getElementById('obHeroNameInput');
        if (hName) hName.value = (hero && hero.name && hero.name !== 'Protagoniste Principal') ? hero.name : '';
        const hWant = document.getElementById('obHeroWantInput');
        if (hWant) hWant.value = (hero && hero.want) ? hero.want : '';
        const hWound = document.getElementById('obHeroWoundInput');
        if (hWound) hWound.value = (hero && hero.wound) ? hero.wound : '';

        const firstScene = (appState.scenes[1] || [])[0];
        const sHead = document.getElementById('obSceneHeadingInput');
        if (sHead) sHead.value = firstScene ? (firstScene.heading || '') : '';
        const sAct = document.getElementById('obSceneActionInput');
        if (sAct) sAct.value = firstScene ? (firstScene.synopsis || '') : '';
        const sDlg = document.getElementById('obSceneDlgInput');
        if (sDlg) sDlg.value = firstScene ? (firstScene.dialogue || '') : '';

        renderOnboardingGenres();
        setOnboardingStep(1);
        document.getElementById('onboardingModal').classList.remove('hidden');
    }

    function closeOnboardingModal(rememberDismiss = false) {
        document.getElementById('onboardingModal').classList.add('hidden');
        if (rememberDismiss) localStorage.setItem('hjOnboardingDismissed', '1');
    }

    function finishOnboardingWizard() {
        const titleVal = (document.getElementById('obTitleInput').value || '').trim() || 'MON NOUVEAU SCÉNARIO';
        const ideaVal = (document.getElementById('obIdeaInput').value || '').trim();
        const heroName = (document.getElementById('obHeroNameInput').value || '').trim() || 'Protagoniste';
        const heroWant = (document.getElementById('obHeroWantInput').value || '').trim();
        const heroWound = (document.getElementById('obHeroWoundInput').value || '').trim();
        const sceneHeading = (document.getElementById('obSceneHeadingInput').value || '').trim() || 'INT. MONDE ORDINAIRE - JOUR';
        const sceneAction = (document.getElementById('obSceneActionInput').value || '').trim();
        const sceneDlgRaw = (document.getElementById('obSceneDlgInput').value || '').trim();

        // 1. Titre, Genre & Logline
        appState.title = titleVal;
        const titleEl = document.getElementById('projectTitle');
        if (titleEl) { titleEl.value = titleVal; if (typeof adjustProjectTitleWidth === 'function') adjustProjectTitleWidth(); }

        const genreSel = document.getElementById('projectGenre');
        if (genreSel) genreSel.value = obSelectedGenre;
        changeProjectGenre(obSelectedGenre);

        const computedLogline = ideaVal || (heroWant ? `${heroName}${heroWound ? ' (freiné par : ' + heroWound + ')' : ''} doit ${heroWant}.` : '');
        if (computedLogline) {
            appState.logline = computedLogline;
            const logEl = document.getElementById('projectLogline');
            if (logEl) logEl.value = computedLogline;
        }

        // 2. Héros
        if (!Array.isArray(appState.characters) || appState.characters.length === 0) {
            appState.characters = [{
                id: createUID(), name: heroName, archetype: 'Héros',
                avatarSource: 'archetype',
                spStudioConfig: getArchetypeSpConfig('Héros'),
                image: getArchetypeAvatarSVG('Héros'), appearance: '', imagePrompt: '', videoPrompt: '',
                wound: heroWound, lie: '', want: heroWant, need: '', arcStart: '', arcEnd: '', q_arch_1: '', q_arch_2: ''
            }];
        } else {
            const hero = appState.characters.find(c => c.archetype === 'Héros') || appState.characters[0];
            hero.name = heroName;
            if (heroWant) hero.want = heroWant;
            if (heroWound) hero.wound = heroWound;
        }
        const heroObj = appState.characters.find(c => c.archetype === 'Héros') || appState.characters[0];

        // 3. Scène d'ouverture dans l'Étape 1
        if (!appState.scenes[1]) appState.scenes[1] = [];
        const formattedDlg = sceneDlgRaw
            ? (sceneDlgRaw.includes(':') ? sceneDlgRaw : `${heroObj.name.toUpperCase()} : ${sceneDlgRaw}`)
            : '';

        if (appState.scenes[1].length === 0) {
            appState.scenes[1].push({
                id: createUID(),
                heading: sceneHeading.toUpperCase(),
                synopsis: sceneAction || `Ouverture sur ${heroObj.name} dans son quotidien.`,
                dialogue: formattedDlg,
                soundAmbience: '',
                conflict: heroWound || '',
                durationSec: 6,
                characterIds: [heroObj.id],
                image: '',
                imagePrompt: '',
                videoPrompt: '',
                lockCharStyle: true
            });
        } else {
            const sc0 = appState.scenes[1][0];
            sc0.heading = sceneHeading.toUpperCase();
            if (sceneAction) sc0.synopsis = sceneAction;
            if (formattedDlg) sc0.dialogue = formattedDlg;
            if (!sc0.characterIds || sc0.characterIds.length === 0) sc0.characterIds = [heroObj.id];
        }

        localStorage.setItem('hjOnboardingDismissed', '1');
        hjSceneMode = 'write';
        localStorage.setItem('hjSceneWorkspaceMode', 'write');

        saveData();
        selectStep(1);
        applySceneModeUI();
        renderCreativeProgressBar();
        closeOnboardingModal(true);
        switchView('write');
        if (typeof setWsSubView === 'function') setWsSubView('script');
        if (typeof wsSelectScene === 'function' && appState.scenes[1] && appState.scenes[1][0]) {
            wsSelectScene(1, appState.scenes[1][0].id, true);
        }
        if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
        showToast("✍️ Scénario initialisé dans l'Éditeur Écriture !", 4000);
    }

    function maybeAutoOpenOnboarding() {
        if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
    }

