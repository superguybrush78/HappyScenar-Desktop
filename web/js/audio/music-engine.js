// HappyScenar — audio/music-engine.js : gestion de la musique dans les scènes (Web Audio synth + MP3/URL + animatique) (ex-05 §1)
    // =========================================================================
    // V59 : GESTION DE LA MUSIQUE DANS LES SCÈNES (WEB AUDIO SYNTH + MP3/URL + ANIMATIQUE)
    // =========================================================================
    const SCENE_MUSIC_PRESETS = [
        { id: 'tension', label: 'Tension / Thriller', icon: '🕵️', moodEn: 'dark pulsing thriller tension, deep sub bass, suspenseful strings, ticking atmosphere', moodFr: 'tension thriller sombre et pulsante, basse profonde, cordes suspendues, atmosphère oppressante', notes: [110, 116.54, 130.81, 164.81], tempo: 2600, wave: 'sawtooth', filter: 420 },
        { id: 'melancholy', label: 'Mélancolie / Drame', icon: '🎹', moodEn: 'intimate melancholic solo piano and warm soft cello pads, slow emotional cinema score', moodFr: 'piano solo mélancolique et nappes de violoncelle douces, musique de film dramatique lente', notes: [220, 261.63, 329.63, 196], tempo: 3600, wave: 'triangle', filter: 900 },
        { id: 'epic', label: 'Épique / Aventure', icon: '⚔️', moodEn: 'sweeping orchestral adventure score, heroic brass swells, warm strings, inspiring cinema theme', moodFr: 'musique orchestrale épique d\'aventure, cuivres héroïques, cordes amples et inspirantes', notes: [146.83, 220, 293.66, 220], tempo: 2400, wave: 'sawtooth', filter: 750 },
        { id: 'scifi', label: 'Science-Fiction / Spatial', icon: '🚀', moodEn: 'atmospheric sci-fi analog synth pad, ethereal cosmic drone, blade runner style Vangelis reverb', moodFr: 'nappe synthé analogique science-fiction, drone cosmique aérien façon Vangelis', notes: [130.81, 196, 246.94, 293.66], tempo: 3800, wave: 'sine', filter: 1200 },
        { id: 'romance', label: 'Romance / Lumineux', icon: '💘', moodEn: 'warm tender romantic cinema score, gentle acoustic guitar and airy strings, hopeful major key', moodFr: 'musique romantique douce et lumineuse, guitare délicate et cordes aériennes', notes: [261.63, 329.63, 392, 493.88], tempo: 2800, wave: 'sine', filter: 1400 },
        { id: 'western', label: 'Western / Désert', icon: '🤠', moodEn: 'dusty spaghetti western soundtrack, twangy reverb guitar, lone harmonica, arid open fifths', moodFr: 'bande originale western poussiéreuse, guitare réverbérée, harmonica solitaire, quintes ouvertes', notes: [146.83, 220, 174.61, 130.81], tempo: 3200, wave: 'triangle', filter: 680 },
        { id: 'horror', label: 'Horreur / Mystère', icon: '🕯️', moodEn: 'eerie horror soundscape, dissonant tritone drone, bowed metal texture, unsettling dark ambience', moodFr: 'paysage sonore horrifique, drone dissonant inquiétant, textures sombres et mystérieuses', notes: [92.5, 130.81, 98, 138.59], tempo: 4200, wave: 'sawtooth', filter: 300 },
        { id: 'action', label: 'Action / Poursuite', icon: '🔥', moodEn: 'high-energy cinematic chase music, driving percussion pulse, urgent ostinato strings and synth bass', moodFr: 'musique d\'action et de poursuite rythmée, percussions pressantes, ostinato de cordes et basse synthé', notes: [130.81, 130.81, 155.56, 174.61], tempo: 1100, wave: 'sawtooth', filter: 950 }
    ];

    function createDefaultSceneMusic() {
        return { title: '', sourceType: 'none', preset: '', src: '', volume: 0.6, loop: true, fade: true, aiPrompt: '' };
    }

    function safeAudioSrc(url) {
        if (typeof url !== 'string') return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^(data:audio\/[a-z0-9.+-]+;|https?:\/\/|blob:)/i.test(trimmed)) return trimmed;
        return '';
    }

    function getSceneByIdAnyStep(sceneId) {
        const scenesMap = (appState && appState.scenes) || {};
        const inbox = scenesMap[0] || [];
        const hitInbox = inbox.find(s => String(s.id) === String(sceneId));
        if (hitInbox) return hitInbox;
        for (const step of HERO_STEPS) {
            const sc = (scenesMap[step.id] || []).find(s => String(s.id) === String(sceneId));
            if (sc) return sc;
        }
        return null;
    }

    function ensureSceneMusic(scene) {
        if (!scene.music || typeof scene.music !== 'object') scene.music = createDefaultSceneMusic();
        if (typeof scene.music.volume !== 'number') scene.music.volume = 0.6;
        if (typeof scene.music.loop !== 'boolean') scene.music.loop = true;
        if (typeof scene.music.fade !== 'boolean') scene.music.fade = true;
        return scene.music;
    }

    function getSceneMusicSummary(m) {
        if (!m || !m.sourceType || m.sourceType === 'none') return '';
        if (m.sourceType === 'synth') {
            const p = SCENE_MUSIC_PRESETS.find(x => x.id === m.preset);
            const pLbl = p ? `${p.icon} Synthé : ${p.label}` : '🎹 Synthé';
            return m.title ? `${m.title} (${pLbl})` : pLbl;
        }
        if (m.sourceType === 'file') return m.title || 'Fichier audio importé';
        if (m.sourceType === 'url') return m.title || m.src || 'Lien audio';
        return m.title || '';
    }

    function getMusicSignature(m) {
        if (!m || !m.sourceType || m.sourceType === 'none') return '';
        if (m.sourceType === 'synth') return 'synth:' + (m.preset || '');
        if (m.sourceType === 'file' || m.sourceType === 'url') return m.sourceType + ':' + (m.src || '').slice(0, 120) + ':' + (m.src || '').length;
        return '';
    }

    // --- MOTEUR AUDIO (HTML5 Audio + Web Audio API Synthé génératif hors-ligne) ---
    let hjMusicState = {
        sceneId: null,
        signature: '',
        mode: null,       // 'audio' | 'synth' | null
        audioEl: null,
        audioCtx: null,
        masterGain: null,
        baseVolume: 0.6,
        ducked: false,
        synthTimer: null,
        synthNodes: [],
        fadeTimer: null
    };

    function applyCurrentMusicGain() {
        const effVol = Math.max(0, Math.min(1, hjMusicState.baseVolume * (hjMusicState.ducked ? 0.32 : 1)));
        if (hjMusicState.mode === 'audio' && hjMusicState.audioEl) {
            hjMusicState.audioEl.volume = effVol;
        } else if (hjMusicState.mode === 'synth' && hjMusicState.masterGain && hjMusicState.audioCtx) {
            hjMusicState.masterGain.gain.setTargetAtTime(Math.max(0.008, effVol * 0.35), hjMusicState.audioCtx.currentTime, 0.14);
        }
    }

    function setSceneMusicDucking(ducked) {
        hjMusicState.ducked = !!ducked;
        if (hjMusicState.mode) applyCurrentMusicGain();
    }
    let animaticMusicEnabled = true;

    function stopSceneMusic(withFade = false) {
        if (hjMusicState.fadeTimer) { clearInterval(hjMusicState.fadeTimer); hjMusicState.fadeTimer = null; }
        if (hjMusicState.synthTimer) { clearInterval(hjMusicState.synthTimer); hjMusicState.synthTimer = null; }

        const oldAudio = hjMusicState.audioEl;
        const oldGain = hjMusicState.masterGain;
        const oldCtx = hjMusicState.audioCtx;
        const oldNodes = hjMusicState.synthNodes.slice();

        hjMusicState.sceneId = null;
        hjMusicState.signature = '';
        hjMusicState.mode = null;
        hjMusicState.audioEl = null;
        hjMusicState.masterGain = null;
        hjMusicState.synthNodes = [];

        if (oldAudio) {
            if (withFade && !oldAudio.paused && oldAudio.volume > 0.05) {
                const startVol = oldAudio.volume;
                let step = 0;
                const ft = setInterval(() => {
                    step++;
                    oldAudio.volume = Math.max(0, startVol * (1 - step / 8));
                    if (step >= 8) { clearInterval(ft); try { oldAudio.pause(); oldAudio.src = ''; } catch (e) {} }
                }, 45);
            } else {
                try { oldAudio.pause(); oldAudio.src = ''; } catch (e) {}
            }
        }
        if (oldGain && oldCtx) {
            try {
                const now = oldCtx.currentTime;
                oldGain.gain.cancelScheduledValues(now);
                oldGain.gain.setValueAtTime(oldGain.gain.value, now);
                oldGain.gain.linearRampToValueAtTime(0.0001, now + (withFade ? 0.35 : 0.06));
            } catch (e) {}
            setTimeout(() => {
                oldNodes.forEach(n => { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} });
            }, withFade ? 400 : 100);
        }
        refreshSceneMusicPlayButtons();
    }

    function refreshSceneMusicPlayButtons() {
        document.querySelectorAll('[data-scene-music-box]').forEach(box => {
            const on = hjMusicState.mode && String(hjMusicState.sceneId) === box.dataset.sceneMusicBox;
            box.classList.toggle('playing', !!on);
        });
        document.querySelectorAll('[data-scene-music-btn]').forEach(btn => {
            const on = hjMusicState.mode && String(hjMusicState.sceneId) === btn.dataset.sceneMusicBtn;
            btn.textContent = on ? '⏹️ Stop' : '▶️ Écouter';
        });
    }

    function startSynthMood(presetId, volume, fade) {
        const preset = SCENE_MUSIC_PRESETS.find(p => p.id === presetId) || SCENE_MUSIC_PRESETS[0];
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) { showToast("⚠️ Web Audio API non disponible sur ce navigateur."); return false; }
        const ctx = hjMusicState.audioCtx || new AudioCtx();
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
        hjMusicState.audioCtx = ctx;

        const master = ctx.createGain();
        const targetGain = Math.max(0.02, Math.min(0.42, (volume || 0.6) * 0.35));
        const now = ctx.currentTime;
        master.gain.setValueAtTime(fade ? 0.001 : targetGain, now);
        if (fade) master.gain.linearRampToValueAtTime(targetGain, now + 0.9);
        master.connect(ctx.destination);
        hjMusicState.masterGain = master;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(preset.filter, now);
        filter.Q.setValueAtTime(1.8, now);
        filter.connect(master);

        // Drone de fond (fondamentale + quinte douce)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const g1 = ctx.createGain();
        const g2 = ctx.createGain();
        osc1.type = preset.wave;
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(preset.notes[0], now);
        osc2.frequency.setValueAtTime(preset.notes[0] * 1.498, now);
        g1.gain.setValueAtTime(0.55, now);
        g2.gain.setValueAtTime(0.32, now);
        osc1.connect(g1); g1.connect(filter);
        osc2.connect(g2); g2.connect(filter);
        osc1.start(now);
        osc2.start(now);
        hjMusicState.synthNodes.push(osc1, osc2, g1, g2, filter, master);

        // Séquenceur d'accords / notes atmosphériques
        let stepIdx = 0;
        const triggerNote = () => {
            if (hjMusicState.mode !== 'synth' || !hjMusicState.masterGain) return;
            try {
                const t = ctx.currentTime;
                const freq = preset.notes[stepIdx % preset.notes.length];
                stepIdx++;
                osc1.frequency.exponentialRampToValueAtTime(Math.max(40, freq), t + 0.35);
                osc2.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 1.5), t + 0.35);

                // Note harmonique légère par-dessus
                const bell = ctx.createOscillator();
                const bg = ctx.createGain();
                bell.type = 'triangle';
                bell.frequency.setValueAtTime(freq * 2, t);
                bg.gain.setValueAtTime(0.001, t);
                bg.gain.linearRampToValueAtTime(0.24, t + 0.12);
                bg.gain.exponentialRampToValueAtTime(0.001, t + Math.min(2.4, preset.tempo / 1000));
                bell.connect(bg);
                bg.connect(filter);
                bell.start(t);
                bell.stop(t + Math.min(2.5, preset.tempo / 1000) + 0.05);
            } catch (e) {}
        };
        triggerNote();
        hjMusicState.synthTimer = setInterval(triggerNote, preset.tempo);
        return true;
    }

    function playSceneMusicConfig(music, sceneId = null) {
        if (!music || !music.sourceType || music.sourceType === 'none') {
            stopSceneMusic(true);
            return;
        }
        const sig = getMusicSignature(music);
        const vol = typeof music.volume === 'number' ? Math.max(0, Math.min(1, music.volume)) : 0.6;
        const fade = music.fade !== false;

        const keepDucked = hjMusicState.ducked;
        stopSceneMusic(false);
        hjMusicState.sceneId = sceneId;
        hjMusicState.signature = sig;
        hjMusicState.baseVolume = vol;
        hjMusicState.ducked = keepDucked;
        const targetVol = Math.max(0, Math.min(1, vol * (keepDucked ? 0.32 : 1)));

        if (music.sourceType === 'synth') {
            hjMusicState.mode = 'synth';
            if (!startSynthMood(music.preset || 'melancholy', targetVol, fade)) {
                stopSceneMusic(false);
                return;
            }
            refreshSceneMusicPlayButtons();
            return;
        }

        const cleanUrl = safeAudioSrc(music.src || '');
        if (!cleanUrl) {
            showToast("⚠️ Aucun fichier ou lien audio lisible défini pour cette scène.");
            stopSceneMusic(false);
            return;
        }

        const audio = new Audio(cleanUrl);
        audio.loop = music.loop !== false;
        audio.volume = fade ? 0.02 : targetVol;
        hjMusicState.audioEl = audio;
        hjMusicState.mode = 'audio';
        audio.onended = () => {
            if (!audio.loop && hjMusicState.audioEl === audio) stopSceneMusic(false);
        };
        audio.onerror = () => {
            if (hjMusicState.audioEl === audio) {
                stopSceneMusic(false);
                showToast("⚠️ Impossible de lire cette source audio (vérifiez qu'il s'agit d'un lien direct .mp3/.ogg/.wav).", 4500);
            }
        };
        const p = audio.play();
        if (p && p.catch) {
            p.catch(() => {
                showToast("🔇 Lecture bloquée par le navigateur : cliquez de nouveau sur ▶️ Écouter.", 4000);
                stopSceneMusic(false);
            });
        }
        if (fade) {
            let step = 0;
            hjMusicState.fadeTimer = setInterval(() => {
                if (hjMusicState.audioEl !== audio) { clearInterval(hjMusicState.fadeTimer); return; }
                step++;
                const curTarget = hjMusicState.baseVolume * (hjMusicState.ducked ? 0.32 : 1); audio.volume = Math.min(curTarget, curTarget * (step / 10));
                if (step >= 10) { clearInterval(hjMusicState.fadeTimer); hjMusicState.fadeTimer = null; }
            }, 60);
        }
        refreshSceneMusicPlayButtons();
    }

    function togglePlaySceneMusic(sceneId) {
        if (hjMusicState.mode && hjMusicState.sceneId === sceneId) {
            stopSceneMusic(true);
            return;
        }
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc || !sc.music || sc.music.sourceType === 'none') {
            showToast("Choisissez d'abord une ambiance synthé, un fichier MP3/WAV ou une URL audio.");
            return;
        }
        playSceneMusicConfig(sc.music, sceneId);
    }

    function updateSceneMusicLiveVolume(sceneId, vol) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const m = ensureSceneMusic(sc);
        m.volume = Math.max(0, Math.min(1, parseFloat(vol)));
        saveData();
        if (hjMusicState.sceneId === sceneId) {
            hjMusicState.baseVolume = m.volume;
            applyCurrentMusicGain();
        }
    }

    function setSceneMusicPreset(sceneId, val) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const m = ensureSceneMusic(sc);
        if (!val || val === 'none') {
            m.sourceType = 'none';
            m.preset = '';
            m.src = '';
            if (hjMusicState.sceneId === sceneId) stopSceneMusic(true);
        } else if (val.startsWith('synth:')) {
            const pId = val.slice(6);
            const pObj = SCENE_MUSIC_PRESETS.find(p => p.id === pId);
            m.sourceType = 'synth';
            m.preset = pId;
            if (!m.title && pObj) m.title = `Thème ${pObj.label}`;
            if (hjMusicState.sceneId === sceneId) playSceneMusicConfig(m, sceneId);
        }
        saveData();
        renderScenes();
    }

    function updateSceneMusicField(sceneId, field, value) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const m = ensureSceneMusic(sc);
        m[field] = value;
        if (field === 'loop' && hjMusicState.sceneId === sceneId && hjMusicState.audioEl) {
            hjMusicState.audioEl.loop = !!value;
        }
        saveData();
    }

    function uploadSceneMusicFile(sceneId, event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        if (file.size > 10 * 1024 * 1024) {
            showToast("⚠️ Fichier > 10 Mo : privilégiez un MP3/OGG compressé pour garder un projet léger.", 5000);
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            const sc = getSceneByIdAnyStep(sceneId);
            if (!sc) return;
            const m = ensureSceneMusic(sc);
            m.sourceType = 'file';
            m.preset = '';
            m.src = ev.target.result;
            m.title = file.name.replace(/\.[^.]+$/, '');
            saveData();
            renderScenes();
            showToast(`🎵 Piste « ${m.title} » ajoutée à la scène !`);
        };
        reader.readAsDataURL(file);
    }

    function setSceneMusicUrl(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const m = ensureSceneMusic(sc);
        const url = prompt("Collez l'URL directe du fichier audio (https://...mp3, .ogg, .wav) :", m.sourceType === 'url' ? (m.src || '') : '');
        if (url === null) return;
        const trimmed = url.trim();
        if (!trimmed) {
            if (m.sourceType === 'url') { m.sourceType = 'none'; m.src = ''; }
            saveData(); renderScenes();
            return;
        }
        const clean = safeAudioSrc(trimmed);
        if (!clean) { showToast("⚠️ URL non autorisée (utilisez https:// ou http://)."); return; }
        m.sourceType = 'url';
        m.preset = '';
        m.src = clean;
        if (!m.title) {
            const lastSeg = clean.split('/').pop().split('?')[0];
            m.title = decodeURIComponent(lastSeg || 'Musique externe').replace(/\.[^.]+$/, '');
        }
        saveData();
        renderScenes();
        showToast("🔗 Lien musical associé à la scène !");
    }

    function clearSceneMusic(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        if (hjMusicState.sceneId === sceneId) stopSceneMusic(true);
        sc.music = createDefaultSceneMusic();
        saveData();
        renderScenes();
        showToast("🔇 Musique retirée de la scène.");
    }

    function generateSceneMusicPrompt(sceneId) {
        const sc = getSceneByIdAnyStep(sceneId);
        if (!sc) return;
        const m = ensureSceneMusic(sc);
        const step = HERO_STEPS.find(s => (appState.scenes[s.id] || []).some(x => x.id === sceneId)) || HERO_STEPS[0];
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES['sf'];
        const preset = SCENE_MUSIC_PRESETS.find(p => p.id === m.preset);
        const lang = getPromptLang();

        const contextBits = [sc.heading, sc.conflict, sc.soundAmbience].filter(Boolean).join(' — ');
        if (lang === 'fr') {
            const mood = preset ? preset.moodFr : `musique de film ${genreProfile.label.toLowerCase()}, orchestration cinématographique expressive`;
            m.aiPrompt = `[Suno / Udio — ${genreProfile.label}] Instrumental cinéma, ${mood}. Étape : ${step.title} (tension ${step.tension}%).${contextBits ? ` Scène : ${contextBits}.` : ''} Sans paroles, mixage bande originale 48kHz, progression émotionnelle fluide.`;
        } else {
            const mood = preset ? preset.moodEn : `${genreProfile.label} cinematic film score, expressive orchestral and synth textures`;
            m.aiPrompt = `[Suno / Udio — ${genreProfile.label}] Instrumental film score, ${mood}. Story beat: ${step.title} (dramatic tension ${step.tension}%).${contextBits ? ` Scene context: ${contextBits}.` : ''} No vocals, cinematic soundtrack production, seamless emotional arc.`;
        }
        if (m.sourceType === 'none') {
            m.sourceType = 'synth';
            m.preset = ({ sf: 'scifi', western: 'western', romcom: 'romance', thriller: 'tension', fantasy: 'epic', drama: 'melancholy', horror: 'horror', animation: 'epic' })[appState.genre] || 'melancholy';
            if (!m.title) m.title = `Thème ${step.short}`;
        }
        saveData();
        renderScenes();
        showToast(`🎼 Prompt Musique IA (${lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'}) généré !`);
    }

    let currentMusicLibTargetSceneId = null;
    function openMusicLibraryModal(sceneId) {
        currentMusicLibTargetSceneId = sceneId;
        const listEl = document.getElementById('musicLibraryList');
        const seen = new Map();
        HERO_STEPS.forEach(st => {
            (appState.scenes[st.id] || []).forEach(sc => {
                if (sc.music && sc.music.sourceType && sc.music.sourceType !== 'none') {
                    const sig = getMusicSignature(sc.music);
                    if (sig && !seen.has(sig)) seen.set(sig, { music: sc.music, fromScene: sc.heading || st.short });
                }
            });
        });

        let itemsHtml = '';
        if (seen.size > 0) {
            itemsHtml += `<div style="font-size:0.76rem; color:var(--accent); font-weight:700; margin-top:2px;">🎵 Thèmes déjà utilisés dans ce scénario :</div>`;
            let idx = 0;
            window.__hjMusicLibPool = [];
            seen.forEach(entry => {
                window.__hjMusicLibPool.push(entry.music);
                itemsHtml += `<div class="music-lib-item">
                    <div>
                        <strong style="font-size:0.86rem; color:var(--text-main);">${escapeHtml(getSceneMusicSummary(entry.music))}</strong>
                        <div style="font-size:0.74rem; color:var(--text-muted);">Utilisé dans : ${escapeHtml(entry.fromScene)}</div>
                    </div>
                    <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="applyMusicFromLibrary(${idx})">✓ Choisir</button>
                </div>`;
                idx++;
            });
        } else {
            window.__hjMusicLibPool = [];
            itemsHtml += `<p style="font-size:0.82rem; color:var(--text-muted);">Aucun morceau personnalisé encore importé dans le projet. Choisissez une ambiance synthétique ci-dessous ou importez un fichier MP3/WAV sur la scène :</p>`;
        }

        itemsHtml += `<div style="font-size:0.76rem; color:#d8b4fe; font-weight:700; margin-top:10px;">🎹 Ambiances synthétiques intégrées (hors-ligne) :</div>`;
        itemsHtml += SCENE_MUSIC_PRESETS.map(p => `
            <div class="music-lib-item">
                <div>
                    <strong style="font-size:0.84rem; color:var(--text-main);">${p.icon} ${escapeHtml(p.label)}</strong>
                    <div style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(p.moodFr)}</div>
                </div>
                <button type="button" class="btn-mini" onclick="applySynthPresetFromLibrary('${p.id}')">✓ Appliquer</button>
            </div>
        `).join('');

        listEl.innerHTML = itemsHtml;
        document.getElementById('musicLibraryModal').classList.remove('hidden');
    }

    function closeMusicLibraryModal() {
        document.getElementById('musicLibraryModal').classList.add('hidden');
        currentMusicLibTargetSceneId = null;
    }

    function applyMusicFromLibrary(poolIdx) {
        const srcMusic = window.__hjMusicLibPool && window.__hjMusicLibPool[poolIdx];
        const sc = getSceneByIdAnyStep(currentMusicLibTargetSceneId);
        if (!sc || !srcMusic) return;
        sc.music = { ...createDefaultSceneMusic(), ...srcMusic };
        saveData();
        renderScenes();
        closeMusicLibraryModal();
        showToast(`🎵 Thème « ${getSceneMusicSummary(sc.music)} » appliqué !`);
    }

    function applySynthPresetFromLibrary(presetId) {
        if (!currentMusicLibTargetSceneId) return;
        setSceneMusicPreset(currentMusicLibTargetSceneId, 'synth:' + presetId);
        closeMusicLibraryModal();
        showToast("🎹 Ambiance musicale appliquée !");
    }

    function renderSceneMusicHTML(scene) {
        const m = scene.music || createDefaultSceneMusic();
        const hasMusic = m.sourceType && m.sourceType !== 'none';
        const isPlaying = hjMusicState.mode && hjMusicState.sceneId === scene.id;
        const selectVal = m.sourceType === 'synth' ? ('synth:' + m.preset) : (m.sourceType === 'file' || m.sourceType === 'url' ? '__external__' : 'none');
        const volPct = Math.round((typeof m.volume === 'number' ? m.volume : 0.6) * 100);

        const externalOpt = (m.sourceType === 'file' || m.sourceType === 'url')
            ? `<option value="__external__" selected>${m.sourceType === 'file' ? '📁 Fichier audio' : '🔗 Lien audio'}</option>`
            : '';

        const controlsHtml = hasMusic ? `
            <div class="scene-music-controls">
                <span class="scene-music-vol" title="Volume de la musique pour cette scène">
                    🔊 <input type="range" min="0" max="1" step="0.05" value="${(typeof m.volume === 'number' ? m.volume : 0.6).toFixed(2)}" oninput="updateSceneMusicLiveVolume(${scene.id}, this.value); this.nextElementSibling.textContent=Math.round(this.value*100)+'%';">
                    <span>${volPct}%</span>
                </span>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" ${m.loop !== false ? 'checked' : ''} onchange="updateSceneMusicField(${scene.id}, 'loop', this.checked)">
                    🔁 Boucle
                </label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" ${m.fade !== false ? 'checked' : ''} onchange="updateSceneMusicField(${scene.id}, 'fade', this.checked)">
                    🌊 Fondu doux
                </label>
                ${m.sourceType === 'file' ? `<span style="color:#c4b5fd;">💾 Stocké en local</span>` : ''}
                ${m.sourceType === 'url' ? `<span style="color:#67e8f9; max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHtml(m.src)}">🔗 ${escapeHtml(m.src)}</span>` : ''}
            </div>` : '';

        const promptHtml = (m.aiPrompt || '').trim() ? `
            <div class="scene-music-prompt-row">
                <textarea placeholder="🎼 Prompt Musique IA (Suno / Udio / MusicGen)..." onchange="updateSceneMusicField(${scene.id}, 'aiPrompt', this.value)">${escapeHtml(m.aiPrompt)}</textarea>
                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard(this.previousElementSibling.value, 'Prompt Musique IA', this)" title="Copier le prompt Musique IA"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
            </div>` : '';

        return `
        <div class="scene-music-box ${isPlaying ? 'playing' : ''}" data-scene-music-box="${scene.id}">
            <div class="scene-music-row">
                <span style="font-size:0.8rem; font-weight:700; color:#d8b4fe; white-space:nowrap;">🎵 Musique</span>
                <select onchange="if(this.value!=='__external__') setSceneMusicPreset(${scene.id}, this.value)" title="Choisir une ambiance musicale synthétique hors-ligne ou aucune">
                    <option value="none" ${selectVal === 'none' ? 'selected' : ''}>🔇 Aucune</option>
                    ${externalOpt}
                    ${SCENE_MUSIC_PRESETS.map(p => `<option value="synth:${p.id}" ${selectVal === 'synth:' + p.id ? 'selected' : ''}>${p.icon} Synthé : ${p.label}</option>`).join('')}
                </select>
                <input type="text" placeholder="Titre du thème / morceau (ex: Thème du héros — Piano)" value="${escapeHtml(m.title || '')}" onchange="updateSceneMusicField(${scene.id}, 'title', this.value)">
                ${hasMusic ? `<button type="button" class="btn-mini" data-scene-music-btn="${scene.id}" style="border-color:#a855f7; color:#e9d5ff; font-weight:700;" onclick="togglePlaySceneMusic(${scene.id})">${isPlaying ? '⏹️ Stop' : '▶️ Écouter'}</button>` : ''}
                <input type="file" id="sceneMusicFile_${scene.id}" accept="audio/*" style="display:none" onchange="uploadSceneMusicFile(${scene.id}, event)">
                <button type="button" class="btn-mini" onclick="document.getElementById('sceneMusicFile_${scene.id}').click()" title="Importer un fichier audio (MP3, WAV, OGG, M4A)">📁 MP3</button>
                <button type="button" class="btn-mini" onclick="setSceneMusicUrl(${scene.id})" title="Lier une URL audio directe">🔗 URL</button>
                <button type="button" class="btn-mini" onclick="openMusicLibraryModal(${scene.id})" title="Choisir un thème depuis la bibliothèque du projet">📚 Biblio</button>
                <button type="button" class="btn-ai" onclick="generateSceneMusicPrompt(${scene.id})" title="Générer un prompt musical prêt pour Suno / Udio / MusicGen">🎼 Prompt Suno</button>
                ${hasMusic ? `<button type="button" class="btn-mini" style="color:var(--danger);" onclick="clearSceneMusic(${scene.id})" title="Retirer la musique de cette scène">✕</button>` : ''}
            </div>
            ${controlsHtml}
            ${promptHtml}
        </div>`;
    }

    function toggleAnimaticMusic() {
        animaticMusicEnabled = !animaticMusicEnabled;
        const btn = document.getElementById('animaticMusicToggleBtn');
        if (btn) btn.textContent = animaticMusicEnabled ? '🎵 Musique : ON' : '🔇 Musique : OFF';
        if (!animaticMusicEnabled) {
            stopSceneMusic(true);
        } else {
            const slide = animaticSlides[animaticIndex];
            if (slide) syncAnimaticSlideMusic(slide);
        }
    }

    function syncAnimaticSlideMusic(slide) {
        if (!animaticMusicEnabled) return;
        const m = slide && slide.music;
        if (!m || !m.sourceType || m.sourceType === 'none') {
            if (hjMusicState.mode) stopSceneMusic(true);
            return;
        }
        const sig = getMusicSignature(m);
        // Si le plan suivant utilise exactement le même thème/morceau, on le laisse jouer sans coupure !
        if (hjMusicState.mode && hjMusicState.signature === sig) {
            hjMusicState.sceneId = slide.sceneId;
            return;
        }
        playSceneMusicConfig(m, slide.sceneId);
    }

    window.addEventListener('pagehide', () => { try { stopSceneMusic(false); } catch (e) {} });


    window.__hjInitialAppRender = function () {
        updateApiStatusUI();
        renderPremiseWizard();
        selectStep(appState.currentStepId);
        renderCharactersSidebar();
        applySceneModeUI();
        renderCreativeProgressBar();
        switchView('write');
        maybeAutoOpenOnboarding();
        makeDropZone(document.getElementById('moodboardMainArea'), (src) => {
            if (!appState.moodboard) appState.moodboard = [];
            appState.moodboard.push({ id: createUID(), image: src, caption: "Référence Film", prompt: "", palette: [] });
            saveData();
            renderMoodboard();
            showToast("🎨 Image ajoutée au Moodboard !");
        });
    };

