// HappyScenar — 05-audio-3d-dialogues.js : Moteur Musique WebAudio, Studio 3D Three.js/Canvas, Studio Dialogue & Moteur Vocal HD V143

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

    // =========================================================================
    // V30 : COMPORTEMENTS SMARTPHONE
    // =========================================================================
    (function setupMobileEnhancements() {
        const mq = window.matchMedia('(max-width: 950px)');

        // 1. En-tête masqué quand on descend, réaffiché quand on remonte
        const header = document.querySelector('header');
        if (header) {
            let lastY = window.scrollY, ticking = false;
            window.addEventListener('scroll', () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    ticking = false;
                    const y = window.scrollY, d = y - lastY;
                    if (!mq.matches || y < 80) { header.classList.remove('header-hidden'); lastY = y; return; }
                    if (Math.abs(d) < 8) return;
                    const ae = document.activeElement;
                    const typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
                    const drawer = document.getElementById('headerActionsDrawer');
                    const drawerOpen = drawer && drawer.classList.contains('mobile-open');
                    if (d > 0 && !typing && !drawerOpen) header.classList.add('header-hidden');
                    else if (d < 0) header.classList.remove('header-hidden');
                    lastY = y;
                });
            }, { passive: true });
        }

        // 2. Bouton flottant « Scènes ↓ » / « ↑ Haut »
        const anchor = document.getElementById('scenesContainer');
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'mobile-jump-fab hidden';
        fab.setAttribute('aria-label', 'Aller aux scènes ou remonter');
        document.body.appendChild(fab);

        const sectionHead = () => (anchor && anchor.previousElementSibling) || anchor;
        const reached = () => anchor && anchor.getBoundingClientRect().top < window.innerHeight * 0.6;
        function updateFab() {
            const structure = document.getElementById('viewStructure');
            const onStructure = structure && !structure.classList.contains('hidden');
            const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
            fab.classList.toggle('hidden', !(mq.matches && onStructure && anchor) || typing);
            fab.textContent = reached() ? '⬆ Haut' : '🎬 Scènes ↓';
        }
        fab.addEventListener('click', () => {
            if (reached()) window.scrollTo({ top: 0, behavior: 'smooth' });
            else sectionHead().scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        window.addEventListener('scroll', updateFab, { passive: true });
        window.addEventListener('resize', updateFab);
        document.addEventListener('focusin', updateFab);
        document.addEventListener('focusout', () => setTimeout(updateFab, 50));
        if (typeof window.switchView === 'function') {
            const original = window.switchView;
            window.switchView = function () {
                const r = original.apply(this, arguments);
                updateFab();
                return r;
            };
        }
        updateFab();

        // 3. Sur mobile : roue repliée par défaut, aide préliminaire repliée si le projet est déjà entamé
        if (mq.matches) {
            // v90 : le tiroir Coach est fermé par défaut (toggleHeroWheel l'ouvrait au démarrage sur mobile)
            const started = (appState.logline || '').trim() !== '' ||
                Object.values(appState.scenes || {}).some(a => a && a.length);
            if (started && typeof isPremiseWizardOpen !== 'undefined' && isPremiseWizardOpen) togglePremiseWizard();
        }
    })();

    // =========================================================================
    // V47 : STUDIO DE CADRAGE 3D CINÉMA (THREE.JS WEBGL + MOTEUR 3D HORS-LIGNE)
    // =========================================================================
    let threeLoadPromise = null;
    function loadThreeJS(timeoutMs = 3500) {
        if (window.THREE) return Promise.resolve(true);
        if (threeLoadPromise) return threeLoadPromise;
        const urls = [
            'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
            'https://unpkg.com/three@0.147.0/build/three.min.js'
        ];
        threeLoadPromise = new Promise(resolve => {
            let done = false;
            const finish = (val) => {
                if (done) return;
                done = true;
                if (!val) threeLoadPromise = null;
                resolve(val);
            };
            const timer = setTimeout(() => finish(Boolean(window.THREE)), timeoutMs);
            function tryNext(idx) {
                if (done) return;
                if (idx >= urls.length) { clearTimeout(timer); finish(false); return; }
                const s = document.createElement('script');
                s.src = urls[idx];
                s.async = true;
                s.onload = () => {
                    if (window.THREE) { clearTimeout(timer); finish(true); }
                    else tryNext(idx + 1);
                };
                s.onerror = () => tryNext(idx + 1);
                document.head.appendChild(s);
            }
            tryNext(0);
        });
        return threeLoadPromise;
    }

    const s3d = {
        mode: 'none', // 'webgl' ou 'canvas3d'
        sceneId: null,
        renderer: null,
        scene: null,
        camera: null,
        envGroup: null,
        propGroup: null,
        lightGroup: null,
        canvas2d: null,
        ctx2d: null,
        actors: [],
        selectedActorIdx: 0,
        rafId: null,
        target: { x: 0, y: 1.25, z: 0 },
        spherical: { radius: 6.2, theta: 0.28, phi: 1.38 },
        dutchRoll: 0,
        presetLabel: 'Plan Moyen',
        isDragging: false,
        dragMode: 'orbit',
        lastPtr: { x: 0, y: 0 },
        activePointers: new Map(),
        lastPinchDist: 0,
        eventsBound: false
    };

    const S3D_PRESET_EN = {
        'Plan Large': 'Wide establishing shot',
        'Plan Moyen': 'Medium shot',
        'Gros Plan': 'Dramatic close-up shot',
        'Contre-plongée': 'Low-angle heroic shot',
        'Plongée': 'High-angle overhead shot',
        "Par-dessus l'épaule": 'Over-the-shoulder shot',
        'Plan Cassé': 'Dutch-angle tense shot'
    };

    const S3D_LIGHT_DESC = {
        noir: { fr: 'clair-obscur néo-noir dramatique, ombres profondes', en: 'dramatic neo-noir chiaroscuro lighting, deep shadows' },
        golden: { fr: 'lumière chaude de fin de journée (heure dorée)', en: 'warm golden hour sunlight, long cinematic shadows' },
        cyber: { fr: 'éclairage néon cyan et ambre atmosphérique', en: 'moody cyan and amber neon lighting, atmospheric haze' },
        moon: { fr: 'nuit lunaire bleutée froide et brumeuse', en: 'cold blue moonlight, misty night atmosphere' },
        day: { fr: 'lumière naturelle de jour équilibrée', en: 'natural balanced daylight, realistic soft shadows' },
        bw1942: { fr: 'noir et blanc contrasté cinéma classique 35mm', en: 'high-contrast classic 1942 black and white 35mm cinematography' }
    };

    function getDefaultEnvForGenre(g) {
        if (g === 'sf') return 'mars';
        if (g === 'western') return 'desert';
        if (g === 'fantasy' || g === 'horror') return 'forest';
        if (g === 'thriller') return 'street';
        if (g === 'drama' || g === 'romcom') return 'interior';
        return 'street';
    }

    function getDefaultLightForGenre(g) {
        if (g === 'sf') return 'cyber';
        if (g === 'western') return 'golden';
        if (g === 'thriller' || g === 'horror') return 'noir';
        if (g === 'romcom' || g === 'animation') return 'day';
        return 'noir';
    }

    function bindShot3DViewportEvents() {
        if (s3d.eventsBound) return;
        const el = document.getElementById('shot3dViewport');
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
            try { el.setPointerCapture(e.pointerId); } catch (_) {}
            s3d.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (s3d.activePointers.size === 1) {
                s3d.isDragging = true;
                s3d.dragMode = (e.button === 2 || e.shiftKey) ? 'pan' : 'orbit';
                s3d.lastPtr = { x: e.clientX, y: e.clientY };
            } else if (s3d.activePointers.size === 2) {
                const pts = [...s3d.activePointers.values()];
                s3d.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            }
        });
        el.addEventListener('pointermove', (e) => {
            if (!s3d.activePointers.has(e.pointerId)) return;
            s3d.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (s3d.activePointers.size === 2) {
                const pts = [...s3d.activePointers.values()];
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                if (s3d.lastPinchDist > 0) {
                    const delta = (s3d.lastPinchDist - dist) * 0.025;
                    s3d.spherical.radius = Math.max(1.8, Math.min(22, s3d.spherical.radius + delta));
                    updateShot3DCameraTransform();
                }
                s3d.lastPinchDist = dist;
                return;
            }
            if (!s3d.isDragging) return;
            const dx = e.clientX - s3d.lastPtr.x;
            const dy = e.clientY - s3d.lastPtr.y;
            s3d.lastPtr = { x: e.clientX, y: e.clientY };
            if (s3d.dragMode === 'pan') {
                s3d.target.x -= dx * 0.008;
                s3d.target.y = Math.max(0.2, Math.min(4.5, s3d.target.y + dy * 0.008));
            } else {
                s3d.spherical.theta -= dx * 0.008;
                s3d.spherical.phi = Math.max(0.2, Math.min(Math.PI / 2 - 0.04, s3d.spherical.phi - dy * 0.008));
            }
            updateShot3DCameraTransform();
        });
        const endPtr = (e) => {
            s3d.activePointers.delete(e.pointerId);
            if (s3d.activePointers.size === 0) s3d.isDragging = false;
            if (s3d.activePointers.size < 2) s3d.lastPinchDist = 0;
        };
        el.addEventListener('pointerup', endPtr);
        el.addEventListener('pointercancel', endPtr);
        el.addEventListener('contextmenu', e => e.preventDefault());
        el.addEventListener('wheel', (e) => {
            e.preventDefault();
            s3d.spherical.radius = Math.max(1.8, Math.min(22, s3d.spherical.radius + e.deltaY * 0.006));
            updateShot3DCameraTransform();
        }, { passive: false });
        window.addEventListener('resize', () => {
            if (!document.getElementById('shot3dModal').classList.contains('hidden')) resizeShot3DRenderer();
        });
        s3d.eventsBound = true;
    }

    function initCanvas3DFallback() {
        const container = document.getElementById('shot3dViewport');
        if (s3d.renderer && s3d.renderer.domElement && s3d.renderer.domElement.parentNode) {
            s3d.renderer.domElement.parentNode.removeChild(s3d.renderer.domElement);
        }
        if (!s3d.canvas2d) {
            s3d.canvas2d = document.createElement('canvas');
            s3d.ctx2d = s3d.canvas2d.getContext('2d');
            container.insertBefore(s3d.canvas2d, container.firstChild);
        }
        s3d.mode = 'canvas3d';
        bindShot3DViewportEvents();
    }

    function initShot3DEngine() {
        const container = document.getElementById('shot3dViewport');
        if (s3d.canvas2d && s3d.canvas2d.parentNode) {
            s3d.canvas2d.parentNode.removeChild(s3d.canvas2d);
            s3d.canvas2d = null; s3d.ctx2d = null;
        }
        s3d.scene = new THREE.Scene();
        s3d.camera = new THREE.PerspectiveCamera(39.6, 16 / 9, 0.1, 120);
        s3d.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        s3d.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        s3d.renderer.shadowMap.enabled = true;
        s3d.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.ACESFilmicToneMapping) {
            s3d.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            s3d.renderer.toneMappingExposure = 1.1;
        }
        container.insertBefore(s3d.renderer.domElement, container.firstChild);

        s3d.envGroup = new THREE.Group();
        s3d.propGroup = new THREE.Group();
        s3d.lightGroup = new THREE.Group();
        s3d.scene.add(s3d.envGroup, s3d.propGroup, s3d.lightGroup);
        s3d.mode = 'webgl';
        bindShot3DViewportEvents();
    }

    async function openShot3DStudio(sceneId = null) {
        try {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            let targetScene = sceneId ? stepScenes.find(s => s.id === sceneId) : (stepScenes[stepScenes.length - 1] || null);
            if (!targetScene) {
                addScene();
                const updated = appState.scenes[appState.currentStepId] || [];
                targetScene = updated[updated.length - 1];
            }
            s3d.sceneId = targetScene ? targetScene.id : null;
            s3d.targetLocationId = null;

            const linkedLoc = (targetScene && targetScene.locationId)
                ? (appState.locations || []).find(l => l.id === targetScene.locationId)
                : null;
            document.getElementById('shot3dSceneLabel').textContent = targetScene
                ? `Scène active : ${targetScene.heading || 'Sans titre'}${linkedLoc ? ' • 📍 ' + linkedLoc.name : ''}`
                : 'Composer un plan 3D cinéma';
            document.getElementById('shot3dModal').classList.remove('hidden');
            document.getElementById('shot3dLoading').classList.remove('hidden');

            const envSel = document.getElementById('s3dEnv');
            const lightSel = document.getElementById('s3dLight');
            const propSel = document.getElementById('s3dProp');
            const focalSel = document.getElementById('s3dFocal');
            if (envSel) envSel.value = (linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.env) || getDefaultEnvForGenre(appState.genre);
            if (lightSel) lightSel.value = (linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.light) || getDefaultLightForGenre(appState.genre);
            if (propSel && linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.prop) propSel.value = linkedLoc.s3dPreset.prop;
            if (focalSel && linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.focal) focalSel.value = String(linkedLoc.s3dPreset.focal);

            if (s3d.mode === 'none') {
                const loaded = await loadThreeJS(3500);
                if (loaded && window.THREE) {
                    try {
                        initShot3DEngine();
                    } catch (err) {
                        console.warn('WebGL indisponible, bascule vers Canvas3D hors-ligne :', err);
                        initCanvas3DFallback();
                        showToast("🎥 WebGL indisponible : moteur 3D hors-ligne activé !");
                    }
                } else {
                    initCanvas3DFallback();
                    showToast("🎥 Mode 3D hors-ligne activé (Three.js non joignable).");
                }
            }

            document.getElementById('shot3dLoading').classList.add('hidden');

            populateShot3DActorsFromScene(targetScene);
            rebuildShot3DEnvironment();
            rebuildShot3DProps();
            applyShot3DLighting();
            setShot3DCameraPreset('medium');
            resizeShot3DRenderer();
            requestAnimationFrame(() => resizeShot3DRenderer());
            startShot3DLoop();
        } catch (err) {
            console.error('Erreur Studio 3D :', err);
            document.getElementById('shot3dLoading').classList.add('hidden');
            initCanvas3DFallback();
            resizeShot3DRenderer();
            startShot3DLoop();
            showToast("⚠️ Bascule automatique sur le moteur 3D de secours.");
        }
    }

    function closeShot3DStudio() {
        document.getElementById('shot3dModal').classList.add('hidden');
        if (s3d.rafId) { cancelAnimationFrame(s3d.rafId); s3d.rafId = null; }
    }

    function resizeShot3DRenderer() {
        const wrap = document.getElementById('shot3dViewport');
        if (!wrap) return;
        const w = Math.max(320, wrap.clientWidth || 640);
        const h = Math.max(180, Math.round(w * 9 / 16));
        if (s3d.mode === 'webgl' && s3d.renderer) {
            s3d.renderer.setSize(w, h, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
        } else if (s3d.mode === 'canvas3d' && s3d.canvas2d) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            s3d.canvas2d.width = Math.round(w * dpr);
            s3d.canvas2d.height = Math.round(h * dpr);
        }
    }

    function clearThreeGroup(grp) {
        if (!grp) return;
        while (grp.children.length > 0) grp.remove(grp.children[0]);
    }

    function makeGroundTexture(primary, secondary, grid) {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = primary;
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 420; i++) {
            ctx.fillStyle = i % 2 === 0 ? secondary : 'rgba(255,255,255,0.03)';
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 14, 3 + Math.random() * 8);
        }
        if (grid) {
            ctx.strokeStyle = 'rgba(255,255,255,0.07)';
            ctx.lineWidth = 1;
            for (let x = 0; x <= 256; x += 32) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, x); ctx.lineTo(256, x); ctx.stroke();
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(14, 14);
        return tex;
    }

    function rebuildShot3DEnvironment() {
        if (s3d.mode !== 'webgl' || !s3d.envGroup) return;
        clearThreeGroup(s3d.envGroup);
        const env = document.getElementById('s3dEnv').value;

        let groundCol = '#1d222b', groundAlt = '#141820', useGrid = true;
        if (env === 'desert') { groundCol = '#7c5332'; groundAlt = '#633f24'; useGrid = false; }
        else if (env === 'mars') { groundCol = '#5c2c22'; groundAlt = '#3d1c15'; useGrid = true; }
        else if (env === 'forest') { groundCol = '#1c2b21'; groundAlt = '#132017'; useGrid = false; }
        else if (env === 'interior') { groundCol = '#2c2723'; groundAlt = '#211d1a'; useGrid = true; }
        else if (env === 'studio') { groundCol = '#2a2e36'; groundAlt = '#22262d'; useGrid = true; }

        const floorMat = new THREE.MeshStandardMaterial({
            map: makeGroundTexture(groundCol, groundAlt, useGrid),
            roughness: env === 'street' ? 0.38 : 0.85,
            metalness: env === 'street' ? 0.18 : 0.05
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        s3d.envGroup.add(floor);

        if (env === 'street') {
            const bMat = new THREE.MeshStandardMaterial({ color: '#1b2029', roughness: 0.85 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.8 });
            const positions = [[-8.5, -4], [-8.5, 4], [8.5, -4], [8.5, 4], [-5, -13], [5, -13]];
            positions.forEach(([x, z], idx) => {
                const h = 6 + (idx % 3) * 3;
                const b = new THREE.Mesh(new THREE.BoxGeometry(5.5, h, 5.5), bMat);
                b.position.set(x, h / 2, z);
                b.castShadow = true; b.receiveShadow = true;
                s3d.envGroup.add(b);
                const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), winMat);
                w.position.set(x > 0 ? x - 2.76 : x + 2.76, 3.2, z);
                w.rotation.y = Math.PI / 2;
                s3d.envGroup.add(w);
            });
            const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 });
            const lampMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.5 });
            [[-4.8, -1.5], [4.8, -6]].forEach(([x, z]) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
                pole.position.set(x, 2.6, z);
                pole.castShadow = true;
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), lampMat);
                bulb.position.set(x, 5.25, z);
                s3d.envGroup.add(pole, bulb);
            });
        } else if (env === 'interior') {
            const wallMat = new THREE.MeshStandardMaterial({ color: '#262b34', roughness: 0.9 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat);
            backWall.position.set(0, 3, -5.5);
            backWall.receiveShadow = true;
            const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 12), wallMat);
            leftWall.position.set(-7.5, 3, 0);
            leftWall.receiveShadow = true;
            const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), new THREE.MeshBasicMaterial({ color: '#93c5fd' }));
            winFrame.position.set(0, 3.1, -5.33);
            s3d.envGroup.add(backWall, leftWall, winFrame);
        } else if (env === 'mars') {
            const towerMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.45, roughness: 0.5 });
            const neonMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.4 });
            [[-7, -7, 10], [7.5, -8, 13], [0, -14, 16], [-11, -12, 8]].forEach(([x, z, h]) => {
                const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 3.2), towerMat);
                t.position.set(x, h / 2, z);
                t.castShadow = true;
                const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.8, 0.18), neonMat);
                strip.position.set(x, h / 2, z + 1.65);
                s3d.envGroup.add(t, strip);
            });
            const dome = new THREE.Mesh(
                new THREE.SphereGeometry(5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                new THREE.MeshStandardMaterial({ color: '#0e7490', transparent: true, opacity: 0.35, roughness: 0.2 })
            );
            dome.position.set(8, 0, -14);
            s3d.envGroup.add(dome);
        } else if (env === 'desert') {
            const rockMat = new THREE.MeshStandardMaterial({ color: '#7c4a26', roughness: 0.95 });
            [[-8, -9, 4.5], [9, -11, 5.5], [-2, -16, 7], [12, -5, 3]].forEach(([x, z, s]) => {
                const mesa = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.65, s, s * 1.1, 7), rockMat);
                mesa.position.set(x, s * 0.55, z);
                mesa.castShadow = true; mesa.receiveShadow = true;
                s3d.envGroup.add(mesa);
            });
        } else if (env === 'forest') {
            const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.95 });
            const leafMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.9 });
            const trees = [[-5.5, -4], [-7, -8], [-3, -9], [4.5, -5], [7, -9], [2, -11], [-8, 1], [8, 0]];
            trees.forEach(([x, z], i) => {
                const h = 4 + (i % 3) * 1.2;
                const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 8), trunkMat);
                tr.position.set(x, h / 2, z);
                tr.castShadow = true;
                const crown = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.6, 7), leafMat);
                crown.position.set(x, h + 0.8, z);
                crown.castShadow = true;
                s3d.envGroup.add(tr, crown);
            });
        }
    }

    function rebuildShot3DProps() {
        if (s3d.mode !== 'webgl' || !s3d.propGroup) return;
        clearThreeGroup(s3d.propGroup);
        const prop = document.getElementById('s3dProp').value;
        if (prop === 'none') return;

        if (prop === 'suitcases') {
            const m = new THREE.MeshStandardMaterial({ color: '#4b3621', roughness: 0.75 });
            [[-0.9, 0.25, 0.8, 0.2], [0.95, 0.25, 0.7, -0.35], [-0.25, 0.22, 1.25, 0.1]].forEach(([x, y, z, ry]) => {
                const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.24), m);
                box.position.set(x, y, z);
                box.rotation.y = ry;
                box.castShadow = true; box.receiveShadow = true;
                s3d.propGroup.add(box);
            });
        } else if (prop === 'table') {
            const wood = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.7 });
            const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.1), wood);
            top.position.set(0, 0.85, 0.4);
            top.castShadow = true; top.receiveShadow = true;
            s3d.propGroup.add(top);
            [[-0.95, 0.0], [0.95, 0.0], [-0.95, 0.8], [0.95, 0.8]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), wood);
                leg.position.set(lx, 0.425, lz);
                leg.castShadow = true;
                s3d.propGroup.add(leg);
            });
        } else if (prop === 'monolith') {
            const m = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.25 });
            const holo = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.2, transparent: true, opacity: 0.7 });
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.8), m);
            base.position.set(0, 0.55, -0.8);
            base.castShadow = true;
            const scr = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.06), holo);
            scr.position.set(0, 1.55, -0.8);
            s3d.propGroup.add(base, scr);
        } else if (prop === 'pillars') {
            const stone = new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.85 });
            [[-3.2, -2.5], [3.2, -2.5], [-3.2, 2.2], [3.2, 2.2]].forEach(([x, z]) => {
                const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 5.5, 12), stone);
                p.position.set(x, 2.75, z);
                p.castShadow = true; p.receiveShadow = true;
                s3d.propGroup.add(p);
            });
        }
    }

    function applyShot3DLighting() {
        const mode = document.getElementById('s3dLight').value;
        const wrap = document.getElementById('shot3dViewport');
        if (wrap) wrap.classList.toggle('bw-filter', mode === 'bw1942');
        if (s3d.mode !== 'webgl' || !s3d.lightGroup || !s3d.scene) return;
        clearThreeGroup(s3d.lightGroup);

        const cfg = {
            noir:   { bg: '#090c12', fog: 0.048, amb: ['#1e293b', 0.45], key: ['#fef3c7', 1.9, [4, 7, 5]], rim: ['#38bdf8', 1.3, [-5, 3.5, -5]] },
            golden: { bg: '#2b1a12', fog: 0.028, amb: ['#fed7aa', 0.65], key: ['#fb923c', 2.4, [8, 3.5, 4]], rim: ['#fde68a', 0.9, [-5, 4, -5]] },
            cyber:  { bg: '#07111a', fog: 0.042, amb: ['#164e63', 0.55], key: ['#06b6d4', 2.1, [-5, 5, 4]], rim: ['#f59e0b', 1.8, [5, 3.5, -4]] },
            moon:   { bg: '#08101c', fog: 0.045, amb: ['#1e3a5f', 0.5],  key: ['#93c5fd', 1.7, [-4, 8, 3]], rim: ['#cbd5e1', 0.9, [4, 3, -5]] },
            day:    { bg: '#475569', fog: 0.015, amb: ['#e2e8f0', 0.95], key: ['#ffffff', 1.8, [6, 10, 6]], rim: ['#bae6fd', 0.6, [-6, 4, -5]] },
            bw1942: { bg: '#0b0d11', fog: 0.052, amb: ['#334155', 0.38], key: ['#ffffff', 2.3, [5, 6.5, 4]], rim: ['#e2e8f0', 1.4, [-5, 3, -4]] }
        }[mode] || { bg: '#090c12', fog: 0.04, amb: ['#334155', 0.5], key: ['#ffffff', 1.8, [4, 7, 5]], rim: ['#38bdf8', 1.0, [-4, 3, -4]] };

        s3d.scene.background = new THREE.Color(cfg.bg);
        s3d.scene.fog = new THREE.FogExp2(cfg.bg, cfg.fog);

        const hemi = new THREE.HemisphereLight(cfg.amb[0], '#0b0e14', cfg.amb[1]);
        const keyLight = new THREE.DirectionalLight(cfg.key[0], cfg.key[1]);
        keyLight.position.set(...cfg.key[2]);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 30;
        keyLight.shadow.camera.left = -10;
        keyLight.shadow.camera.right = 10;
        keyLight.shadow.camera.top = 10;
        keyLight.shadow.camera.bottom = -10;

        const rimLight = new THREE.PointLight(cfg.rim[0], cfg.rim[1], 22);
        rimLight.position.set(...cfg.rim[2]);

        s3d.lightGroup.add(hemi, keyLight, rimLight);
    }

    function makeFabricTexture(baseHex) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex || '#334155';
        ctx.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y += 2) {
            ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
            ctx.fillRect(0, y, 128, 1);
        }
        for (let x = 0; x < 128; x += 3) {
            ctx.fillStyle = 'rgba(0,0,0,0.025)';
            ctx.fillRect(x, 0, 1, 128);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 3);
        return tex;
    }

    function createShot3DMannequin(name, opts) {
        const root = new THREE.Group();
        const cfg = opts || {};
        const bodyType = cfg.body || 'standard';
        const isWoman = cfg.gender === 'woman';
        const scaleH = bodyType === 'kid' ? 0.78 : (bodyType === 'broad' ? 1.04 : 1.0);
        const shoulderW = bodyType === 'broad' ? 0.25 : (isWoman || bodyType === 'slim' ? 0.185 : 0.215);
        const hipW = isWoman ? 0.14 : (bodyType === 'broad' ? 0.145 : 0.125);

        const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin || '#e5b896', roughness: 0.56, metalness: 0.03 });
        const coatMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture(cfg.outfit || '#334155'), roughness: 0.78, metalness: 0.06 });
        const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accent || '#cbd5e1', roughness: 0.65 });
        const pantsMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture('#181d26'), roughness: 0.84, metalness: 0.04 });
        const shoeMat = new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.42, metalness: 0.15 });
        const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair || '#1f2937', roughness: 0.72 });
        const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 });
        const irisMat = new THREE.MeshStandardMaterial({ color: cfg.eyeColor || '#2563eb', roughness: 0.15 });
        const pupilMat = new THREE.MeshStandardMaterial({ color: '#090a0d', roughness: 0.1 });
        const lipMat = new THREE.MeshStandardMaterial({ color: '#a86458', roughness: 0.5 });

        const pelvisPivot = new THREE.Group();
        pelvisPivot.position.set(0, 0.92, 0);
        root.add(pelvisPivot);

        const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.12, hipW * 1.02, 0.16, 14), pantsMat);
        pelvis.scale.set(1.15, 1, 0.78);
        pelvis.castShadow = true;
        pelvisPivot.add(pelvis);

        const belt = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.15, hipW * 1.15, 0.04, 14), shoeMat);
        belt.scale.set(1.16, 1, 0.8);
        belt.position.y = 0.06;
        pelvisPivot.add(belt);

        function buildLeg(side) {
            const hip = new THREE.Group();
            hip.position.set(side * (hipW * 0.62), -0.05, 0);
            pelvisPivot.add(hip);
            const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.42, 12), pantsMat);
            thigh.position.y = -0.21; thigh.castShadow = true;
            hip.add(thigh);
            const knee = new THREE.Group();
            knee.position.set(0, -0.42, 0);
            hip.add(knee);
            knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), pantsMat));
            const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.40, 12), pantsMat);
            calf.position.y = -0.20; calf.castShadow = true;
            knee.add(calf);
            const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.22), shoeMat);
            shoe.position.set(0, -0.415, 0.045); shoe.castShadow = true;
            knee.add(shoe);
            return { hip, knee };
        }
        const legL = buildLeg(-1);
        const legR = buildLeg(1);

        const torsoPivot = new THREE.Group();
        torsoPivot.position.set(0, 0.08, 0);
        pelvisPivot.add(torsoPivot);

        const waist = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 0.82, hipW * 1.05, 0.22, 14), coatMat);
        waist.scale.set(1.08, 1, 0.72);
        waist.position.y = 0.11; waist.castShadow = true;
        torsoPivot.add(waist);

        const chest = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 1.02, shoulderW * 0.82, 0.30, 16), coatMat);
        chest.scale.set(1.12, 1, 0.74);
        chest.position.y = 0.35; chest.castShadow = true;
        torsoPivot.add(chest);

        const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), accentMat);
        shirtV.rotation.x = Math.PI;
        shirtV.rotation.y = Math.PI / 4;
        shirtV.position.set(0, 0.40, shoulderW * 0.68);
        torsoPivot.add(shirtV);

        const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.18, hipW * 1.28, 0.24, 14), coatMat);
        coatHem.scale.set(1.14, 1, 0.78);
        coatHem.position.y = -0.06; coatHem.castShadow = true;
        torsoPivot.add(coatHem);

        [-1, 1].forEach(side => {
            const sh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), coatMat);
            sh.position.set(side * (shoulderW + 0.02), 0.47, 0);
            sh.castShadow = true;
            torsoPivot.add(sh);
        });

        function buildArm(side) {
            const shoulder = new THREE.Group();
            shoulder.position.set(side * (shoulderW + 0.03), 0.46, 0);
            torsoPivot.add(shoulder);
            const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.28, 10), coatMat);
            upperArm.position.y = -0.14; upperArm.castShadow = true;
            shoulder.add(upperArm);
            const elbow = new THREE.Group();
            elbow.position.set(0, -0.28, 0);
            shoulder.add(elbow);
            elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), coatMat));
            const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.26, 10), coatMat);
            forearm.position.y = -0.13; forearm.castShadow = true;
            elbow.add(forearm);
            const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
            hand.scale.set(0.85, 1.15, 0.6);
            hand.position.y = -0.28; hand.castShadow = true;
            elbow.add(hand);
            return { shoulder, elbow };
        }
        const armL = buildArm(-1);
        const armR = buildArm(1);

        const neckPivot = new THREE.Group();
        neckPivot.position.set(0, 0.52, 0);
        torsoPivot.add(neckPivot);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.11, 12), skinMat);
        neck.position.y = 0.04; neck.castShadow = true;
        neckPivot.add(neck);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.17, 0.01);
        neckPivot.add(headGroup);

        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 20), skinMat);
        cranium.scale.set(0.92, 1.12, 0.98); cranium.castShadow = true;
        headGroup.add(cranium);
        const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), skinMat);
        jaw.scale.set(0.9, 0.85, 0.92); jaw.position.set(0, -0.055, 0.025);
        headGroup.add(jaw);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6), skinMat);
        nose.rotation.x = Math.PI * 0.42; nose.position.set(0, -0.008, 0.115);
        headGroup.add(nose);
        [-1, 1].forEach(side => {
            const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
            ear.scale.set(0.45, 1.1, 0.7); ear.position.set(side * 0.106, -0.005, -0.005);
            headGroup.add(ear);
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), eyeWhiteMat);
            eye.position.set(side * 0.04, 0.018, 0.098);
            const iris = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), irisMat);
            iris.position.set(side * 0.04, 0.018, 0.111);
            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), pupilMat);
            pupil.position.set(side * 0.04, 0.018, 0.117);
            const brow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), hairMat);
            brow.position.set(side * 0.04, 0.042, 0.104); brow.rotation.z = side * -0.08;
            headGroup.add(eye, iris, pupil, brow);
        });
        const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 0.01), lipMat);
        mouth.position.set(0, -0.056, 0.102);
        headGroup.add(mouth);

        const hStyle = cfg.hairStyle || 'short';
        if (hStyle !== 'none' && hStyle !== 'bald') {
            const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.124, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
            topHair.scale.set(0.95, 1.12, 1.02); topHair.position.set(0, 0.015, -0.008);
            headGroup.add(topHair);
            if (hStyle === 'long' || hStyle === 'bob') {
                const len = hStyle === 'long' ? 0.24 : 0.14;
                const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.118, len, 14, 1, false, Math.PI * 0.65, Math.PI * 1.7), hairMat);
                backHair.position.set(0, -len / 2 + 0.02, -0.02);
                headGroup.add(backHair);
            }
        }
        if (cfg.glasses === 'sunglasses' || cfg.glasses === 'visor') {
            const visMat = new THREE.MeshStandardMaterial({ color: cfg.glasses === 'visor' ? '#06b6d4' : '#090a0d', metalness: 0.7, roughness: 0.15 });
            const visor = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.032, 0.02), visMat);
            visor.position.set(0, 0.02, 0.114);
            headGroup.add(visor);
        }
        const hatMat = new THREE.MeshStandardMaterial({ color: cfg.hatColor || '#1e293b', roughness: 0.75 });
        if (cfg.hat === 'beret') {
            const beret = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 10), hatMat);
            beret.scale.set(1.15, 0.38, 1.12); beret.position.set(0.02, 0.125, -0.01); beret.rotation.z = -0.18;
            headGroup.add(beret);
        } else if (cfg.hat === 'cowboy' || cfg.hat === 'fedora') {
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.014, 20), hatMat);
            brim.position.set(0, 0.105, 0);
            const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.112, 0.11, 16), hatMat);
            crown.position.set(0, 0.155, 0);
            headGroup.add(brim, crown);
        } else if (cfg.hat === 'cap') {
            const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hatMat);
            capTop.position.set(0, 0.08, 0);
            const peak = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.10), shoeMat);
            peak.position.set(0, 0.082, 0.11);
            headGroup.add(capTop, peak);
        }

        root.scale.setScalar(scaleH);
        root.userData = { pelvisPivot, torsoPivot, neckPivot, legL, legR, armL, armR, scaleH };
        return root;
    }

    function applyMannequinPose(actor) {
        if (!actor.mesh || !actor.mesh.userData) return;
        const u = actor.mesh.userData;
        u.pelvisPivot.position.y = 0.92;
        u.pelvisPivot.rotation.set(0, 0, 0);
        u.torsoPivot.rotation.set(0, 0, 0);
        u.neckPivot.rotation.set(0, 0, 0);
        u.legL.hip.rotation.set(0, 0, 0); u.legL.knee.rotation.set(0, 0, 0);
        u.legR.hip.rotation.set(0, 0, 0); u.legR.knee.rotation.set(0, 0, 0);
        u.armL.shoulder.rotation.set(0, 0, 0.08); u.armL.elbow.rotation.set(-0.18, 0, 0);
        u.armR.shoulder.rotation.set(0, 0, -0.08); u.armR.elbow.rotation.set(-0.18, 0, 0);

        if (actor.pose === 'stand') {
            u.torsoPivot.rotation.y = 0.06;
            u.neckPivot.rotation.y = -0.06;
            u.legR.hip.rotation.x = -0.08; u.legR.knee.rotation.x = 0.12;
        } else if (actor.pose === 'talk') {
            u.torsoPivot.rotation.set(0.05, 0.10, 0);
            u.neckPivot.rotation.set(-0.04, -0.08, 0.05);
            u.armL.shoulder.rotation.set(-0.45, 0.15, 0.12);
            u.armL.elbow.rotation.set(-0.95, 0, 0);
            u.armR.shoulder.rotation.set(-0.65, -0.2, -0.15);
            u.armR.elbow.rotation.set(-1.15, 0, 0);
        } else if (actor.pose === 'walk') {
            u.pelvisPivot.position.y = 0.89;
            u.torsoPivot.rotation.x = 0.08;
            u.legL.hip.rotation.x = -0.42; u.legL.knee.rotation.x = 0.25;
            u.legR.hip.rotation.x = 0.34;  u.legR.knee.rotation.x = 0.48;
            u.armL.shoulder.rotation.x = 0.35; u.armL.elbow.rotation.x = -0.35;
            u.armR.shoulder.rotation.x = -0.45; u.armR.elbow.rotation.x = -0.55;
        } else if (actor.pose === 'confront') {
            u.pelvisPivot.position.y = 0.87;
            u.torsoPivot.rotation.set(0.14, -0.18, 0);
            u.neckPivot.rotation.y = 0.16;
            u.legL.hip.rotation.x = -0.22; u.legL.knee.rotation.x = 0.28;
            u.legR.hip.rotation.x = 0.18;  u.legR.knee.rotation.x = 0.22;
            u.armL.shoulder.rotation.set(-0.75, 0.2, 0.18); u.armL.elbow.rotation.x = -1.1;
            u.armR.shoulder.rotation.set(-1.05, -0.15, -0.12); u.armR.elbow.rotation.x = -0.9;
        } else if (actor.pose === 'handsup') {
            u.torsoPivot.rotation.x = -0.05;
            u.armL.shoulder.rotation.set(-2.35, 0, 0.28); u.armL.elbow.rotation.x = -0.45;
            u.armR.shoulder.rotation.set(-2.35, 0, -0.28); u.armR.elbow.rotation.x = -0.45;
        } else if (actor.pose === 'sit') {
            u.pelvisPivot.position.y = 0.54;
            u.torsoPivot.rotation.x = 0.12;
            u.legL.hip.rotation.x = -1.42; u.legL.knee.rotation.x = 1.42;
            u.legR.hip.rotation.x = -1.42; u.legR.knee.rotation.x = 1.42;
            u.armL.shoulder.rotation.set(-0.45, 0, 0.10); u.armL.elbow.rotation.x = -0.85;
            u.armR.shoulder.rotation.set(-0.45, 0, -0.10); u.armR.elbow.rotation.x = -0.85;
        }
    }

    function clearShot3DActors() {
        if (s3d.scene) s3d.actors.forEach(a => { if (a.mesh) s3d.scene.remove(a.mesh); });
        s3d.actors = [];
    }

    function populateShot3DActorsFromScene(scene) {
        clearShot3DActors();
        const chars = (scene && scene.characterIds ? scene.characterIds : [])
            .map(id => appState.characters.find(c => c.id === id))
            .filter(Boolean);

        const palette = ['#2563eb', '#dc2626', '#059669', '#d97706', '#7c3aed'];
        const list = chars.length > 0 ? chars : [
            { name: 'Protagoniste', spStudioConfig: { outfitColor: '#2563eb', skinColor: '#e5b896', hairColor: '#1f2937', hair: 'short' } },
            { name: 'Interlocuteur', spStudioConfig: { outfitColor: '#dc2626', skinColor: '#f6cfa6', hairColor: '#3b2416', hair: 'bob' } }
        ];

        list.forEach((c, idx) => {
            const sp = c.spStudioConfig || {};
            const cs = c.charStudioConfig || {};
            const opts = {
                outfit: sp.outfitColor || palette[idx % palette.length],
                accent: sp.outfitAccent || '#cbd5e1',
                skin: sp.skinColor || '#e5b896',
                hair: sp.hairColor || '#1f2937',
                hairStyle: sp.hair || 'short',
                eyeColor: sp.eyeColor || '#2563eb',
                hat: sp.hat || 'none',
                hatColor: sp.hatColor || '#1e293b',
                glasses: sp.glasses || 'none',
                body: sp.body || 'standard',
                gender: cs.csGender || 'man'
            };
            const spread = list.length === 1 ? 0 : (idx - (list.length - 1) / 2) * 1.55;
            const zPos = idx % 2 === 0 ? 0.2 : -0.35;
            const rotY = list.length > 1 ? (spread < 0 ? 0.52 : -0.52) : 0;
            let mesh = null;
            if (s3d.mode === 'webgl' && s3d.scene) {
                mesh = createShot3DMannequin(c.name, opts);
                mesh.position.set(spread, 0, zPos);
                mesh.rotation.y = rotY;
                s3d.scene.add(mesh);
            }
            const actorObj = { name: c.name, mesh, opts, x: spread, z: zPos, rotDeg: Math.round(rotY * 180 / Math.PI), pose: 'stand' };
            applyMannequinPose(actorObj);
            s3d.actors.push(actorObj);
        });
        s3d.selectedActorIdx = 0;
        renderShot3DActorControls();
    }

    function addExtraShot3DActor() {
        const idx = s3d.actors.length;
        const opts = { outfit: '#475569', accent: '#cbd5e1', skin: '#e5b896', hair: '#1f2937', hairStyle: 'short', hat: 'none', glasses: 'none', body: 'standard', gender: 'man' };
        const x = (idx % 2 === 0 ? 1 : -1) * (1.2 + idx * 0.4);
        const z = -1.2;
        let mesh = null;
        if (s3d.mode === 'webgl' && s3d.scene) {
            mesh = createShot3DMannequin(`Figurant ${idx + 1}`, opts);
            mesh.position.set(x, 0, z);
            s3d.scene.add(mesh);
        }
        const actorObj = { name: `Figurant ${idx + 1}`, mesh, opts, x, z, rotDeg: 0, pose: 'stand' };
        applyMannequinPose(actorObj);
        s3d.actors.push(actorObj);
        s3d.selectedActorIdx = s3d.actors.length - 1;
        renderShot3DActorControls();
    }

    function renderShot3DActorControls() {
        const pills = document.getElementById('s3dActorsPills');
        pills.innerHTML = s3d.actors.map((a, i) =>
            `<button type="button" class="shot3d-actor-pill ${i === s3d.selectedActorIdx ? 'active' : ''}" onclick="selectShot3DActor(${i})">👤 ${escapeHtml(a.name)}</button>`
        ).join('');
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        document.getElementById('s3dActX').value = cur.x.toFixed(1);
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZ').value = cur.z.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRot').value = cur.rotDeg;
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        document.getElementById('s3dActPose').value = cur.pose;
    }

    function selectShot3DActor(idx) {
        s3d.selectedActorIdx = idx;
        renderShot3DActorControls();
    }

    function updateSelectedShot3DActor() {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.x = parseFloat(document.getElementById('s3dActX').value) || 0;
        cur.z = parseFloat(document.getElementById('s3dActZ').value) || 0;
        cur.rotDeg = parseInt(document.getElementById('s3dActRot').value, 10) || 0;
        cur.pose = document.getElementById('s3dActPose').value;
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        if (cur.mesh) {
            cur.mesh.position.x = cur.x;
            cur.mesh.position.z = cur.z;
            cur.mesh.rotation.y = cur.rotDeg * Math.PI / 180;
            applyMannequinPose(cur);
        }
    }

    function updateShot3DFocal() {
        const focal = parseInt(document.getElementById('s3dFocal').value, 10) || 35;
        const vFov = 2 * Math.atan(24 / (2 * focal)) * (180 / Math.PI);
        if (s3d.camera) {
            s3d.camera.fov = vFov;
            s3d.camera.updateProjectionMatrix();
        }
        updateShot3DHud();
    }

    function setShot3DCameraPreset(preset) {
        s3d.dutchRoll = 0;
        const focusActor = s3d.actors[0] || { x: 0, z: 0 };
        if (preset === 'wide') {
            s3d.target = { x: 0, y: 1.3, z: -0.5 };
            s3d.spherical = { radius: 10.5, theta: 0.2, phi: 1.35 };
            document.getElementById('s3dFocal').value = '24';
            s3d.presetLabel = 'Plan Large';
        } else if (preset === 'medium') {
            s3d.target = { x: 0, y: 1.25, z: 0 };
            s3d.spherical = { radius: 5.2, theta: 0.25, phi: 1.42 };
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plan Moyen';
        } else if (preset === 'closeup') {
            s3d.target = { x: focusActor.x, y: 1.62, z: focusActor.z };
            s3d.spherical = { radius: 2.3, theta: 0.12, phi: 1.48 };
            document.getElementById('s3dFocal').value = '85';
            s3d.presetLabel = 'Gros Plan';
        } else if (preset === 'low') {
            s3d.target = { x: 0, y: 1.5, z: 0 };
            s3d.spherical = { radius: 4.4, theta: 0.35, phi: 1.55 };
            document.getElementById('s3dFocal').value = '24';
            s3d.presetLabel = 'Contre-plongée';
        } else if (preset === 'high') {
            s3d.target = { x: 0, y: 0.9, z: 0 };
            s3d.spherical = { radius: 7.5, theta: 0.45, phi: 0.72 };
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plongée';
        } else if (preset === 'ots') {
            s3d.target = { x: 0.4, y: 1.45, z: -0.3 };
            s3d.spherical = { radius: 3.6, theta: -0.95, phi: 1.44 };
            document.getElementById('s3dFocal').value = '50';
            s3d.presetLabel = "Par-dessus l'épaule";
        } else if (preset === 'dutch') {
            s3d.target = { x: 0, y: 1.25, z: 0 };
            s3d.spherical = { radius: 4.8, theta: 0.4, phi: 1.42 };
            s3d.dutchRoll = 0.22;
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plan Cassé';
        }
        updateShot3DFocal();
        updateShot3DCameraTransform();
    }

    function resetShot3DCamera() {
        setShot3DCameraPreset('medium');
    }

    function getShot3DCameraPos() {
        const { radius, theta, phi } = s3d.spherical;
        return {
            x: s3d.target.x + radius * Math.sin(phi) * Math.sin(theta),
            y: Math.max(0.25, s3d.target.y + radius * Math.cos(phi)),
            z: s3d.target.z + radius * Math.sin(phi) * Math.cos(theta)
        };
    }

    function updateShot3DCameraTransform() {
        const pos = getShot3DCameraPos();
        if (s3d.mode === 'webgl' && s3d.camera) {
            s3d.camera.position.set(pos.x, pos.y, pos.z);
            s3d.camera.lookAt(s3d.target.x, s3d.target.y, s3d.target.z);
            if (s3d.dutchRoll) s3d.camera.rotateZ(s3d.dutchRoll);
        }
        updateShot3DHud();
    }

    function updateShot3DHud() {
        const focal = document.getElementById('s3dFocal').value;
        const badge = document.getElementById('shot3dHudBadge');
        const engineTag = s3d.mode === 'webgl' ? 'WebGL 3D' : (s3d.mode === 'canvas3d' ? '3D Local' : '...');
        if (badge) badge.textContent = `${focal}mm • ${s3d.presetLabel} • ${engineTag}`;
    }

    // --- MOTEUR 3D CANVAS HORS-LIGNE (ZERO DÉPENDANCE, PROJECTION PERSPECTIVE) ---
    function renderCanvas3DFrame(ctx, W, H) {
        const env = document.getElementById('s3dEnv').value;
        const lightMode = document.getElementById('s3dLight').value;
        const prop = document.getElementById('s3dProp').value;
        const focal = parseInt(document.getElementById('s3dFocal').value, 10) || 35;

        const pal = {
            noir:   { skyTop: '#070a10', skyBot: '#161f2e', ground: '#10151f', grid: 'rgba(148,163,184,0.16)', glow1: 'rgba(56,189,248,0.22)', glow2: 'rgba(245,158,11,0.18)' },
            golden: { skyTop: '#26140c', skyBot: '#7c3f1c', ground: '#3b2416', grid: 'rgba(253,186,116,0.18)', glow1: 'rgba(251,146,60,0.28)', glow2: 'rgba(253,224,71,0.16)' },
            cyber:  { skyTop: '#040d16', skyBot: '#0f293a', ground: '#0a1622', grid: 'rgba(6,182,212,0.22)',   glow1: 'rgba(6,182,212,0.32)',  glow2: 'rgba(245,158,11,0.24)' },
            moon:   { skyTop: '#060c18', skyBot: '#162844', ground: '#0b1424', grid: 'rgba(147,197,253,0.16)', glow1: 'rgba(147,197,253,0.25)',glow2: 'rgba(203,213,225,0.14)' },
            day:    { skyTop: '#334155', skyBot: '#64748b', ground: '#3b4252', grid: 'rgba(255,255,255,0.16)', glow1: 'rgba(255,255,255,0.18)',glow2: 'rgba(186,230,253,0.14)' },
            bw1942: { skyTop: '#090a0d', skyBot: '#24272e', ground: '#15171c', grid: 'rgba(226,232,240,0.16)', glow1: 'rgba(255,255,255,0.22)',glow2: 'rgba(203,213,225,0.16)' }
        }[lightMode] || { skyTop: '#070a10', skyBot: '#161f2e', ground: '#10151f', grid: 'rgba(148,163,184,0.16)', glow1: 'rgba(56,189,248,0.22)', glow2: 'rgba(245,158,11,0.18)' };

        // Caméra 3D (vecteurs forward, right, up)
        const cam = getShot3DCameraPos();
        const fx = s3d.target.x - cam.x, fy = s3d.target.y - cam.y, fz = s3d.target.z - cam.z;
        const flen = Math.hypot(fx, fy, fz) || 1;
        const F = [fx / flen, fy / flen, fz / flen];
        let rx = -F[2], ry = 0, rz = F[0];
        const rlen = Math.hypot(rx, rz) || 1;
        let R = [rx / rlen, 0, rz / rlen];
        let U = [
            R[1] * F[2] - R[2] * F[1],
            R[2] * F[0] - R[0] * F[2],
            R[0] * F[1] - R[1] * F[0]
        ];
        if (s3d.dutchRoll) {
            const c = Math.cos(s3d.dutchRoll), s = Math.sin(s3d.dutchRoll);
            const R2 = [R[0]*c + U[0]*s, R[1]*c + U[1]*s, R[2]*c + U[2]*s];
            const U2 = [-R[0]*s + U[0]*c, -R[1]*s + U[1]*c, -R[2]*s + U[2]*c];
            R = R2; U = U2;
        }
        const fScale = (H / 2) / Math.tan(Math.atan(24 / (2 * focal)));

        function project(x, y, z) {
            const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
            const cz = dx * F[0] + dy * F[1] + dz * F[2];
            if (cz <= 0.15) return null;
            const cx = dx * R[0] + dy * R[1] + dz * R[2];
            const cy = dx * U[0] + dy * U[1] + dz * U[2];
            return { x: W / 2 + (cx / cz) * fScale, y: H / 2 - (cy / cz) * fScale, z: cz, s: fScale / cz };
        }

        // Fond dégradé ciel
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, pal.skyTop);
        skyGrad.addColorStop(0.65, pal.skyBot);
        skyGrad.addColorStop(1, pal.ground);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Halos lumineux cinéma
        const g1 = ctx.createRadialGradient(W * 0.25, H * 0.35, 10, W * 0.25, H * 0.35, W * 0.45);
        g1.addColorStop(0, pal.glow1); g1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
        const g2 = ctx.createRadialGradient(W * 0.78, H * 0.4, 10, W * 0.78, H * 0.4, W * 0.4);
        g2.addColorStop(0, pal.glow2); g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

        // Sol en perspective (grille 3D)
        ctx.strokeStyle = pal.grid;
        ctx.lineWidth = Math.max(1, W / 900);
        for (let i = -12; i <= 12; i += 2) {
            const p1 = project(i, 0, -14), p2 = project(i, 0, 10);
            if (p1 && p2) { ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
            const q1 = project(-14, 0, i), q2 = project(14, 0, i);
            if (q1 && q2) { ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.stroke(); }
        }

        // Collecte des objets 3D (décors, accessoires, acteurs) triés par profondeur Z
        const drawables = [];

        function pushBox(cx, cy, cz, bw, bh, col, accent) {
            const base = project(cx, cy - bh / 2, cz);
            const top = project(cx, cy + bh / 2, cz);
            if (!base || !top) return;
            const pxW = bw * base.s;
            const pxH = Math.abs(base.y - top.y);
            drawables.push({
                z: base.z,
                draw: () => {
                    ctx.fillStyle = col;
                    ctx.fillRect(base.x - pxW / 2, top.y, pxW, pxH);
                    if (accent) {
                        ctx.fillStyle = accent;
                        ctx.fillRect(base.x - pxW * 0.12, top.y + pxH * 0.12, pxW * 0.24, pxH * 0.72);
                    }
                }
            });
        }

        if (env === 'street') {
            [[-7, 3.5, -6, 3.2, 7], [7, 4, -6, 3.2, 8], [-4.5, 4.5, -12, 3.8, 9], [4.5, 4, -12, 3.6, 8]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#151a24','rgba(251,191,36,0.35)'));
        } else if (env === 'mars') {
            [[-6, 4.5, -8, 2.5, 9], [6.5, 5.5, -9, 2.8, 11], [0, 6.5, -13, 3.2, 13]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#1e293b','rgba(6,182,212,0.75)'));
        } else if (env === 'desert') {
            [[-7, 2.2, -9, 4.5, 4.4], [8, 2.6, -10, 5.2, 5.2], [0, 3.2, -14, 6.5, 6.4]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#6b3f22',null));
        } else if (env === 'forest') {
            [[-5, -5], [-7, -8], [-2.5, -9], [4.5, -5.5], [7, -9], [2, -10]].forEach(([x, z]) => {
                pushBox(x, 1.8, z, 0.45, 3.6, '#3b2416', null);
                pushBox(x, 4.2, z, 2.2, 2.8, '#14532d', null);
            });
        } else if (env === 'interior') {
            pushBox(0, 2.8, -5.5, 14, 5.6, '#232832', 'rgba(147,197,253,0.45)');
        }

        if (prop === 'suitcases') {
            [[-0.9, 0.25, 0.8], [0.95, 0.25, 0.7]].forEach(([x,y,z]) => pushBox(x,y,z,0.65,0.45,'#5c3d24',null));
        } else if (prop === 'table') {
            pushBox(0, 0.45, 0.4, 2.0, 0.9, '#4a3525', null);
        } else if (prop === 'monolith') {
            pushBox(0, 0.95, -0.8, 1.5, 1.9, '#0f172a', 'rgba(6,182,212,0.85)');
        } else if (prop === 'pillars') {
            [[-3.2, -2.5], [3.2, -2.5]].forEach(([x,z]) => pushBox(x, 2.5, z, 0.7, 5.0, '#3b4252', null));
        }

        // Acteurs 3D articulés projetés en perspective
        s3d.actors.forEach((a, idx) => {
            const opts = a.opts || {};
            const scaleH = opts.body === 'kid' ? 0.78 : (opts.body === 'broad' ? 1.05 : 1.0);
            const pFoot = project(a.x, 0, a.z);
            const pHip = project(a.x, (a.pose === 'sit' ? 0.54 : 0.92) * scaleH, a.z);
            const pHead = project(a.x, (a.pose === 'sit' ? 1.25 : 1.66) * scaleH, a.z);
            if (!pFoot || !pHip || !pHead) return;

            drawables.push({
                z: pHip.z,
                draw: () => {
                    const u = pHip.s * scaleH;
                    const shW = (opts.body === 'broad' ? 0.27 : (opts.gender === 'woman' || opts.body === 'slim' ? 0.20 : 0.23)) * u;
                    const headR = 0.125 * u;
                    const isSel = idx === s3d.selectedActorIdx;

                    // Ombre au sol
                    ctx.fillStyle = 'rgba(0,0,0,0.42)';
                    ctx.beginPath();
                    ctx.ellipse(pFoot.x, pFoot.y, shW * 1.1, shW * 0.32, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Jambes
                    ctx.strokeStyle = '#181d26';
                    ctx.lineWidth = Math.max(3, 0.11 * u);
                    ctx.lineCap = 'round';
                    const legSpread = a.pose === 'walk' ? 0.16 * u : (a.pose === 'confront' ? 0.14 * u : 0.08 * u);
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW * 0.35, pHip.y);
                    ctx.lineTo(pFoot.x - legSpread, pFoot.y);
                    ctx.moveTo(pHip.x + shW * 0.35, pHip.y);
                    ctx.lineTo(pFoot.x + legSpread, pFoot.y);
                    ctx.stroke();

                    // Torse / Veste
                    const shY = pHead.y + headR * 1.45;
                    ctx.fillStyle = opts.outfit || '#334155';
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW, shY);
                    ctx.lineTo(pHip.x + shW, shY);
                    ctx.lineTo(pHip.x + shW * 0.85, pHip.y + 0.12 * u);
                    ctx.lineTo(pHip.x - shW * 0.85, pHip.y + 0.12 * u);
                    ctx.closePath();
                    ctx.fill();

                    // Col / Accent
                    ctx.fillStyle = opts.accent || '#cbd5e1';
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW * 0.28, shY);
                    ctx.lineTo(pHip.x + shW * 0.28, shY);
                    ctx.lineTo(pHip.x, shY + 0.22 * u);
                    ctx.closePath();
                    ctx.fill();

                    // Bras selon la posture
                    ctx.strokeStyle = opts.outfit || '#334155';
                    ctx.lineWidth = Math.max(2.5, 0.085 * u);
                    const armLen = 0.54 * u;
                    let lx = pHip.x - shW * 1.15, ly = shY + armLen;
                    let rx = pHip.x + shW * 1.15, ry = shY + armLen;
                    if (a.pose === 'handsup') { ly = shY - armLen * 0.8; ry = shY - armLen * 0.8; }
                    else if (a.pose === 'confront') { lx = pHip.x - shW * 0.4; ly = shY + armLen * 0.25; rx = pHip.x + shW * 1.3; ry = shY + armLen * 0.15; }
                    else if (a.pose === 'talk') { lx = pHip.x - shW * 1.3; ly = shY + armLen * 0.45; rx = pHip.x + shW * 0.8; ry = shY + armLen * 0.3; }
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW, shY + 0.05 * u); ctx.lineTo(lx, ly);
                    ctx.moveTo(pHip.x + shW, shY + 0.05 * u); ctx.lineTo(rx, ry);
                    ctx.stroke();

                    // Tête + Visage
                    ctx.fillStyle = opts.skin || '#e5b896';
                    ctx.beginPath();
                    ctx.ellipse(pHead.x, pHead.y, headR * 0.9, headR * 1.1, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Cheveux
                    if (opts.hairStyle !== 'none' && opts.hairStyle !== 'bald') {
                        ctx.fillStyle = opts.hair || '#1f2937';
                        ctx.beginPath();
                        ctx.arc(pHead.x, pHead.y - headR * 0.15, headR * 0.98, Math.PI, Math.PI * 2);
                        ctx.fill();
                        if (opts.hairStyle === 'long' || opts.hairStyle === 'bob') {
                            ctx.fillRect(pHead.x - headR * 1.0, pHead.y - headR * 0.1, headR * 0.3, headR * (opts.hairStyle === 'long' ? 1.8 : 1.0));
                            ctx.fillRect(pHead.x + headR * 0.7, pHead.y - headR * 0.1, headR * 0.3, headR * (opts.hairStyle === 'long' ? 1.8 : 1.0));
                        }
                    }

                    // Yeux / Lunettes / Visière
                    if (opts.glasses === 'visor' || opts.glasses === 'sunglasses') {
                        ctx.fillStyle = opts.glasses === 'visor' ? '#06b6d4' : '#090a0d';
                        ctx.fillRect(pHead.x - headR * 0.65, pHead.y - headR * 0.12, headR * 1.3, headR * 0.28);
                    } else {
                        ctx.fillStyle = '#0f172a';
                        ctx.beginPath();
                        ctx.arc(pHead.x - headR * 0.32, pHead.y, Math.max(1.5, headR * 0.12), 0, Math.PI * 2);
                        ctx.arc(pHead.x + headR * 0.32, pHead.y, Math.max(1.5, headR * 0.12), 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // Chapeau
                    if (opts.hat === 'fedora' || opts.hat === 'cowboy') {
                        ctx.fillStyle = opts.hatColor || '#3b2416';
                        ctx.fillRect(pHead.x - headR * 1.45, pHead.y - headR * 0.85, headR * 2.9, headR * 0.22);
                        ctx.fillRect(pHead.x - headR * 0.85, pHead.y - headR * 1.55, headR * 1.7, headR * 0.75);
                    } else if (opts.hat === 'beret') {
                        ctx.fillStyle = opts.hatColor || '#831843';
                        ctx.beginPath();
                        ctx.ellipse(pHead.x + headR * 0.1, pHead.y - headR * 0.95, headR * 1.15, headR * 0.42, -0.15, 0, Math.PI * 2);
                        ctx.fill();
                    } else if (opts.hat === 'cap') {
                        ctx.fillStyle = opts.hatColor || '#334155';
                        ctx.beginPath();
                        ctx.arc(pHead.x, pHead.y - headR * 0.45, headR * 0.98, Math.PI, Math.PI * 2);
                        ctx.fill();
                        ctx.fillRect(pHead.x - headR * 0.2, pHead.y - headR * 0.55, headR * 1.4, headR * 0.2);
                    }

                    // Étiquette discrète sous les pieds si sélectionné
                    if (isSel) {
                        ctx.strokeStyle = 'rgba(6,182,212,0.85)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.ellipse(pFoot.x, pFoot.y, shW * 1.3, shW * 0.4, 0, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                }
            });
        });

        drawables.sort((a, b) => b.z - a.z);
        drawables.forEach(d => d.draw());
    }

    function startShot3DLoop() {
        if (s3d.rafId) cancelAnimationFrame(s3d.rafId);
        function tick() {
            if (document.getElementById('shot3dModal').classList.contains('hidden')) {
                s3d.rafId = null;
                return;
            }
            if (s3d.mode === 'webgl' && s3d.renderer && s3d.scene && s3d.camera) {
                s3d.renderer.render(s3d.scene, s3d.camera);
            } else if (s3d.mode === 'canvas3d' && s3d.canvas2d && s3d.ctx2d) {
                renderCanvas3DFrame(s3d.ctx2d, s3d.canvas2d.width, s3d.canvas2d.height);
            }
            s3d.rafId = requestAnimationFrame(tick);
        }
        tick();
    }

    function renderShot3DDataURL(mime = 'image/jpeg', quality = 0.90) {
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const ctx = out.getContext('2d');
        const mode = document.getElementById('s3dLight').value;

        if (s3d.mode === 'webgl' && s3d.renderer) {
            const prevW = s3d.renderer.domElement.width;
            const prevH = s3d.renderer.domElement.height;
            const prevPR = s3d.renderer.getPixelRatio();
            s3d.renderer.setPixelRatio(1);
            s3d.renderer.setSize(1280, 720, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
            s3d.renderer.render(s3d.scene, s3d.camera);

            if (mode === 'bw1942') ctx.filter = 'grayscale(100%) contrast(1.22)';
            ctx.drawImage(s3d.renderer.domElement, 0, 0, 1280, 720);
            ctx.filter = 'none';

            s3d.renderer.setPixelRatio(prevPR);
            s3d.renderer.setSize(prevW / prevPR, prevH / prevPR, false);
        } else if (s3d.mode === 'canvas3d') {
            if (mode === 'bw1942') ctx.filter = 'grayscale(100%) contrast(1.22)';
            renderCanvas3DFrame(ctx, 1280, 720);
            ctx.filter = 'none';
        } else {
            return '';
        }

        const grad = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.42)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);

        return out.toDataURL(mime, quality);
    }

    function captureShot3DToScene() {
        const dataUrl = renderShot3DDataURL('image/jpeg', 0.90);
        if (!dataUrl) { showToast("⚠️ Impossible de capturer le plan 3D."); return; }
        if (s3d.targetLocationId) {
            const loc = (appState.locations || []).find(l => l.id === s3d.targetLocationId);
            if (!loc) return;
            loc.image = dataUrl;
            loc.s3dPreset = {
                env: document.getElementById('s3dEnv')?.value || 'interior',
                light: document.getElementById('s3dLight')?.value || 'noir',
                prop: document.getElementById('s3dProp')?.value || 'none',
                focal: parseInt(document.getElementById('s3dFocal')?.value || '35', 10)
            };
            s3d.targetLocationId = null;
            saveData();
            renderLocationsSidebar();
            renderLocationEditor();
            closeShot3DStudio();
            showToast("📸 Décor 3D capturé et préréglage enregistré dans la fiche Lieu !");
            return;
        }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === s3d.sceneId);
        if (!scene) return;

        scene.image = dataUrl;
        if (document.getElementById('shot3dSyncPrompt').checked) {
            const focal = document.getElementById('s3dFocal').value;
            const lightKey = document.getElementById('s3dLight').value;
            const lang = getPromptLang();
            const lDesc = (S3D_LIGHT_DESC[lightKey] || S3D_LIGHT_DESC.noir)[lang];
            const shotLabel = lang === 'fr' ? s3d.presetLabel : (S3D_PRESET_EN[s3d.presetLabel] || 'Medium shot');
            const prefix = lang === 'fr'
                ? `${shotLabel} (${focal}mm), ${lDesc}. `
                : `${shotLabel}, ${focal}mm lens, ${lDesc}. `;
            if (!scene.imagePrompt || !scene.imagePrompt.trim()) {
                autoGenerateScenePrompts(scene.id, lang);
                scene.imagePrompt = prefix + (scene.imagePrompt || '');
            } else {
                scene.imagePrompt = prefix + scene.imagePrompt;
            }
        }
        saveData();
        renderScenes();
        closeShot3DStudio();
        showToast("📸 Plan 3D HD capturé dans la scène !");
    }

    function downloadShot3DPNG() {
        const dataUrl = renderShot3DDataURL('image/png');
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `plan_3d_${Date.now()}.png`;
        a.click();
        showToast("⬇️ Capture 3D PNG téléchargée !");
    }
    // =========================================================================
    // V48 : STUDIO DIALOGUE ERGONOMIQUE (SAISIE RAPIDE, VOIX, AUDIO & GEMINI)
    // =========================================================================
    const dlgState = {
        sceneId: null,
        lines: [],
        activeSpeaker: '',
        blindMode: false,
        isSpeaking: false,
        speakIdx: -1
    };

    const DLG_MODE_LABELS = {
        normal: '',
        vo: 'V.O.',
        hc: 'H.C.',
        whisper: 'chuchoté',
        stage: ''
    };

    function getDialogueQuickStats(raw) {
        const lines = parseDialogueText(raw);
        if (lines.length === 0) return '0 réplique';
        const words = lines.reduce((acc, l) => acc + (l.text ? l.text.trim().split(/\s+/).filter(Boolean).length : 0), 0);
        const sec = Math.max(2, Math.round((words / 140) * 60 + lines.length * 0.8));
        return `${lines.length} répl. • ~${sec}s`;
    }

    function quickInsertSpeakerInScene(sceneId, speakerName, isVO) {
        const ta = document.getElementById(`sceneDlg_${sceneId}`);
        if (!ta) return;
        const prefix = isVO ? `VOIX OFF : « ` : `${speakerName.toUpperCase()} : « `;
        const suffix = ` »`;
        const val = ta.value;
        const sep = val.trim().length > 0 && !val.endsWith('\n') ? '\n' : '';
        const insertStart = val.length + sep.length + prefix.length;
        ta.value = val + sep + prefix + suffix;
        ta.focus();
        ta.setSelectionRange(insertStart, insertStart);
        updateScene(sceneId, 'dialogue', ta.value);
        const st = document.getElementById(`dlgStat_${sceneId}`);
        if (st) st.textContent = getDialogueQuickStats(ta.value);
    }

    function parseDialogueText(raw) {
        const text = (raw || '').trim();
        if (!text) return [];
        const rawLines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
        return rawLines.map(line => {
            if (line.startsWith('[') && line.endsWith(']')) {
                return { speaker: '', mode: 'stage', dir: '', text: line.slice(1, -1).trim() };
            }
            const m = line.match(/^([^:]{1,60}):\s*(.*)$/);
            if (!m) {
                return { speaker: '', mode: 'stage', dir: '', text: line };
            }
            let head = m[1].trim();
            let body = m[2].trim();
            if ((body.startsWith('«') && body.endsWith('»')) || (body.startsWith('"') && body.endsWith('"'))) {
                body = body.slice(1, -1).trim();
            }

            let mode = 'normal';
            let dir = '';
            const voMatch = head.match(/^VOIX[\s-]?OFF\s*\(([^)]+)\)/i);
            if (voMatch) {
                mode = 'vo';
                const parts = voMatch[1].split(',').map(t => t.trim()).filter(Boolean);
                head = parts.shift() || 'NARRATEUR';
                dir = parts.join(', ');
            } else if (/^VOIX[\s-]?OFF$/i.test(head)) {
                mode = 'vo';
                head = 'NARRATEUR';
            } else {
                const paren = head.match(/^([^(]+)\(([^)]+)\)\s*$/);
                if (paren) {
                    head = paren[1].trim();
                    // « NOM (V.O., hésite) » : plusieurs étiquettes séparées par des virgules (mode + intention)
                    const dirs = [];
                    paren[2].split(',').map(t => t.trim()).filter(Boolean).forEach(tag => {
                        if (/^V\.?\s?O\.?$/i.test(tag) || /^VOIX[\s-]?OFF$/i.test(tag)) mode = 'vo';
                        else if (/^H\.?\s?C\.?$/i.test(tag) || /^HORS[\s-]?CHAMP$/i.test(tag)) mode = 'hc';
                        else if (/^chuchot\S*$/i.test(tag)) mode = 'whisper';
                        else dirs.push(tag);
                    });
                    dir = dirs.join(', ');
                }
            }
            // Match known character name case if present
            const matchedChar = findCharacterBySpeakerName(head);
            const speaker = matchedChar ? matchedChar.name : head;
            return { speaker, mode, dir, text: body };
        });
    }

    function serializeDialogueLines(lines) {
        return (lines || []).map(l => {
            // une réplique = une seule ligne (un retour à la ligne la transformerait en didascalie à la relecture)
            const cleanText = (l.text || '').replace(/\s*[\r\n]+\s*/g, ' ').trim();
            if (!cleanText) return '';
            if (l.mode === 'stage') return `[${cleanText}]`;
            const spk = (l.speaker || 'PERSONNAGE').trim().toUpperCase();
            const tags = [];
            if (l.mode === 'vo') tags.push('V.O.');
            else if (l.mode === 'hc') tags.push('H.C.');
            else if (l.mode === 'whisper') tags.push('chuchoté');
            const dirClean = (l.dir || '').replace(/\s*[\r\n]+\s*/g, ' ').replace(/[()]/g, '').trim();
            if (dirClean) tags.push(dirClean);
            const head = tags.length > 0 ? `${spk} (${tags.join(', ')})` : spk;
            return `${head} : « ${cleanText} »`;
        }).filter(Boolean).join('\n');
    }

    function getDialogueStudioCharacters(scene) {
        const ids = (scene && scene.characterIds) ? scene.characterIds : [];
        const inScene = ids.map(id => appState.characters.find(c => c.id === id)).filter(Boolean);
        const others = (appState.characters || []).filter(c => !ids.includes(c.id));
        return [...inScene, ...others];
    }

    function openDialogueStudio(sceneId = null) {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        let targetScene = sceneId ? stepScenes.find(s => s.id === sceneId) : (stepScenes[stepScenes.length - 1] || null);
        if (!targetScene) {
            addScene();
            const updated = appState.scenes[appState.currentStepId] || [];
            targetScene = updated[updated.length - 1];
        }
        dlgState.sceneId = targetScene.id;
        dlgState.lines = parseDialogueText(targetScene.dialogue || '');
        dlgState.blindMode = false;
        stopDialogueSpeech();

        const chars = getDialogueStudioCharacters(targetScene);
        dlgState.activeSpeaker = chars.length > 0 ? chars[0].name : 'Protagoniste';
        if (dlgState.lines.length > 0 && chars.length > 1) {
            const lastSpk = dlgState.lines[dlgState.lines.length - 1].speaker;
            const nextC = chars.find(c => normName(c.name) !== (lastSpk || '').toLowerCase());
            if (nextC) dlgState.activeSpeaker = nextC.name;
        }

        document.getElementById('dlgSceneSubtitle').textContent =
            `Scène : ${targetScene.heading || 'Sans titre'} • Tapez + Entrée (Alt+1..9 change de personnage)`;
        document.getElementById('dlgBlindBtn').textContent = '👁️ Test sans noms';
        document.getElementById('dialogueStudioModal').classList.remove('hidden');

        renderDialogueStudio();
        setTimeout(() => {
            const inp = document.getElementById('dlgNewInput');
            if (inp) inp.focus();
        }, 60);
    }

    function closeDialogueStudio() {
        stopDialogueSpeech();
        document.getElementById('dialogueStudioModal').classList.add('hidden');
        renderScenes();
    }

    function syncDialogueLinesToScene() {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        if (!scene) return;
        scene.dialogue = serializeDialogueLines(dlgState.lines);
        saveData();
        const ta = document.getElementById(`sceneDlg_${scene.id}`);
        if (ta) ta.value = scene.dialogue;
        const st = document.getElementById(`dlgStat_${scene.id}`);
        if (st) st.textContent = getDialogueQuickStats(scene.dialogue);
    }

    function renderDialogueStudio() {
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        const chars = getDialogueStudioCharacters(scene);

        // 1. Fil de répliques
        const feed = document.getElementById('dlgLinesFeed');
        feed.classList.toggle('dlg-blind-mode', dlgState.blindMode);

        if (dlgState.lines.length === 0) {
            feed.innerHTML = `<div style="text-align:center; color:var(--text-muted); padding:34px 16px; font-size:0.86rem; line-height:1.5;">
                💬 Aucune réplique pour l'instant.<br>
                Sélectionnez un personnage ci-dessous, écrivez sa première phrase et appuyez sur <strong>Entrée</strong>.
            </div>`;
        } else {
            feed.innerHTML = dlgState.lines.map((line, idx) => {
                const isStage = line.mode === 'stage';
                const charObj = findCharacterBySpeakerName(line.speaker);
                const avatarHtml = (!isStage && charObj && safeImageSrc(charObj.image))
                    ? `<img src="${safeImageAttr(charObj.image)}" class="avatar-xs dlg-line-avatar">`
                    : '';
                const words = (line.text || '').trim().split(/\s+/).filter(Boolean).length;
                const tunnelWarn = (!isStage && words > 35)
                    ? `<span class="dlg-warn-badge" title="Réplique longue : envisagez de la couper en deux ou de passer par une action">⚠️ Tunnel (${words} mots)</span>`
                    : '';

                const speakerOptions = chars.map(c =>
                    `<option value="${escapeHtml(c.name)}" ${normName(c.name) === (line.speaker || '').toLowerCase() ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                ).join('') + (!charObj && line.speaker ? `<option value="${escapeHtml(line.speaker)}" selected>${escapeHtml(line.speaker)}</option>` : '');

                return `
                <div class="dlg-line-card ${isStage ? 'is-stage' : ''} ${dlgState.speakIdx === idx ? 'speaking' : ''}" id="dlgCard_${idx}">
                    <div class="dlg-line-top">
                        <div class="dlg-speaker-meta">
                            ${avatarHtml}
                            ${isStage
                                ? `<span style="font-size:0.76rem; color:var(--text-muted); font-weight:700;">🎬 Didascalie / Silence</span>
                                   <select class="dlg-mode-select" onchange="updateDlgLine(${idx}, 'mode', this.value)">
                                       <option value="stage" selected>Didascalie</option>
                                       <option value="normal">↩️ Dialogue</option>
                                       <option value="vo">↩️ V.O.</option>
                                       <option value="hc">↩️ H.C.</option>
                                       <option value="whisper">↩️ Chuchoté</option>
                                   </select>`
                                : `<select class="dlg-speaker-select" onchange="updateDlgLine(${idx}, 'speaker', this.value)">${speakerOptions}</select>
                                   <select class="dlg-mode-select" onchange="updateDlgLine(${idx}, 'mode', this.value)">
                                       <option value="normal" ${line.mode === 'normal' ? 'selected' : ''}>Dialogue</option>
                                       <option value="vo" ${line.mode === 'vo' ? 'selected' : ''}>V.O.</option>
                                       <option value="hc" ${line.mode === 'hc' ? 'selected' : ''}>H.C.</option>
                                       <option value="whisper" ${line.mode === 'whisper' ? 'selected' : ''}>Chuchoté</option>
                                       <option value="stage">Didascalie</option>
                                   </select>
                                   <input type="text" class="dlg-dir-input" placeholder="(intention)" value="${escapeHtml(line.dir || '')}" onchange="updateDlgLine(${idx}, 'dir', this.value)">`
                            }
                            ${tunnelWarn}
                        </div>
                        <div class="dlg-line-actions">
                            <button type="button" class="btn-mini" onclick="speakSingleDlgLine(${idx})" title="Écouter cette réplique">🔊</button>
                            <button type="button" class="btn-mini" onclick="moveDlgLine(${idx}, -1)" title="Monter" ${idx === 0 ? 'disabled' : ''}>↑</button>
                            <button type="button" class="btn-mini" onclick="moveDlgLine(${idx}, 1)" title="Descendre" ${idx === dlgState.lines.length - 1 ? 'disabled' : ''}>↓</button>
                            <button type="button" class="btn-mini" style="color:var(--danger);" onclick="deleteDlgLine(${idx})" title="Supprimer">✕</button>
                        </div>
                    </div>
                    <textarea class="dlg-line-text" rows="1" oninput="updateDlgLine(${idx}, 'text', this.value, true)">${escapeHtml(line.text || '')}</textarea>
                </div>`;
            }).join('');
        }

        // 2. Barre de sélection rapide des personnages
        const spkBar = document.getElementById('dlgSpeakerBar');
        spkBar.innerHTML = chars.map((c, i) => {
            const active = normName(c.name) === (dlgState.activeSpeaker || '').toLowerCase();
            const av = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-xs">` : '';
            const shortcut = i < 9 ? `<span style="opacity:0.6; font-size:0.68rem;">[${i + 1}]</span>` : '';
            return `<button type="button" class="dlg-spk-pill ${active ? 'active' : ''}" onclick="selectDlgComposerSpeaker(${jsArg(c.name)})">${av} ${escapeHtml(c.name)} ${shortcut}</button>`;
        }).join('') + `<button type="button" class="dlg-spk-pill" style="border-style:dashed;" onclick="insertQuickSilenceLine()" title="Insérer un temps mort ou une action entre deux répliques">+ ⏸️ Silence</button>`;

        // 3. Fiche Voix & Sous-texte du personnage actif
        renderDialogueVoiceSidebar(scene, chars);
        renderDialogueStatsSidebar();
    }

    function selectDlgComposerSpeaker(name) {
        dlgState.activeSpeaker = name;
        const modeSel = document.getElementById('dlgNewMode');
        if (modeSel && modeSel.value === 'stage') modeSel.value = 'normal';
        renderDialogueStudio();
        const inp = document.getElementById('dlgNewInput');
        if (inp) inp.focus();
    }

    function setDlgQuickIntent(intent) {
        const el = document.getElementById('dlgNewDir');
        if (el) el.value = intent;
        const inp = document.getElementById('dlgNewInput');
        if (inp) inp.focus();
    }

    function handleDlgComposerKeydown(e) {
        if (e.altKey && e.key >= '1' && e.key <= '9') {
            e.preventDefault();
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            const idx = parseInt(e.key, 10) - 1;
            if (chars[idx]) selectDlgComposerSpeaker(chars[idx].name);
            return;
        }
        if (e.key === 'Enter' && !e.shiftKey) {
            if (e.isComposing || e.keyCode === 229) return;   // validation d'un mot par clavier IME / prédictif
            e.preventDefault();
            addDialogueLineFromComposer();
        }
    }

    function addDialogueLineFromComposer() {
        const inp = document.getElementById('dlgNewInput');
        const dirEl = document.getElementById('dlgNewDir');
        const modeEl = document.getElementById('dlgNewMode');
        const text = (inp.value || '').trim();
        if (!text) return;

        const mode = modeEl ? modeEl.value : 'normal';
        dlgState.lines.push({
            speaker: mode === 'stage' ? '' : (dlgState.activeSpeaker || 'Protagoniste'),
            mode,
            dir: mode === 'stage' ? '' : (dirEl ? dirEl.value.trim() : ''),
            text
        });

        inp.value = '';
        if (dirEl) dirEl.value = '';
        if (modeEl && modeEl.value !== 'vo') modeEl.value = 'normal';

        // Alternance automatique A <-> B
        const autoAlt = document.getElementById('dlgAutoAlternate');
        if (autoAlt && autoAlt.checked && mode !== 'stage') {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            const pool = (scene && scene.characterIds && scene.characterIds.length >= 2)
                ? chars.slice(0, scene.characterIds.length)
                : chars.slice(0, 2);
            if (pool.length >= 2) {
                const curIdx = pool.findIndex(c => normName(c.name) === (dlgState.activeSpeaker || '').toLowerCase());
                dlgState.activeSpeaker = pool[(curIdx + 1) % pool.length].name;
            }
        }

        syncDialogueLinesToScene();
        renderDialogueStudio();
        const feed = document.getElementById('dlgLinesFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;
        inp.focus();
    }

    function insertQuickSilenceLine() {
        dlgState.lines.push({ speaker: '', mode: 'stage', dir: '', text: 'Un silence lourd s\'installe.' });
        syncDialogueLinesToScene();
        renderDialogueStudio();
        const feed = document.getElementById('dlgLinesFeed');
        if (feed) feed.scrollTop = feed.scrollHeight;
    }

    function updateDlgLine(idx, field, val, silentRender = false) {
        if (!dlgState.lines[idx]) return;
        dlgState.lines[idx][field] = val;
        if (field === 'mode' && val !== 'stage' && !dlgState.lines[idx].speaker) {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            const scene = stepScenes.find(s => s.id === dlgState.sceneId);
            const chars = getDialogueStudioCharacters(scene);
            dlgState.lines[idx].speaker = dlgState.activeSpeaker || (chars[0] ? chars[0].name : 'Protagoniste');
        }
        syncDialogueLinesToScene();
        if (!silentRender) renderDialogueStudio();
        else renderDialogueStatsSidebar();
    }

    function moveDlgLine(idx, dir) {
        const target = idx + dir;
        if (target < 0 || target >= dlgState.lines.length) return;
        const tmp = dlgState.lines[idx];
        dlgState.lines[idx] = dlgState.lines[target];
        dlgState.lines[target] = tmp;
        syncDialogueLinesToScene();
        renderDialogueStudio();
    }

    function deleteDlgLine(idx) {
        dlgState.lines.splice(idx, 1);
        syncDialogueLinesToScene();
        renderDialogueStudio();
    }

    function toggleDialogueBlindMode() {
        dlgState.blindMode = !dlgState.blindMode;
        document.getElementById('dlgBlindBtn').textContent = dlgState.blindMode ? '👁️ Afficher noms' : '👁️ Test sans noms';
        document.getElementById('dlgLinesFeed').classList.toggle('dlg-blind-mode', dlgState.blindMode);
    }

    function renderDialogueVoiceSidebar(scene, chars) {
        const box = document.getElementById('dlgVoiceProfileBox');
        const startersBox = document.getElementById('dlgStartersBox');
        const c = chars.find(ch => normName(ch.name) === (dlgState.activeSpeaker || '').toLowerCase()) || chars[0];

        if (!c) {
            box.innerHTML = `<div class="dlg-voice-card">Ajoutez un personnage dans l'Atelier Personnages pour afficher sa voix et son sous-texte ici.</div>`;
            startersBox.innerHTML = '';
            return;
        }

        const voice = (c.charStudioConfig && c.charStudioConfig.csVoice) ? c.charStudioConfig.csVoice : 'Voix à définir dans la fiche';
        const av = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-sm">` : '';

        box.innerHTML = `
            <div class="dlg-voice-card">
                <div style="display:flex; align-items:center; gap:9px; margin-bottom:6px;">
                    ${av}
                    <div>
                        <div style="font-weight:700; color:var(--accent); font-size:0.88rem;">${escapeHtml(c.name)}</div>
                        <div style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(c.archetype)} • ${escapeHtml(voice)}</div>
                    </div>
                </div>
                ${scene && scene.conflict ? `<div class="dlg-voice-row"><strong>⚡ Enjeu scène :</strong> ${escapeHtml(scene.conflict)}</div>` : ''}
                ${c.want ? `<div class="dlg-voice-row"><strong>🎯 Veut :</strong> ${escapeHtml(c.want)}</div>` : ''}
                ${c.defenseMechanism ? `<div class="dlg-voice-row"><strong>🛡️ Défense :</strong> ${escapeHtml(c.defenseMechanism)}</div>` : ''}
                ${c.secret ? `<div class="dlg-voice-row"><strong>🗝️ Cache :</strong> ${escapeHtml(c.secret)}</div>` : ''}
                ${c.lie ? `<div class="dlg-voice-row"><strong>💭 Mensonge :</strong> ${escapeHtml(c.lie)}</div>` : ''}
                ${buildDialogueTTSControlsHTML(c)}
            </div>`;

        const startersByArch = {
            "Héros": [
                "Esquiver l'émotion : « Je n'ai pas le temps pour ça maintenant... »",
                "Aveu à demi-mot : « Tu crois vraiment que j'avais le choix ? »",
                "Doute intérieur : « Si je fais ça, il n'y aura plus de retour en arrière. »"
            ],
            "Ombre": [
                "Justification morale : « Quelqu'un devait bien faire ce que tu refuses de voir. »",
                "Miroir sombre : « Regarde-toi : nous voulons exactement la même chose. »",
                "Pression froide : « Tu sais très bien comment cette histoire se termine. »"
            ],
            "Mentor": [
                "Question miroir : « Et qu'est-ce qui te fait vraiment peur dans tout ça ? »",
                "Transmission brève : « Je ne peux pas le faire à ta place. »",
                "Rappel de vérité : « Ce que tu cherches n'est pas devant toi. »"
            ],
            "Allié": [
                "Soutien lucide : « Tu n'es pas obligé de porter ça tout seul. »",
                "Friction amicale : « Arrête de te mentir, je te connais trop bien. »",
                "Ancrage concret : « Dis-moi juste ce qu'on fait maintenant. »"
            ],
            "Métamorphe": [
                "Ambiguïté : « Ne me pose pas une question dont tu ne veux pas la réponse. »",
                "Détournement : « C'est drôle que tu penses encore me connaître. »",
                "Demi-vérité : « Je suis de ton côté... tant que nos intérêts coïncident. »"
            ],
            "Fripon": [
                "Dégonfler la tension : « Rassure-moi, c'est ça ton plan génial ? »",
                "Vérité par l'humour : « On va tous y passer, autant en rire maintenant. »",
                "Provocation : « Continue comme ça, tu vas presque devenir sérieux. »"
            ]
        };
        const list = startersByArch[c.archetype] || [
            "Contre-question : « Pourquoi tu me demandes ça maintenant ? »",
            "Esquive courte : « Ce n'est pas aussi simple que tu le crois. »",
            "Silence pesant : « Laisse tomber... oublie ce que j'ai dit. »"
        ];

        startersBox.innerHTML = list.map(item => {
            const m = item.match(/«\s*([^»]+)\s*»/);
            const quote = m ? m[1] : item;
            return `<button type="button" class="dlg-starter-btn" onclick="insertDlgStarter(${jsArg(quote)})">${escapeHtml(item)}</button>`;
        }).join('');
    }

    function insertDlgStarter(quote) {
        const inp = document.getElementById('dlgNewInput');
        if (!inp) return;
        inp.value = quote;
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
    }

    function renderDialogueStatsSidebar() {
        const box = document.getElementById('dlgStatsDetailBox');
        if (!box) return;
        const lines = dlgState.lines.filter(l => l.mode !== 'stage');
        if (lines.length === 0) {
            box.innerHTML = `<div style="font-size:0.76rem; color:var(--text-muted);">Ajoutez des répliques pour mesurer la durée et l'équilibre de parole.</div>`;
            return;
        }
        const counts = {};
        let totalWords = 0;
        lines.forEach(l => {
            const w = (l.text || '').trim().split(/\s+/).filter(Boolean).length;
            totalWords += w;
            const k = l.speaker || 'Inconnu';
            counts[k] = (counts[k] || 0) + w;
        });
        const estSec = Math.max(2, Math.round((totalWords / 140) * 60 + lines.length * 0.8));

        const rows = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, w]) => {
                const pct = totalWords > 0 ? Math.round((w / totalWords) * 100) : 0;
                return `<div class="dlg-share-row">
                    <div style="display:flex; justify-content:space-between;"><span>${escapeHtml(name)}</span><span>${pct}% (${w} mots)</span></div>
                    <div class="dlg-share-track"><div class="dlg-share-fill" style="width:${pct}%;"></div></div>
                </div>`;
            }).join('');

        box.innerHTML = `
            <div style="font-size:0.78rem; color:var(--text-main); margin-bottom:4px;">
                <strong>${lines.length}</strong> répliques • <strong>${totalWords}</strong> mots • <strong>~${estSec} s</strong>
            </div>
            ${rows}`;
    }

    function syncDialogueDurationToScene() {
        const lines = dlgState.lines.filter(l => l.mode !== 'stage');
        const totalWords = lines.reduce((acc, l) => acc + (l.text || '').trim().split(/\s+/).filter(Boolean).length, 0);
        const estSec = Math.max(5, Math.round((totalWords / 140) * 60 + lines.length * 1.2));
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        if (!scene) return;
        scene.durationSec = estSec;
        saveData();
        showToast(`⏱️ Durée de la scène réglée sur ${estSec}s !`);
    }

    // --- LECTURE DE TABLE AUDIO & CASTING VOCAL DISTINCT (V49) ---
    let ttsVoicesCache = [];

    function refreshTTSVoices() {
        if (!('speechSynthesis' in window)) return [];
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length > 0) ttsVoicesCache = list;
        return ttsVoicesCache;
    }

    if ('speechSynthesis' in window) {
        refreshTTSVoices();
        const onVoicesChanged = () => {
            refreshTTSVoices();
            const m = document.getElementById('dialogueStudioModal');
            const editingVoice = document.activeElement && document.activeElement.closest && document.activeElement.closest('.dlg-tts-box');
            if (m && !m.classList.contains('hidden') && !editingVoice && !(window.hjSpeech && hjSpeech.kind)) renderDialogueStudio();
        };
        if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
        else window.speechSynthesis.onvoiceschanged = onVoicesChanged;
        // Chrome / Android : la liste peut rester vide un moment après le chargement
        setTimeout(refreshTTSVoices, 600);
        setTimeout(refreshTTSVoices, 2000);
        // Ne pas laisser une lecture « fantôme » continuer après un rechargement ou une fermeture d'onglet
        window.addEventListener('pagehide', () => { try { window.speechSynthesis.cancel(); } catch (e) {} });
    }

    const TTS_FEMALE_HINTS = /(hortense|julie|denise|vivienne|eloise|brigitte|celeste|coralie|sylvie|am[eé]lie|audrey|aur[eé]lie|virginie|c[eé]line|l[eé]a|chlo[eé]|marie|claire|alice|anna|jacqueline|yvette|ariane|caroline|charline|lucie|manon|margaux|female|femme|woman)/i;
    const TTS_MALE_HINTS = /(paul|henri|alain|claude|j[eé]r[oô]me|maurice|r[eé]mi|thomas|daniel|nicolas|antoine|jean|thierry|fabrice|mathieu|guillaume|pierre|g[eé]rard|lo[iï]c|bruno|julien|lucas|male|homme|\bman\b)/i;
    const TTS_NOVELTY_HINTS = /(albert|bad news|bahh|bells|boing|bubbles|cellos|eddy|flo|grandma|grandpa|jacques|jester|organ|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)/i;

    // V143 : Score de qualité naturelle des voix FR (privilégie Premium/Enhanced/Natural/Neural/Siri/Google)
    function scoreFrenchVoiceQuality(v) {
        if (!v) return -999;
        const name = String(v.name || '');
        const uri = String(v.voiceURI || '');
        const lang = String(v.lang || '');
        if (TTS_NOVELTY_HINTS.test(name)) return -200;
        let score = 0;
        if (/(premium|neural|natural|online\s*\(natural\)|siri)/i.test(name) || /(premium|neural|natural|siri)/i.test(uri)) score += 125;
        else if (/(enhanced|am[eé]lior[eé]e|studio|wavenet|\bhd\b)/i.test(name) || /(enhanced|premium)/i.test(uri)) score += 95;
        else if (/google\s+fran[cç]ais|google\s+french/i.test(name)) score += 75;
        if (/(audrey|thomas|am[eé]lie|aur[eé]lie|marie|daniel|denise|henri|vivienne|r[eé]mi|eloise|brigitte|celeste|coralie|alain|sylvie|hortense|paul|julie)/i.test(name)) score += 45;
        if (/^fr[-_]fr$/i.test(lang)) score += 24;
        else if (/^fr/i.test(lang)) score += 10;
        if (v.localService) score += 16;
        if (/compact/i.test(name) || /compact/i.test(uri)) score -= 18;
        if (v.default) score += 4;
        return score;
    }

    function isHighQualityFrenchVoice(v) {
        return scoreFrenchVoiceQuality(v) >= 95;
    }

    function getFrenchTTSVoices() {
        const all = refreshTTSVoices();
        const fr = all.filter(v => (v.lang || '').toLowerCase().startsWith('fr'));
        const seen = new Set();
        const unique = fr.filter(v => {
            const k = v.voiceURI || v.name;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
        });
        return unique.sort((a, b) => scoreFrenchVoiceQuality(b) - scoreFrenchVoiceQuality(a));
    }

    // Réservoir d'attribution automatique : exclut les voix fantaisie/défaillantes et privilégie les voix HD/naturelles
    function getAutoVoicePool() {
        const all = getFrenchTTSVoices().filter(v =>
            !TTS_NOVELTY_HINTS.test(v.name || '') &&
            !(typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(v.voiceURI))
        );
        const hq = all.filter(v => scoreFrenchVoiceQuality(v) >= 75);
        if (hq.length >= 2) return hq;
        const local = all.filter(v => v.localService);
        const base = local.length >= 2 ? local : (all.length > 0 ? all : local);
        const frFR = base.filter(v => /^fr[-_]fr$/i.test(v.lang || ''));
        return frFR.length >= 2 ? frFR : base;
    }

    // Sélectionne la voix FR la plus naturelle et fiable du navigateur (exclut toujours les voix fantaisie/Eloquence)
    function getReliableDefaultFrenchVoice() {
        const isNov = v => !v || TTS_NOVELTY_HINTS.test(v.name || '');
        const isBroken = v => (typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(v.voiceURI));
        if (typeof hjWorkingVoice !== 'undefined' && hjWorkingVoice && !isNov(hjWorkingVoice) && !isBroken(hjWorkingVoice)) {
            return hjWorkingVoice;
        }
        const pool = getAutoVoicePool().filter(v => !isNov(v) && !isBroken(v));
        if (pool.length > 0) return pool[0];
        // Si toutes les voix naturelles ont été marquées en échec (ex. navigateur sans audio), on repart sur les voix naturelles plutôt que Grandma/Eddy
        const naturalFr = getFrenchTTSVoices().filter(v => !isNov(v));
        if (naturalFr.length > 0) return naturalFr[0];
        const allFr = getFrenchTTSVoices().filter(v => !isBroken(v));
        return allFr[0] || null;
    }

    function inferCharacterGenderForTTS(charObj, speakerName = '') {
        if (charObj) {
            const g = charObj.charStudioConfig && charObj.charStudioConfig.csGender;
            if (g === 'woman') return 'female';
            if (g === 'man') return 'male';
        }
        const txt = `${speakerName || ''} ${charObj ? (charObj.name || '') : ''} ${charObj ? (charObj.appearance || '') : ''} ${charObj ? (charObj.voice || '') : ''}`.toLowerCase();
        if (/\b(femme|fille|jeune femme|elle|h[eé]ro[ïi]ne|m[eè]re|s[oœ]ur|reine|princesse|clara|samantha|catherine|amy|claire|elena|chihiro|hermione|trinity|marion|effie|aline|sophie|marie|anna|lisa|l[eé]a|chlo[eé]|emma|camille|julie|sarah|in[eè]s|zo[eé]|manon|alice|lucie|eva|nina|maya|[eé]lise|jeanne|margaux|mathilde|pauline|laura|am[eé]lie|audrey|julia|sofia|nora|lara|sarah)\b/i.test(txt)) return 'female';
        if (/\b(homme|gar[cç]on|monsieur|il|p[eè]re|fr[eè]re|roi|prince|theodore|th[eé]odore|luke|neo|indiana|frodon|gandalf|morpheus|vador|scar|joker|han|sam|jack|marc|marcus|lucas|hugo|l[eé]o|thomas|paul|louis|arthur|jules|adam|nathan|alex|david|julien|max|kael|victor|antoine|gabriel|rapha[eë]l|nicolas|pierre|romain|henri|eric|[eé]ric|bruno|olivier)\b/i.test(txt)) return 'male';
        return 'unknown';
    }

    // V143 : Calibrage naturel selon le profil vocal de la Bible (char.voice) et l'archétype
    function inferVoiceProfileAdjustments(charObj) {
        if (!charObj) return { pitchDelta: 0, rateDelta: 0 };
        const desc = String(charObj.voice || '').toLowerCase();
        const arch = String(charObj.archetype || '').toLowerCase();
        let pitchDelta = 0, rateDelta = 0;
        if (/(grave|profond|rocailleu|autoritaire|ferme|pos[eé]e|basse)/.test(desc)) { pitchDelta -= 0.06; rateDelta -= 0.04; }
        if (/(douce|h[eé]sitante|timide|fragile|calme|lente|apais)/.test(desc)) { pitchDelta += 0.03; rateDelta -= 0.06; }
        if (/(chaleureu|ironi|malic|vive|rapide|[eé]nerg|dynamique|nerveu)/.test(desc)) { pitchDelta += 0.03; rateDelta += 0.05; }
        if (/(feutr[eé]|myst[eé]rieu|sombre|inqui[eé]t|froide|s[eè]che)/.test(desc)) { pitchDelta -= 0.05; rateDelta -= 0.06; }
        if (/(aigu|jeune|enthousiaste|espi[eè]gle)/.test(desc)) { pitchDelta += 0.07; rateDelta += 0.04; }
        if (!desc) {
            if (arch.includes('mentor')) { pitchDelta -= 0.05; rateDelta -= 0.04; }
            else if (arch.includes('ombre') || arch.includes('gardien')) { pitchDelta -= 0.06; rateDelta -= 0.03; }
            else if (arch.includes('trickster') || arch.includes('farceur')) { pitchDelta += 0.04; rateDelta += 0.05; }
        }
        return { pitchDelta, rateDelta };
    }

    function getAutoAssignedVoice(charObj, speakerIdx, speakerName = '') {
        const allFrVoices = getFrenchTTSVoices();
        if (allFrVoices.length === 0) {
            const all = refreshTTSVoices();
            return all.length > 0 ? all[speakerIdx % all.length] : null;
        }
        const frVoices = getAutoVoicePool();
        const gender = inferCharacterGenderForTTS(charObj, speakerName);
        const femaleVoices = frVoices.filter(v => TTS_FEMALE_HINTS.test(v.name));
        const maleVoices = frVoices.filter(v => TTS_MALE_HINTS.test(v.name) && !TTS_FEMALE_HINTS.test(v.name));

        const chars = appState.characters || [];
        let sameGenderRank = 0;
        for (let i = 0; i < speakerIdx && i < chars.length; i++) {
            if (inferCharacterGenderForTTS(chars[i]) === gender) sameGenderRank++;
        }

        if (gender === 'female' && femaleVoices.length > 0) {
            return femaleVoices[sameGenderRank % femaleVoices.length];
        }
        if (gender === 'male' && maleVoices.length > 0) {
            return maleVoices[sameGenderRank % maleVoices.length];
        }
        // Si genre inconnu, alterner harmonieusement dans le pool trié par qualité
        return frVoices[speakerIdx % frVoices.length];
    }

    function getVoiceParamsForSpeaker(speakerName) {
        const normName = String(speakerName || '').trim().toLowerCase();
        // Voix dédiée Narrateur / Voix-Off générique
        if (normName === '__narrator__' || normName === 'narrateur' || normName === 'voix off' || normName === 'voix-off') {
            const narVoice = getReliableDefaultFrenchVoice();
            return { voice: narVoice, pitch: 0.95, rate: 0.95 };
        }

        const chars = appState.characters || [];
        const charObj = findCharacterBySpeakerName(speakerName);
        const idx = charObj ? chars.indexOf(charObj) : -1;
        const safeIdx = idx >= 0 ? idx : Math.abs((speakerName || 'x').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0)) % 6;

        const allVoices = refreshTTSVoices();
        const frVoices = getAutoVoicePool();

        const useSafeSingleVoice = (typeof animaticSingleVoiceMode === 'undefined') ? false : !!animaticSingleVoiceMode;

        // 1. Voix choisie manuellement, sinon sélection automatique Multi-voix HD ou Voix fiable
        let chosenVoice = null;
        const hasManualVoice = !!(charObj && charObj.ttsVoice && charObj.ttsVoice.voiceURI);
        if (hasManualVoice) {
            chosenVoice = allVoices.find(v => v.voiceURI === charObj.ttsVoice.voiceURI) || null;
        }
        if (!chosenVoice) {
            chosenVoice = useSafeSingleVoice ? getReliableDefaultFrenchVoice() : getAutoAssignedVoice(charObj, safeIdx, speakerName);
        }

        if (chosenVoice && typeof hjBrokenVoices !== 'undefined' && hjBrokenVoices.has(chosenVoice.voiceURI)) {
            chosenVoice = getReliableDefaultFrenchVoice();
        }

        // 2. Hauteur & débit : plages humaines naturelles + profil char.voice de la Bible
        const gender = inferCharacterGenderForTTS(charObj, speakerName);
        const profAdj = inferVoiceProfileAdjustments(charObj);
        let defaultPitch = 1.0;
        let defaultRate = 1.0;

        if (useSafeSingleVoice || frVoices.length <= 1) {
            // Plages différenciées mais naturelles (évite l'effet robotique/Schtroumpf)
            const femalePitches = [1.14, 1.20, 1.08, 1.17];
            const malePitches = [0.96, 0.87, 0.92, 0.84, 1.01, 0.89];
            const mixPitches = [1.02, 0.90, 1.12, 0.86, 1.07, 0.94];
            defaultPitch = gender === 'female' ? femalePitches[safeIdx % femalePitches.length]
                : (gender === 'male' ? malePitches[safeIdx % malePitches.length] : mixPitches[safeIdx % mixPitches.length]);
            const rates = [0.98, 0.93, 1.03, 0.91, 1.05, 0.96];
            defaultRate = rates[safeIdx % rates.length];
        } else {
            // Multi-voix HD : nuances subtiles pour préserver le grain naturel de la voix
            const pitches = [1.0, 1.04, 0.95, 1.06, 0.98, 0.93];
            const rates = [0.99, 1.03, 0.95, 1.01, 1.04, 0.97];
            defaultPitch = pitches[safeIdx % pitches.length];
            defaultRate = rates[safeIdx % rates.length];
        }

        defaultPitch = Math.max(0.75, Math.min(1.28, defaultPitch + profAdj.pitchDelta));
        defaultRate = Math.max(0.82, Math.min(1.18, defaultRate + profAdj.rateDelta));

        const custom = (charObj && charObj.ttsVoice) ? charObj.ttsVoice : {};
        const pitchVal = typeof custom.pitch === 'number' ? custom.pitch
            : (charObj && typeof charObj.ttsPitch === 'number' ? charObj.ttsPitch : defaultPitch);
        const rateVal = typeof custom.rate === 'number' ? custom.rate
            : (charObj && typeof charObj.ttsRate === 'number' ? charObj.ttsRate : defaultRate);
        return {
            voice: chosenVoice,
            pitch: pitchVal,
            rate: rateVal
        };
    }

    function buildDialogueTTSControlsHTML(charObj) {
        if (!charObj) return '';
        const frVoices = getFrenchTTSVoices();
        const allVoices = refreshTTSVoices();
        const params = getVoiceParamsForSpeaker(charObj.name);
        const curURI = (charObj.ttsVoice && charObj.ttsVoice.voiceURI) ? charObj.ttsVoice.voiceURI : (params.voice ? params.voice.voiceURI : '');

        const voiceOptions = (frVoices.length > 0 ? frVoices : allVoices).map(v => {
            const tag = v.localService ? 'Local' : 'Cloud';
            const sel = v.voiceURI === curURI ? 'selected' : '';
            return `<option value="${escapeHtml(v.voiceURI)}" ${sel}>${escapeHtml(v.name)} (${escapeHtml(v.lang)} • ${tag})</option>`;
        }).join('');

        const onlyCloud = frVoices.length > 0 && frVoices.every(v => !v.localService);
        const poolSize = getAutoVoicePool().length;
        const safeModeOn = (typeof animaticSingleVoiceMode === 'undefined') ? true : !!animaticSingleVoiceMode;
        const hint = safeModeOn
            ? `<div style="font-size:0.69rem; color:#67e8f9; line-height:1.3;">✅ <strong>Sélection auto fiable active</strong> : tous les personnages utilisent la voix FR la plus sûre avec une <strong>Hauteur</strong> (grave/aigu) et un <strong>Débit</strong> propres pour garantir la lecture de 100 % des répliques. Vous pouvez aussi forcer une voix précise ci-dessous.</div>`
            : (poolSize <= 1
                ? `<div style="font-size:0.69rem; color:#fbbf24; line-height:1.3;">ℹ️ ${poolSize} voix FR locale disponible : ajustez la <strong>Hauteur</strong> (Grave/Aigu).${onlyCloud ? ' Cette voix « Cloud » peut ignorer la hauteur.' : ''}</div>`
                : `<div style="font-size:0.69rem; color:#67e8f9;">🎙️ Mode Multi-voix OS actif (${poolSize} voix FR filtrées, secours auto activé).</div>`);

        return `
            <div class="dlg-tts-box">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.74rem; font-weight:700; color:#67e8f9;">🎙️ Casting vocal (${escapeHtml(charObj.name)})</span>
                    <button type="button" class="btn-mini" onclick="testCharacterTTSVoice(${charObj.id})" title="Écouter un extrait avec cette voix">▶️ Tester</button>
                </div>
                <select onchange="updateCharacterTTSConfig(${charObj.id}, 'voiceURI', this.value)">
                    <option value="">Auto (${params.voice ? escapeHtml(params.voice.name) : 'Défaut'})</option>
                    ${voiceOptions}
                </select>
                <div class="dlg-tts-slider-row">
                    <span>Hauteur</span>
                    <input type="range" min="0.5" max="1.6" step="0.05" value="${params.pitch.toFixed(2)}" oninput="updateCharacterTTSConfig(${charObj.id}, 'pitch', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                    <span>${params.pitch.toFixed(2)}</span>
                </div>
                <div class="dlg-tts-slider-row">
                    <span>Débit</span>
                    <input type="range" min="0.75" max="1.35" step="0.05" value="${params.rate.toFixed(2)}" oninput="updateCharacterTTSConfig(${charObj.id}, 'rate', parseFloat(this.value)); this.nextElementSibling.textContent=parseFloat(this.value).toFixed(2);">
                    <span>${params.rate.toFixed(2)}</span>
                </div>
                ${hint}
            </div>`;
    }

    function updateCharacterTTSConfig(charId, field, value) {
        const c = (appState.characters || []).find(ch => ch.id === charId);
        if (!c) return;
        if (!c.ttsVoice) c.ttsVoice = {};
        c.ttsVoice[field] = value;
        saveData();
    }

    function testCharacterTTSVoice(charId) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible."); return; }
        const c = (appState.characters || []).find(ch => ch.id === charId);
        if (!c) return;
        const sample = `Bonjour, je suis ${c.name || 'ce personnage'}. Voici le timbre de ma voix pour la lecture de table.`;
        startSpeech('test', null, runId => {
            speakUtteranceChain([sample], c.name, 'normal', runId, () => { if (runId === hjSpeechRunId) stopDialogueSpeech(); });
        });
    }

    function buildConfiguredUtterance(text, speakerName, mode = 'normal', direction = '') {
        const u = new SpeechSynthesisUtterance(text);
        const p = getVoiceParamsForSpeaker(mode === 'narrator' ? '__narrator__' : speakerName);
        if (p.voice) {
            u.voice = p.voice;
            u.lang = p.voice.lang || 'fr-FR';
        } else {
            u.lang = 'fr-FR';
        }

        const rateScale = (typeof animaticVoiceRateScale === 'number' && animaticVoiceRateScale > 0.5) ? animaticVoiceRateScale : 1.0;
        const prosodyOn = (typeof animaticVoiceProsody === 'undefined') ? true : !!animaticVoiceProsody;

        let pitch = p.pitch;
        let rate = p.rate * rateScale;
        let volume = 1.0;

        if (mode === 'narrator') {
            rate = Math.max(0.75, 0.94 * rateScale);
            pitch = 0.95;
            volume = 0.86;
        } else if (mode === 'whisper') {
            rate *= 0.86;
            pitch -= 0.03;
            volume = 0.65;
        } else if (mode === 'vo') {
            rate *= 0.93;
            pitch -= 0.02;
            volume = 0.94;
        } else if (mode === 'hc') {
            volume = 0.78;
        }

        // V143 : Prosodie & nuances d'interprétation (didascalies + ponctuation)
        if (prosodyOn && mode !== 'narrator') {
            const dir = String(direction || '').toLowerCase();
            if (/(chuchot|murmur|voix basse|tout bas|secret)/.test(dir)) {
                rate *= 0.86; pitch -= 0.03; volume = Math.min(volume, 0.65);
            } else if (/(cri|hurl|col[eè]re|furieu|nerveu|paniqu|urgent|press[eé]|exalt)/.test(dir)) {
                rate *= 1.11; pitch += 0.05; volume = 1.0;
            } else if (/(trist|las|bris[eé]|h[eé]sit|[eé]mu|lent|douc|tendr|fatigu|d[eé]sol|pleur)/.test(dir)) {
                rate *= 0.86; pitch -= 0.05; volume = Math.min(volume, 0.88);
            } else if (/(ironi|sarcast|amus|rieur|souri|moqu)/.test(dir)) {
                rate *= 1.04; pitch += 0.04;
            } else if (/(froid|sec|autoritaire|menaç|grave|solennel)/.test(dir)) {
                rate *= 0.92; pitch -= 0.06;
            }

            const trimmed = String(text || '').trim();
            if (trimmed.endsWith('?')) pitch += 0.04;
            else if (trimmed.endsWith('!')) { rate *= 1.04; pitch += 0.03; }
            else if (/(…|\.\.\.)\s*$/.test(trimmed)) rate *= 0.92;
        }

        u.pitch = Math.max(0.55, Math.min(1.65, pitch));
        u.rate = Math.max(0.65, Math.min(1.55, rate));
        u.volume = Math.max(0.25, Math.min(1.0, volume));
        return u;
    }

    function computeNaturalSpeechPauseMs(curItem, nextItem) {
        if (!curItem || !nextItem) return 90;
        if (nextItem.isPauseBeat) return 60;
        const txt = String(curItem.chunk || '').trim();
        // Changement de personnage : respiration naturelle de répartie
        if (curItem.speaker !== nextItem.speaker || curItem.mode !== nextItem.mode) {
            if (curItem.mode === 'narrator') return 360;
            return 280;
        }
        // Même personnage : rythme selon ponctuation
        if (/(…|\.\.\.)\s*$/.test(txt)) return 360;
        if (/[!?]\s*["»”)]*$/.test(txt)) return 210;
        if (/\.\s*["»”)]*$/.test(txt)) return 165;
        return 75;
    }

    // ==================== MOTEUR DE LECTURE CHROME NATIF (V53) ====================
    // File FIFO synchrone dans le geste utilisateur :
    // - Chrome enchaîne nativement toutes les répliques sans setTimeout entre elles (pas de perte de geste utilisateur)
    // - Pas de watchdog sur onstart qui coupait les voix OS silencieusement
    // - Toutes les SpeechSynthesisUtterance restent référencées dans hjUtterancePool (anti-GC Chrome)
    // - Surveillance douce par polling pour réinitialiser le bouton ⏹️ -> 🔊 à la fin
    let hjSpeechRunId = 0;
    let hjUtterancePool = [];
    let hjSpeechTimer = null;
    let hjSpeechMonitor = null;
    let hjKeepAlive = null;
    let hjStartWatchdog = null;
    let hjLineSafetyTimer = null;
    let hjWorkingVoice = null;
    const hjBrokenVoices = new Set();
    var hjSpeech = { kind: null, sceneId: null };   // kind : 'table' | 'line' | 'scene' | 'test' | 'animatic' | null

    function ttsAvailable() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }
    function ttsBusy() { const syn = window.speechSynthesis; return !!(syn && (syn.speaking || syn.pending)); }

    function cleanTextForSpeech(t) {
        return String(t == null ? '' : t)
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ')
            .replace(/\[[^\]]*\]/g, ' ')
            .replace(/[*_#`~^|<>]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function splitForTTS(text, maxLen = 135) {
        if (!text) return [];
        const sentences = text.match(/[^.!?…;:]+[.!?…;:]*["»”)]*\s*/g) || [text];
        const pieces = [];
        sentences.forEach(sn => {
            if (sn.length <= maxLen) { pieces.push(sn); return; }
            (sn.match(/[^,]+,?\s*/g) || [sn]).forEach(part => {
                if (part.length <= maxLen) { pieces.push(part); return; }
                let acc = '';
                part.split(/\s+/).forEach(w => {
                    if (acc && (acc + ' ' + w).length > maxLen) { pieces.push(acc + ' '); acc = w; }
                    else acc = acc ? acc + ' ' + w : w;
                });
                if (acc) pieces.push(acc);
            });
        });
        const chunks = [];
        let cur = '';
        pieces.forEach(p => {
            if (cur && (cur + p).length > maxLen) { chunks.push(cur.trim()); cur = ''; }
            cur += p;
        });
        if (cur.trim()) chunks.push(cur.trim());
        return chunks.filter(Boolean);
    }

    function refreshSpeechUI() {
        const tableOn = hjSpeech.kind === 'table';
        const btn = document.getElementById('dlgSpeakBtn');
        if (btn) btn.textContent = tableOn ? '⏹️ Arrêter lecture' : '🔊 Lecture de table';
        document.querySelectorAll('.dlg-line-card.speaking').forEach(el => el.classList.remove('speaking'));
        if (hjSpeech.kind && dlgState.speakIdx >= 0) {
            const card = document.getElementById(`dlgCard_${dlgState.speakIdx}`);
            if (card) card.classList.add('speaking');
        }
        document.querySelectorAll('[data-scene-speak]').forEach(b => {
            const on = hjSpeech.kind === 'scene' && String(hjSpeech.sceneId) === b.dataset.sceneSpeak;
            b.textContent = on ? '⏹️' : '🔊';
            b.title = on ? 'Arrêter la lecture' : 'Écouter le dialogue à voix haute';
        });
    }

    function stopDialogueSpeech(skipCancel = false) {
        hjSpeechRunId++;
        if (hjSpeechTimer) { clearTimeout(hjSpeechTimer); hjSpeechTimer = null; }
        if (hjSpeechMonitor) { clearInterval(hjSpeechMonitor); hjSpeechMonitor = null; }
        if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
        if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
        if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
        hjUtterancePool = [];
        hjSpeech = { kind: null, sceneId: null };
        if ('speechSynthesis' in window) {
            if (!skipCancel) {
                try { window.speechSynthesis.cancel(); } catch (e) {}
            }
            try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) {}
        }
        dlgState.isSpeaking = false;
        dlgState.speakIdx = -1;
        refreshSpeechUI();
    }

    function startSpeech(kind, sceneId, fn) {
        const wasBusy = ttsBusy();
        stopDialogueSpeech(!wasBusy);
        const runId = hjSpeechRunId;
        hjSpeech = { kind, sceneId };
        dlgState.isSpeaking = (kind === 'table');
        refreshSpeechUI();
        if (wasBusy) {
            hjSpeechTimer = setTimeout(() => { if (runId === hjSpeechRunId) fn(runId); }, 110);
        } else {
            fn(runId);
        }
    }

    // Empile toutes les répliques d'un coup dans la file native de Chrome (dans le même clic utilisateur)
    function enqueueDialogueQueue(lines, runId, hooks) {
        hooks = hooks || {};
        const items = [];
        (lines || []).forEach((line, idx) => {
            if (!line || !line.text) return;
            if (hooks.skipStage && line.mode === 'stage') {
                // V143 : Les didascalies de silence créent une vraie pause dramatique dans le rythme
                if (/(silence|pause|temps|soupir|respire)/i.test(line.text)) {
                    items.push({ isPauseBeat: true, pauseMs: 650, speaker: '', mode: 'stage', line, lineIdx: idx, isFirstChunk: true });
                }
                return;
            }
            const cleaned = cleanTextForSpeech(line.text);
            const chunks = splitForTTS(cleaned);
            const dir = line.dir || line.direction || '';
            chunks.forEach((chunk, cIdx) => {
                items.push({ chunk, speaker: line.speaker, mode: line.mode, direction: dir, line, lineIdx: idx, isFirstChunk: cIdx === 0 });
            });
        });

        if (items.length === 0) {
            if (hooks.onFinish) hooks.onFinish();
            return;
        }

        const syn = window.speechSynthesis;
        try { if (syn.paused) syn.resume(); } catch (e) {}

        let finished = false;
        const finishOnce = () => {
            if (finished || runId !== hjSpeechRunId) return;
            finished = true;
            if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
            if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
            if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
            if (hooks.onFinish) hooks.onFinish();
        };

        const clearLineTimers = () => {
            if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
            if (hjLineSafetyTimer) { clearTimeout(hjLineSafetyTimer); hjLineSafetyTimer = null; }
            if (hjKeepAlive) { clearInterval(hjKeepAlive); hjKeepAlive = null; }
        };

        const speakItem = (pos, isFallbackRetry = false, failedVoiceURI = '') => {
            if (finished || runId !== hjSpeechRunId) return;
            clearLineTimers();

            if (pos >= items.length) {
                finishOnce();
                return;
            }

            const item = items[pos];
            if (item.isPauseBeat) {
                if (hooks.onLine) hooks.onLine(item.line, item.lineIdx);
                hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), item.pauseMs || 600);
                return;
            }
            const u = buildConfiguredUtterance(item.chunk, item.speaker, item.mode, item.direction || '');

            const initialVoiceURI = u.voice ? u.voice.voiceURI : '';
            // En cas d'échec de la voix attribuée à ce personnage, bascule automatique sur une voix fiable
            // tout en conservant la hauteur (pitch) et le débit (rate) propres au personnage
            if (isFallbackRetry) {
                // Voix qui vient d'échouer : on ne la reprend jamais. L'attribution automatique l'écarte déjà (hjBrokenVoices) ;
                // à défaut on prend la voix fiable, et en dernier recours la voix système (null).
                const failed = failedVoiceURI || initialVoiceURI;
                const safeV = (u.voice && u.voice.voiceURI !== failed) ? u.voice : getReliableDefaultFrenchVoice();
                u.voice = (safeV && safeV.voiceURI !== failed) ? safeV : null;
                u.lang = (u.voice && u.voice.lang) ? u.voice.lang : 'fr-FR';
            }

            const attemptedVoiceURI = u.voice ? u.voice.voiceURI : '';
            let started = false;
            let startedAt = 0;
            let settled = false;

            // Surligner la réplique dès qu'on la lance
            if (item.isFirstChunk && hooks.onLine) hooks.onLine(item.line, item.lineIdx);

            const advanceToNext = (delayMs = 90) => {
                if (settled || runId !== hjSpeechRunId) return;
                settled = true;
                clearLineTimers();
                if (pos + 1 >= items.length) {
                    finishOnce();
                } else {
                    hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), delayMs);
                }
            };

            const retryWithFallback = () => {
                if (settled || runId !== hjSpeechRunId) return;
                settled = true;
                clearLineTimers();
                if (attemptedVoiceURI) hjBrokenVoices.add(attemptedVoiceURI);
                try { syn.cancel(); } catch (e) {}
                if (!isFallbackRetry) {
                    hjSpeechTimer = setTimeout(() => speakItem(pos, true, attemptedVoiceURI), 140);
                } else {
                    hjSpeechTimer = setTimeout(() => speakItem(pos + 1, false), 140);
                }
            };

            u.onstart = () => {
                if (settled || runId !== hjSpeechRunId) return;
                started = true;
                startedAt = Date.now();
                if (hjStartWatchdog) { clearTimeout(hjStartWatchdog); hjStartWatchdog = null; }
                if (item.isFirstChunk && hooks.onLine) hooks.onLine(item.line, item.lineIdx);

                // Heartbeat Chrome pour les voix Cloud (évite le gel au-delà de 15s)
                if (u.voice && !u.voice.localService) {
                    hjKeepAlive = setInterval(() => {
                        if (runId !== hjSpeechRunId) return;
                        if (syn.speaking && !syn.paused) {
                            try { syn.pause(); syn.resume(); } catch (e) {}
                        }
                    }, 10000);
                }

                // Filet de sécurité par réplique : si onend n'est jamais envoyé par le moteur OS
                const estMs = Math.max(4500, (item.chunk.length / (6 * Math.max(0.5, u.rate || 1))) * 1000 + 6000);
                hjLineSafetyTimer = setTimeout(() => {
                    if (!settled && runId === hjSpeechRunId) {
                        try { syn.cancel(); } catch (e) {}
                        advanceToNext(100);
                    }
                }, estMs);
            };

            u.onend = () => {
                if (runId !== hjSpeechRunId) return;
                const elapsed = startedAt ? (Date.now() - startedAt) : 0;
                // Bug Chrome/Windows : une voix défaillante déclenche parfois onstart + onend en < 250ms sans aucun son
                if (!isFallbackRetry && item.chunk.length > 12 && elapsed < 250) {
                    retryWithFallback();
                    return;
                }
                if (u.voice && elapsed >= 250) hjWorkingVoice = u.voice;
                const nextPause = computeNaturalSpeechPauseMs(item, items[pos + 1]);
                advanceToNext(nextPause);
            };

            u.onerror = (ev) => {
                if (runId !== hjSpeechRunId) return;
                const err = ev && ev.error;
                if (err === 'canceled' || err === 'interrupted') return;
                if (err === 'not-allowed') {
                    stopDialogueSpeech(true);
                    showToast("🔇 Le navigateur a bloqué le son : cliquez de nouveau sur 🔊.", 5000);
                    return;
                }
                retryWithFallback();
            };

            // Conserver la référence en mémoire (anti-GC Chrome)
            hjUtterancePool = [u];

            // Si cette voix ne démarre pas à temps (bug classique de changement de voix OS/Chrome),
            // on relance la même réplique avec la voix de secours. Les voix Cloud ont une latence réseau
            // normale de plusieurs secondes : on leur laisse 6 s avant de les déclarer défaillantes.
            const startTimeoutMs = (u.voice && !u.voice.localService) ? 6000 : 2200;
            hjStartWatchdog = setTimeout(() => {
                if (!started && !settled && runId === hjSpeechRunId) {
                    retryWithFallback();
                }
            }, startTimeoutMs);

            try {
                if (syn.paused) syn.resume();
                syn.speak(u);
            } catch (e) {
                retryWithFallback();
            }
        };

        speakItem(0, false);
    }

    function speakUtteranceChain(chunks, speaker, mode, runId, onAllDone) {
        const fakeLines = (chunks || []).map(ch => ({ text: ch, speaker, mode }));
        enqueueDialogueQueue(fakeLines, runId, { onFinish: onAllDone });
    }

    function speakSingleDlgLine(idx) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        const line = dlgState.lines[idx];
        if (!line || !String(line.text || '').trim()) return;
        if (hjSpeech.kind === 'line' && dlgState.speakIdx === idx) { stopDialogueSpeech(); return; }
        const toRead = line.mode === 'stage' ? Object.assign({}, line, { mode: 'vo', speaker: '' }) : line;
        startSpeech('line', null, runId => {
            dlgState.speakIdx = idx;
            refreshSpeechUI();
            enqueueDialogueQueue([toRead], runId, { onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); } });
        });
    }

    function toggleSpeakDialogueStudio() {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        if (hjSpeech.kind === 'table') { stopDialogueSpeech(); return; }
        if (!dlgState.lines.some(l => l.mode !== 'stage' && String(l.text || '').trim())) { showToast("Aucune réplique à lire."); return; }
        startSpeech('table', null, runId => {
            enqueueDialogueQueue(dlgState.lines, runId, {
                skipStage: true,
                onLine: (line, idx) => {
                    dlgState.speakIdx = idx;
                    refreshSpeechUI();
                    const card = document.getElementById(`dlgCard_${idx}`);
                    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                },
                onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); }
            });
        });
    }

    function speakSceneDialogue(sceneId) {
        if (!ttsAvailable()) { showToast("⚠️ Synthèse vocale non disponible sur ce navigateur."); return; }
        if (hjSpeech.kind === 'scene' && hjSpeech.sceneId === sceneId) { stopDialogueSpeech(); return; }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === sceneId);
        if (!scene || !scene.dialogue) return;
        const lines = parseDialogueText(scene.dialogue).filter(l => l.mode !== 'stage' && String(l.text || '').trim());
        if (lines.length === 0) { showToast("Aucune réplique à lire dans cette scène."); return; }
        startSpeech('scene', sceneId, runId => {
            showToast(`🔊 Lecture de la scène (${lines.length} répliques)...`);
            enqueueDialogueQueue(lines, runId, { onFinish: () => { if (runId === hjSpeechRunId) stopDialogueSpeech(true); } });
        });
    }

    // --- PEAUFINAGE IA GEMINI (SOUS-TEXTE / ORAL / TENSION) ---
    async function rewriteDialogueWithGemini(goal) {
        if (dlgState.lines.length === 0) { showToast("Écrivez au moins une réplique d'abord."); return; }
        if (!getGeminiKey()) {
            showToast("⚙️ Ajoutez une clé API Gemini dans « ⚙️ IA Vision » pour utiliser le peaufinage IA.");
            return;
        }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === dlgState.sceneId);
        const chars = getDialogueStudioCharacters(scene).slice(0, 4);
        const profiles = chars.map(c => `- ${c.name} (${c.archetype}) : veut=${c.want || '?'}, cache=${c.secret || '?'}, défense=${c.defenseMechanism || '?'}`).join('\n');
        const goalDesc = {
            subtext: "Injecte davantage de sous-texte : les personnages ne disent pas frontalement ce qu'ils ressentent mais le laissent deviner.",
            oral: "Rends les répliques plus courtes, plus orales, naturelles et percutantes (zéro phrase écrite ou explicative).",
            tension: "Augmente la tension dramatique et le conflit sous-jacent entre les personnages."
        }[goal] || "Améliore le naturel cinématographique.";

        showToast("✨ Réécriture Gemini en cours...");
        try {
            const prompt = `Tu es un dialoguiste de cinéma. Réécris ce dialogue en français.\nObjectif : ${goalDesc}\nScène : ${scene ? scene.heading : ''} — Enjeu : ${scene ? scene.conflict : ''}\nPersonnages :\n${profiles}\n\nDialogue actuel :\n${serializeDialogueLines(dlgState.lines)}\n\nRéponds uniquement en JSON valide sous forme de tableau d'objets : [{"speaker":"Nom","mode":"normal|vo|hc|whisper|stage","dir":"courte didascalie optionnelle","text":"réplique"}]`;
            const res = await fetch(geminiEndpoint(), {
                method: "POST",
                headers: geminiHeaders(),
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json" }
                })
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
            const data = await res.json();
            const parsed = JSON.parse(data.candidates[0].content.parts[0].text);
            if (Array.isArray(parsed) && parsed.length > 0) {
                dlgState.lines = parsed.map(x => ({
                    speaker: x.speaker || '',
                    mode: ['normal', 'vo', 'hc', 'whisper', 'stage'].includes(x.mode) ? x.mode : 'normal',
                    dir: x.dir || '',
                    text: x.text || ''
                }));
                syncDialogueLinesToScene();
                renderDialogueStudio();
                showToast("✨ Dialogue peaufiné par Gemini !");
            }
        } catch (err) {
            console.error(err);
            showToast("⚠️ Erreur lors du peaufinage Gemini.");
        }
    }


