// HappyScenar — production/spstudio-genres.js : SP-Studio par genre de fiction & photoréalisme + fermeture menu portrait (ex-12 §10-11)
    // =========================================================================
    // V122 : SP-STUDIO PAR GENRE DE FICTION & MODE PHOTORÉALISME (INTÉGRÉ PROPRE)
    // =========================================================================
    (function () {
        const SP_GENRE_PROFILES = {
            sf: {
                label: '🚀 Science-Fiction',
                patch: { hat: 'helmet', hatColor: '#06b6d4', glasses: 'visor', outfit: 'scifi', outfitColor: '#1e293b', outfitAccent: '#38bdf8', neck: 'choker', prop: 'blaster', aura: 'holo', bg: 'lab', bgColor: '#0ea5e9' },
                photoLook: 'photorealistic sci-fi character portrait, sleek tactical flight suit, subtle visor reflections, volumetric rim lighting, 85mm anamorphic cinema lens, authentic skin texture, raw 35mm film grain, 8k --ar 16:9',
                photoMotion: 'photorealistic sci-fi cinematic portrait motion, subtle breathing, futuristic ambient light shift and slow camera push-in, 24fps film grain, 8k --ar 16:9'
            },
            western: {
                label: '🤠 Western',
                patch: { hat: 'cowboy', hatColor: '#78350f', glasses: 'none', outfit: 'western', outfitColor: '#78350f', outfitAccent: '#d97706', neck: 'bandana', prop: 'satchel', aura: 'none', bg: 'desert', bgColor: '#b45309' },
                photoLook: 'photorealistic gritty western film portrait, weathered leather duster and wide-brim hat, sun-baked desert dust motes, golden hour harsh sunlight, 50mm Panavision lens, authentic weathered skin, 8k --ar 16:9',
                photoMotion: 'photorealistic western cinematic shot, desert wind blowing dust and coat edges, slow camera pan under golden sun, 24fps film grain, 8k --ar 16:9'
            },
            romcom: {
                label: '💘 Comédie Romantique',
                patch: { hat: 'beret', hatColor: '#ec4899', glasses: 'none', outfit: 'jacket', outfitColor: '#f472b6', outfitAccent: '#fbbf24', neck: 'scarf', prop: 'coffee', aura: 'hearts', bg: 'sunset', bgColor: '#38bdf8' },
                photoLook: 'photorealistic warm romantic comedy portrait, natural flattering daylight, inviting city cafe bokeh, genuine warm expression, Kodak Portra 400 palette, 50mm prime lens, 8k --ar 16:9',
                photoMotion: 'photorealistic rom-com medium shot, natural warm expression and gentle head turn in sunlit bokeh, 24fps cinema look, 8k --ar 16:9'
            },
            thriller: {
                label: '🕵️ Thriller / Polar',
                patch: { hat: 'fedora', hatColor: '#1e293b', glasses: 'none', outfit: 'trench', outfitColor: '#0f172a', outfitAccent: '#38bdf8', neck: 'tie', prop: 'flashlight', aura: 'rain', bg: 'noir_street', bgColor: '#1e293b' },
                photoLook: 'photorealistic neo-noir thriller portrait, dark trench coat, rain-slicked city reflections, low-key chiaroscuro lighting, cool cyan and amber rim light, 35mm cinema lens, realistic skin pores, 8k --ar 16:9',
                photoMotion: 'photorealistic noir thriller shot, tense gaze, wet street reflections and slow dolly push-in with dramatic shadows, 24fps film grain, 8k --ar 16:9'
            },
            fantasy: {
                label: '⚔️ Fantasy / Aventure',
                patch: { hat: 'knight', hatColor: '#d97706', glasses: 'none', outfit: 'armor', outfitColor: '#059669', outfitAccent: '#fbbf24', neck: 'pendant', prop: 'sword', aura: 'magic', bg: 'castle', bgColor: '#4c1d95' },
                photoLook: 'photorealistic dark fantasy adventure portrait, ancient textured cloak and weathered steel hilt, dappled misty forest light, floating embers, 65mm cinema lens, rich tactile fabrics, 8k --ar 16:9',
                photoMotion: 'photorealistic fantasy adventure shot, forest mist drifting past character, subtle cloak movement and slow camera orbit, 24fps film grain, 8k --ar 16:9'
            },
            drama: {
                label: '🎭 Drame',
                patch: { hat: 'none', hatColor: '#334155', glasses: 'round', outfit: 'turtleneck', outfitColor: '#334155', outfitAccent: '#94a3b8', neck: 'scarf', prop: 'book', aura: 'none', bg: 'sunset', bgColor: '#334155' },
                photoLook: 'photorealistic intimate drama portrait, tailored muted wool attire, soft natural window key light, quiet emotional depth, natural shadows, 85mm lens, authentic human expression, 8k --ar 16:9',
                photoMotion: 'photorealistic intimate drama close-up, subtle emotional shift and soft natural light transition, gentle handheld cinema feel, 24fps, 8k --ar 16:9'
            },
            horror: {
                label: '🕯️ Horreur',
                patch: { hat: 'hood', hatColor: '#1e293b', glasses: 'none', outfit: 'trench', outfitColor: '#0f172a', outfitAccent: '#ef4444', neck: 'none', prop: 'flashlight', aura: 'noir', bg: 'noir_street', bgColor: '#4c1d95' },
                photoLook: 'photorealistic psychological horror portrait, shadowy hooded silhouette, eerie cold moonlight with faint crimson accent, tense depth of field, 28mm lens, raw 35mm film grain, 8k --ar 16:9',
                photoMotion: 'photorealistic horror suspense shot, creeping shadows, uneasy stillness and slow eerie camera creep, 24fps film grain, 8k --ar 16:9'
            },
            animation: {
                label: '🎨 Animation',
                patch: { hat: 'cap', hatColor: '#2563eb', glasses: 'none', outfit: 'hoodie', outfitColor: '#e11d48', outfitAccent: '#fbbf24', neck: 'bandana', prop: 'headphones', aura: 'magic', bg: 'sky', bgColor: '#38bdf8' },
                photoLook: 'photorealistic live-action film adaptation of an expressive animated character, vibrant yet natural cinema lighting, rich fabric and hair detail, 50mm lens, 8k --ar 16:9',
                photoMotion: 'photorealistic live-action expressive character shot, lively gesture and natural camera movement, 24fps cinema look, 8k --ar 16:9'
            }
        };

        let spV122Mode = 'sp';
        let spV122Genre = 'sf';

        function getActiveGenreKey() {
            const g = (appState && appState.genre) || document.getElementById('projectGenre')?.value || 'sf';
            return SP_GENRE_PROFILES[g] ? g : 'sf';
        }

        function buildPhotoPrompt(isVideo) {
            const prof = SP_GENRE_PROFILES[spV122Genre] || SP_GENRE_PROFILES.sf;
            const name = (document.getElementById('spCharName')?.value || 'Personnage').trim() || 'Personnage';
            const arch = document.getElementById('spCharArchetype')?.value || 'Héros';
            const activeChar = appState.characters.find(c => c.id === appState.selectedCharId);
            const appDesc = (activeChar && activeChar.appearance) ? activeChar.appearance.trim() : '';
            const suffix = isVideo ? prof.photoMotion : prof.photoLook;
            return `[${prof.label} • Photoréalisme] ${name} (${arch})${appDesc ? ' — ' + appDesc : ''}. ${suffix}`;
        }

        function updatePhotoBox() {
            const box = document.getElementById('spV122PhotoBox');
            const ta = document.getElementById('spV122PhotoOut');
            if (!box || !ta) return;
            const imgP = buildPhotoPrompt(false);
            const vidP = buildPhotoPrompt(true);
            ta.value = `IMAGE:\n${imgP}\n\nVIDÉO:\n${vidP}`;
            box.classList.toggle('hidden', spV122Mode !== 'photo');
        }

        window.setSpV122RenderMode = function (mode) {
            spV122Mode = (mode === 'photo') ? 'photo' : 'sp';
            const b1 = document.getElementById('spV122BtnSp');
            const b2 = document.getElementById('spV122BtnPhoto');
            if (b1) b1.classList.toggle('active', spV122Mode === 'sp');
            if (b2) b2.classList.toggle('active', spV122Mode === 'photo');
            updatePhotoBox();
        };

        window.applySpV122Genre = function (genreKey, silent) {
            const prof = SP_GENRE_PROFILES[genreKey];
            if (!prof) return;
            spV122Genre = genreKey;
            spState = { ...spState, ...prof.patch };
            document.querySelectorAll('#spV122GenreChips .sp-v122-chip').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.genre === genreKey);
            });
            renderSpStudioUI();
            updatePhotoBox();
            if (!silent) showToast(`🎭 Preset SP-Studio « ${prof.label} » appliqué`);
        };

        window.copySpV122PhotoPrompt = function () {
            updatePhotoBox();
            const val = document.getElementById('spV122PhotoOut')?.value || '';
            if (val) copyTextToClipboard(val, 'Prompt Photoréaliste');
        };

        window.applySpV122PhotoToChar = function () {
            updatePhotoBox();
            const char = appState.characters.find(c => c.id === appState.selectedCharId);
            if (!char) {
                showToast("Sélectionnez ou créez d'abord un personnage");
                return;
            }
            char.imagePrompt = buildPhotoPrompt(false);
            char.videoPrompt = buildPhotoPrompt(true);
            saveData();
            renderCharacterEditor();
            showToast(`📸 Prompts photoréalistes enregistrés sur « ${char.name} »`);
        };

        function ensureSpV122UI() {
            const controlsCol = document.querySelector('#spStudioModal .sp-controls-panel');
            if (controlsCol && !document.getElementById('spV122GenreBar')) {
                const bar = document.createElement('div');
                bar.id = 'spV122GenreBar';
                bar.className = 'sp-v122-genre-bar';
                const chips = Object.entries(SP_GENRE_PROFILES).map(([k, p]) =>
                    `<button type="button" class="sp-v122-chip" data-genre="${k}" onclick="applySpV122Genre('${k}', false)">${p.label}</button>`
                ).join('');
                bar.innerHTML = `
                    <div style="display:flex; flex-direction:column; gap:5px; flex:1; min-width:200px;">
                        <span style="font-size:0.73rem; font-weight:800; color:var(--accent);">🎭 Univers SP-Studio par genre :</span>
                        <div class="sp-v122-chips" id="spV122GenreChips">${chips}</div>
                    </div>
                    <div class="sp-v122-render-switch" role="group" aria-label="Rendu cible">
                        <button type="button" class="sp-v122-render-btn active" id="spV122BtnSp" onclick="setSpV122RenderMode('sp')">🎨 SP-Studio</button>
                        <button type="button" class="sp-v122-render-btn" id="spV122BtnPhoto" onclick="setSpV122RenderMode('photo')">📸 Photoréalisme</button>
                    </div>
                `;
                controlsCol.insertBefore(bar, controlsCol.firstChild);
            }

            const stagePanel = document.querySelector('#spStudioModal .sp-stage-panel');
            if (stagePanel && !document.getElementById('spV122PhotoBox')) {
                const pBox = document.createElement('div');
                pBox.id = 'spV122PhotoBox';
                pBox.className = 'sp-v122-photo-box hidden';
                pBox.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                        <strong style="font-size:0.74rem; color:#67e8f9;">📸 Prompt Photoréalisme</strong>
                        <div style="display:flex; gap:4px;">
                            <button type="button" class="btn-mini" onclick="copySpV122PhotoPrompt()">Copier</button>
                            <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="applySpV122PhotoToChar()">Appliquer</button>
                        </div>
                    </div>
                    <textarea id="spV122PhotoOut" readonly></textarea>
                `;
                stagePanel.appendChild(pBox);
            }
        }

        const _origOpenSp = openSpStudioModal;
        openSpStudioModal = function (loadActiveChar = true) {
            _origOpenSp(loadActiveChar);
            ensureSpV122UI();
            const gKey = getActiveGenreKey();
            spV122Genre = gKey;
            const char = appState.characters.find(c => c.id === appState.selectedCharId);
            if (!loadActiveChar || !char || !char.spStudioConfig) {
                applySpV122Genre(gKey, true);
            } else {
                document.querySelectorAll('#spV122GenreChips .sp-v122-chip').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.genre === gKey);
                });
                updatePhotoBox();
            }
        };
        window.openSpStudioModal = openSpStudioModal;

        const _origRenderLive = renderSpStudioLive;
        renderSpStudioLive = function () {
            _origRenderLive();
            updatePhotoBox();
        };
        window.renderSpStudioLive = renderSpStudioLive;
    })();

    // V142 : Ferme automatiquement le menu Portrait de la Bible lors d'un clic extérieur ou Échap
    document.addEventListener('click', (e) => {
        document.querySelectorAll('details.portrait-menu[open]').forEach(d => {
            if (!d.contains(e.target)) d.open = false;
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('details.portrait-menu[open]').forEach(d => { d.open = false; });
        }
    });
