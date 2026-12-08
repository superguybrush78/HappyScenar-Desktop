// HappyScenar — 14-director-copilot-v145.js : Copilote Réalisateur (Plan, Lumière, Caméra, Prompts 1-Clic & Aide Scénario)
(function () {
    const DC_LIGHTING_SETUPS = [
        {
            id: 'golden_hour', icon: '🌅', label: 'Heure Dorée',
            sub: 'Contre-jour chaud ambre, ombres longues, souffle poétique',
            swatches: ['#f59e0b', '#fbbf24', '#451a03'],
            bgTop: '#1f1512', bgMid: '#6b3618', bgBot: '#140c0a', keyColor: '#fbbf24', rimColor: '#fde68a', keyX: 78, keyY: 24,
            promptFr: 'éclairage heure dorée naturelle, rayons chauds ambrés en contre-jour, ombres allongées, flare optique subtil',
            promptEn: 'warm golden hour sunlight, soft amber rim light, long atmospheric shadows, subtle anamorphic lens flare'
        },
        {
            id: 'chiaroscuro', icon: '🌑', label: 'Clair-Obscur / Noir',
            sub: 'Key light latérale dure, 70 % d’ombres, suspense & dilemme',
            swatches: ['#f8fafc', '#475569', '#090b10'],
            bgTop: '#06070a', bgMid: '#131722', bgBot: '#050608', keyColor: '#e2e8f0', rimColor: '#64748b', keyX: 18, keyY: 22,
            promptFr: 'clair-obscur cinématographique marqué, lumière clé latérale dure, ombres profondes façon film noir, fort contraste',
            promptEn: 'dramatic chiaroscuro film noir lighting, hard side key light, deep rich shadows, high contrast'
        },
        {
            id: 'neon_cyber', icon: '🌆', label: 'Néon / Cyber-Nuit',
            sub: 'Double rim cyan & magenta, reflets humides nocturnes',
            swatches: ['#06b6d4', '#ec4899', '#0b1020'],
            bgTop: '#080c1a', bgMid: '#151936', bgBot: '#090a14', keyColor: '#22d3ee', rimColor: '#f472b6', keyX: 22, keyY: 28,
            promptFr: 'éclairage nocturne néon cyan et magenta, double contre-jour coloré, reflets humides sur le sol, brume lumineuse',
            promptEn: 'cyberpunk nocturnal neon lighting, dual cyan and magenta rim lights, wet reflective surfaces, volumetric haze'
        },
        {
            id: 'moonlight', icon: '🌙', label: 'Clair de Lune',
            sub: 'Nuit bleue froide, lueur argentée, silence & mystère',
            swatches: ['#93c5fd', '#1e3a8a', '#070b16'],
            bgTop: '#070d1c', bgMid: '#122244', bgBot: '#060912', keyColor: '#93c5fd', rimColor: '#dbeafe', keyX: 74, keyY: 16,
            promptFr: 'clair de lune bleuté froid, lueur argentée détachant les silhouettes, brume nocturne légère',
            promptEn: 'cool silvery moonlight, deep midnight blue shadows, crisp edge rim light, subtle night mist'
        },
        {
            id: 'overcast_natural', icon: '☁️', label: 'Naturelle Diffuse',
            sub: 'Lumière douce réaliste, tons peau fidèles, drame sobre',
            swatches: ['#cbd5e1', '#94a3b8', '#334155'],
            bgTop: '#1b222c', bgMid: '#2d3748', bgBot: '#141921', keyColor: '#e2e8f0', rimColor: '#cbd5e1', keyX: 50, keyY: 14,
            promptFr: 'lumière du jour naturelle diffuse par ciel couvert, ombres douces, rendu cinéma réaliste et organique',
            promptEn: 'soft overcast natural daylight, gentle diffused shadows, naturalistic cinema color grading, organic skin tones'
        },
        {
            id: 'backlight_silhouette', icon: '✨', label: 'Contre-Jour / Silhouette',
            sub: 'Halo lumineux derrière le sujet, mystère & entrée iconique',
            swatches: ['#fef08a', '#38bdf8', '#090d14'],
            bgTop: '#090e18', bgMid: '#1d3048', bgBot: '#06080d', keyColor: '#fef08a', rimColor: '#7dd3fc', keyX: 50, keyY: 36,
            promptFr: 'fort contre-jour volumétrique derrière le personnage, silhouette découpée par un halo lumineux, poussière en suspension',
            promptEn: 'strong volumetric backlighting, crisp glowing silhouette halo behind subject, atmospheric light shafts and dust motes'
        },
        {
            id: 'candle_warm', icon: '🕯️', label: 'Bougie / Feu Intime',
            sub: 'Lueur chaude vacillante, confidence & vulnérabilité',
            swatches: ['#fb923c', '#b45309', '#160d09'],
            bgTop: '#120b08', bgMid: '#3a1d10', bgBot: '#0d0705', keyColor: '#fb923c', rimColor: '#fde68a', keyX: 38, keyY: 66,
            promptFr: 'éclairage intime à la bougie ou au feu, lueur chaude ambrée sur les visages, arrière-plan plongé dans la pénombre douce',
            promptEn: 'intimate practical candlelight glow, warm flickering amber key on faces, velvety dark falloff background'
        },
        {
            id: 'high_key_clinical', icon: '💡', label: 'High-Key / Clinique',
            sub: 'Lumière blanche uniforme, tension froide, SF ou laboratoire',
            swatches: ['#f8fafc', '#bae6fd', '#64748b'],
            bgTop: '#24303f', bgMid: '#3d5166', bgBot: '#1d2733', keyColor: '#f8fafc', rimColor: '#bae6fd', keyX: 50, keyY: 12,
            promptFr: 'éclairage high-key froid et clinique, néons blancs zénithaux impeccables, esthétique futuriste épurée',
            promptEn: 'clean clinical high-key lighting, crisp overhead cool white practicals, sterile minimalist sci-fi cinematography'
        }
    ];

    const DC_SHOT_SIZES = [
        { id: 'wide',      label: "Plan d'ensemble (WS)",       en: 'wide establishing shot',          scale: 0.48, yOff: 16 },
        { id: 'medium',    label: 'Plan moyen (MS)',             en: 'medium shot',                     scale: 0.72, yOff: 8 },
        { id: 'cowboy',    label: 'Plan américain (Cowboy)',     en: 'medium-wide cowboy shot',         scale: 0.84, yOff: 4 },
        { id: 'mcu',       label: 'Plan rapproché taille (MCU)', en: 'medium close-up',                 scale: 1.04, yOff: -2 },
        { id: 'closeup',   label: 'Gros plan (CU)',              en: 'intimate close-up portrait shot', scale: 1.32, yOff: -10 },
        { id: 'ecu',       label: 'Très gros plan / Détail (ECU)', en: 'extreme close-up detail shot',  scale: 1.62, yOff: -18 }
    ];

    const DC_CAMERA_ANGLES = [
        { id: 'eye',       label: 'Hauteur des yeux (neutre)',     en: 'eye-level camera angle',        tilt: 0,   dy: 0 },
        { id: 'low',       label: 'Contre-plongée (puissance)',    en: 'dramatic low-angle looking up', tilt: 0,   dy: -10 },
        { id: 'high',      label: 'Plongée (vulnérabilité)',       en: 'high-angle looking down',       tilt: 0,   dy: 12 },
        { id: 'dutch',     label: 'Caméra cassée / Dutch (malaise)', en: 'subtle Dutch tilt angle',     tilt: -7,  dy: 2 },
        { id: 'ots',       label: "Par-dessus l'épaule (OTS)",     en: 'over-the-shoulder framing',     tilt: 0,   dy: 0 }
    ];

    const DC_CAMERA_MOTIONS = [
        { id: 'static',    label: 'Plan fixe (tension posée)',     en: 'locked-off static tripod shot',                arrow: '' },
        { id: 'push_in',   label: 'Travelling avant lent',         en: 'slow deliberate dolly push-in toward subject', arrow: 'ZOOM IN' },
        { id: 'pull_back', label: 'Travelling arrière (isolement)', en: 'slow cinematic dolly pull-back revealing space', arrow: 'PULL BACK' },
        { id: 'pan',       label: 'Panoramique latéral',           en: 'smooth horizontal pan following the gaze',     arrow: 'PAN →' },
        { id: 'steadicam', label: 'Steadicam suivi fluide',        en: 'fluid tracking steadicam following movement',  arrow: 'TRACK ⇢' },
        { id: 'handheld',  label: 'Caméra portée (nervosité)',     en: 'urgent handheld camera with organic micro-shake', arrow: 'HANDHELD ⚡' }
    ];

    const DC_LENSES = [
        { id: '24mm', label: '24mm (Grand-angle immersif)', en: '24mm wide cinema lens, deep space' },
        { id: '35mm', label: '35mm (Cinéma classique)',     en: '35mm anamorphic cinema lens, natural perspective' },
        { id: '50mm', label: '50mm (Regard humain)',        en: '50mm prime cinema lens, shallow depth of field' },
        { id: '85mm', label: '85mm (Portrait & bokeh)',     en: '85mm telephoto portrait lens, creamy shallow bokeh' }
    ];

    const DC_INTENT_PRESETS = [
        { id: 'tension',   label: '🔥 Tension maximale',  light: 'chiaroscuro',          shot: 'mcu',     angle: 'dutch', motion: 'push_in',   lens: '50mm', ratio: '2.39:1' },
        { id: 'intimate',  label: '🕊️ Intimité / Aveu',   light: 'candle_warm',          shot: 'closeup', angle: 'eye',   motion: 'static',    lens: '85mm', ratio: '16:9' },
        { id: 'mystery',   label: '🕵️ Mystère / Enquête', light: 'moonlight',            shot: 'medium',  angle: 'ots',   motion: 'push_in',   lens: '35mm', ratio: '2.39:1' },
        { id: 'action',    label: '⚡ Action / Urgence',  light: 'neon_cyber',           shot: 'cowboy',  angle: 'low',   motion: 'handheld',  lens: '24mm', ratio: '2.39:1' },
        { id: 'epic',      label: '🌅 Épique / Souffle',  light: 'golden_hour',          shot: 'wide',    angle: 'low',   motion: 'pull_back', lens: '24mm', ratio: '2.39:1' },
        { id: 'betrayal',  label: '💔 Choc / Trahison',   light: 'backlight_silhouette', shot: 'closeup', angle: 'high',  motion: 'push_in',   lens: '85mm', ratio: '16:9' }
    ];

    const dcState = {
        tab: 'visual',
        stepId: 1,
        sceneId: null,
        lang: 'fr',
        engine: 'banana',
        ratio: '2.39:1',
        light: 'chiaroscuro',
        shot: 'mcu',
        angle: 'eye',
        motion: 'push_in',
        lens: '35mm',
        ideaSeed: 0,
        geminiFeedback: ''
    };

    function dcGetAllScenes() {
        const list = [];
        const inbox = (appState.scenes && appState.scenes[0]) || [];
        inbox.forEach(s => list.push({ stepId: 0, stepLabel: '📥 Non classé', scene: s }));
        (HERO_STEPS || []).forEach(st => {
            ((appState.scenes && appState.scenes[st.id]) || []).forEach(s => {
                list.push({ stepId: st.id, stepLabel: `É.${st.id} ${st.title.replace(/^\d+\.\s*/, '')}`, scene: s });
            });
        });
        return list;
    }

    function dcGetActiveSceneEntry() {
        const all = dcGetAllScenes();
        if (dcState.sceneId) {
            const hit = all.find(x => String(x.scene.id) === String(dcState.sceneId));
            if (hit) return hit;
        }
        if (typeof wsActiveSceneId !== 'undefined' && wsActiveSceneId) {
            const hit = all.find(x => String(x.scene.id) === String(wsActiveSceneId));
            if (hit) return hit;
        }
        return all[0] || null;
    }

    function dcLoadConfigFromScene(scene) {
        const c = (scene && scene.cinematography) ? scene.cinematography : null;
        if (c) {
            if (c.light) dcState.light = c.light;
            if (c.shot) dcState.shot = c.shot;
            if (c.angle) dcState.angle = c.angle;
            if (c.motion) dcState.motion = c.motion;
            if (c.lens) dcState.lens = c.lens;
            if (c.ratio) dcState.ratio = c.ratio;
            return;
        }
        // Sinon pré-choisir intelligemment selon le moment (NUIT/AUBE/JOUR) et le genre
        const h = String((scene && scene.heading) || '').toUpperCase();
        if (/NUIT/.test(h)) dcState.light = (appState.genre === 'sf') ? 'neon_cyber' : 'moonlight';
        else if (/AUBE|CRÉPUSCULE|CREPUSCULE|SOIR/.test(h)) dcState.light = 'golden_hour';
        else dcState.light = (appState.genre === 'thriller' || appState.genre === 'horror') ? 'chiaroscuro' : 'overcast_natural';
    }

    function dcBuildPreviewSVG(cfg, scene) {
        const lt = DC_LIGHTING_SETUPS.find(x => x.id === cfg.light) || DC_LIGHTING_SETUPS[0];
        const sh = DC_SHOT_SIZES.find(x => x.id === cfg.shot) || DC_SHOT_SIZES[1];
        const an = DC_CAMERA_ANGLES.find(x => x.id === cfg.angle) || DC_CAMERA_ANGLES[0];
        const mo = DC_CAMERA_MOTIONS.find(x => x.id === cfg.motion) || DC_CAMERA_MOTIONS[0];

        const barH = cfg.ratio === '2.39:1' ? 32 : 0;
        const sideBarW = cfg.ratio === '9:16' ? 190 : 0;
        const headingTxt = escapeHtml(((scene && scene.heading) || 'INT. SCÈNE ACTIVE - NUIT').slice(0, 44));

        // Silhouette transform
        const cx = 320, cy = 195 + sh.yOff + an.dy;
        const sc = sh.scale;
        const otsLayer = an.id === 'ots'
            ? `<g opacity="0.88"><ellipse cx="115" cy="310" rx="85" ry="110" fill="#05070b" /><circle cx="122" cy="192" r="46" fill="#05070b" /></g>`
            : '';

        const motionBadge = mo.arrow
            ? `<g transform="translate(500, 48)">
                   <rect x="0" y="0" width="112" height="22" rx="11" fill="rgba(0,0,0,0.62)" stroke="${lt.keyColor}" stroke-width="1" />
                   <text x="56" y="14.5" text-anchor="middle" fill="${lt.keyColor}" font-size="10" font-weight="700" font-family="system-ui, sans-serif">${mo.arrow}</text>
               </g>`
            : '';

        return `
        <svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="dcBgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="${lt.bgTop}" />
                    <stop offset="60%" stop-color="${lt.bgMid}" />
                    <stop offset="100%" stop-color="${lt.bgBot}" />
                </linearGradient>
                <radialGradient id="dcKeyBeam" cx="${lt.keyX}%" cy="${lt.keyY}%" r="65%">
                    <stop offset="0%" stop-color="${lt.keyColor}" stop-opacity="0.46" />
                    <stop offset="45%" stop-color="${lt.keyColor}" stop-opacity="0.14" />
                    <stop offset="100%" stop-color="${lt.keyColor}" stop-opacity="0" />
                </radialGradient>
                <radialGradient id="dcRimGlow" cx="50%" cy="46%" r="36%">
                    <stop offset="0%" stop-color="${lt.rimColor}" stop-opacity="0.34" />
                    <stop offset="100%" stop-color="${lt.rimColor}" stop-opacity="0" />
                </radialGradient>
            </defs>

            <g transform="rotate(${an.tilt}, 320, 180)">
                <rect x="-40" y="-40" width="720" height="440" fill="url(#dcBgGrad)" />
                <!-- Ligne d'horizon & perspective sol -->
                <line x1="-40" y1="${228 + an.dy * 1.5}" x2="680" y2="${228 + an.dy * 1.5}" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
                <polygon points="320,${228 + an.dy * 1.5} -40,400 680,400" fill="rgba(0,0,0,0.28)" />

                <!-- Faisceau lumineux clé + halo -->
                <rect x="-40" y="-40" width="720" height="440" fill="url(#dcKeyBeam)" />
                <circle cx="${lt.keyX * 6.4}" cy="${lt.keyY * 3.6}" r="18" fill="${lt.keyColor}" opacity="0.65" />
                <circle cx="${lt.keyX * 6.4}" cy="${lt.keyY * 3.6}" r="42" fill="${lt.keyColor}" opacity="0.18" />

                <!-- Halo rim autour du sujet -->
                <ellipse cx="320" cy="${cy - 20}" rx="${110 * sc}" ry="${115 * sc}" fill="url(#dcRimGlow)" />

                <!-- Sujet cinématographique (silhouette mise à l'échelle selon la valeur de plan) -->
                <g transform="translate(${cx}, ${cy}) scale(${sc})">
                    <!-- Épaules / torse -->
                    <path d="M -56 140 C -56 68, -42 36, 0 36 C 42 36, 56 68, 56 140 Z" fill="#0d111a" stroke="${lt.rimColor}" stroke-width="1.8" stroke-opacity="0.6" />
                    <!-- Cou -->
                    <rect x="-11" y="16" width="22" height="24" rx="8" fill="#0d111a" />
                    <!-- Tête -->
                    <ellipse cx="0" cy="-12" rx="26" ry="33" fill="#0f1420" stroke="${lt.keyColor}" stroke-width="2" stroke-opacity="0.7" />
                    <!-- Reflet clé sur le visage -->
                    <path d="${lt.keyX < 50 ? 'M -22 -24 C -10 -36, -4 -10, -14 14' : 'M 22 -24 C 10 -36, 4 -10, 14 14'}" fill="none" stroke="${lt.keyColor}" stroke-width="3" stroke-linecap="round" opacity="0.75" />
                </g>

                ${otsLayer}
            </g>

            <!-- Règle des tiers discrète -->
            <g stroke="rgba(255,255,255,0.09)" stroke-width="1" stroke-dasharray="3,4">
                <line x1="213" y1="0" x2="213" y2="360" />
                <line x1="426" y1="0" x2="426" y2="360" />
                <line x1="0" y1="120" x2="640" y2="120" />
                <line x1="0" y1="240" x2="640" y2="240" />
            </g>

            <!-- Masque ratio cinéma -->
            ${barH ? `<rect x="0" y="0" width="640" height="${barH}" fill="#040507" /><rect x="0" y="${360 - barH}" width="640" height="${barH}" fill="#040507" />` : ''}
            ${sideBarW ? `<rect x="0" y="0" width="${sideBarW}" height="360" fill="#040507" /><rect x="${640 - sideBarW}" y="0" width="${sideBarW}" height="360" fill="#040507" />` : ''}

            <!-- HUD Viseur Caméra -->
            <g fill="#e2e8f0" font-family="ui-monospace, Menlo, monospace" font-size="10.5" opacity="0.88">
                <text x="16" y="${barH ? 20 : 22}">REC ● ${cfg.lens} • ${cfg.ratio} • ${escapeHtml(lt.label)}</text>
                <text x="16" y="${barH ? 348 : 346}" fill="#94a3b8">${headingTxt}</text>
                <text x="624" y="${barH ? 20 : 22}" text-anchor="end" fill="${lt.keyColor}">${escapeHtml(sh.label.split('(')[0].trim())}</text>
            </g>
            ${motionBadge}
        </svg>`;
    }

    function dcBuildPrompts(scene, stepId, cfg, lang, engine) {
        const lt = DC_LIGHTING_SETUPS.find(x => x.id === cfg.light) || DC_LIGHTING_SETUPS[0];
        const sh = DC_SHOT_SIZES.find(x => x.id === cfg.shot) || DC_SHOT_SIZES[1];
        const an = DC_CAMERA_ANGLES.find(x => x.id === cfg.angle) || DC_CAMERA_ANGLES[0];
        const mo = DC_CAMERA_MOTIONS.find(x => x.id === cfg.motion) || DC_CAMERA_MOTIONS[0];
        const ln = DC_LENSES.find(x => x.id === cfg.lens) || DC_LENSES[1];

        const genreProf = (typeof GENRE_PROFILES !== 'undefined' && GENRE_PROFILES[appState.genre]) || {};
        const chars = (scene && scene.characterIds ? scene.characterIds : [])
            .map(id => (appState.characters || []).find(c => c.id === id))
            .filter(Boolean);
        const loc = (scene && scene.locationId)
            ? (appState.locations || []).find(l => String(l.id) === String(scene.locationId))
            : null;

        const charDescFr = chars.length
            ? chars.map(c => `${c.name}${c.appearance ? ` (${c.appearance.slice(0, 110)})` : ''}`).join(' et ')
            : 'le protagoniste';
        const charDescEn = chars.length
            ? chars.map(c => `${c.name}${c.appearance ? ` (${c.appearance.slice(0, 110)})` : ''}`).join(' and ')
            : 'the protagonist';

        const decorTxt = loc
            ? `${loc.name}${loc.description ? ', ' + loc.description.slice(0, 120) : ''}${loc.atmosphere ? ', ambiance ' + loc.atmosphere.slice(0, 80) : ''}`
            : ((scene && scene.heading) || 'décor cinématographique');

        const actionTxt = (scene && scene.synopsis) ? scene.synopsis.trim()
            : ((scene && scene.conflict) || (lang === 'en' ? 'tense dramatic moment' : 'moment dramatique tendu'));
        const soundTxt = (scene && scene.soundAmbience) ? scene.soundAmbience.trim()
            : (lang === 'en' ? 'immersive cinematic atmosphere, subtle breathing, realistic room tone' : 'ambiance cinématographique immersive, respiration, bruits de décor réalistes');
        const styleGlobal = (appState.aiStyle || genreProf.aiStyle || 'cinematic film still, 35mm film grain, rich textures')
            .replace(/--ar\s+\S+/gi, '')
            .replace(/\s{2,}/g, ' ')
            .trim();

        const arFlag = engine === 'midjourney' ? ` --ar ${cfg.ratio === '2.39:1' ? '21:9' : cfg.ratio} --style raw --v 6.1` : ` (format ${cfg.ratio})`;

        let imagePrompt = '';
        let videoPrompt = '';
        let sfxPrompt = '';
        if (lang === 'en') {
            imagePrompt = `Cinematic film still, ${sh.en}, ${an.en}, shot on ${ln.en}. Subject: ${charDescEn}. Setting: ${decorTxt}. Action: ${actionTxt}. Lighting: ${lt.promptEn}. Style: ${styleGlobal}, photorealistic, sharp focus, depth of field.${arFlag}`;
            videoPrompt = `[${cfg.ratio} Cinema Shot — ${engine === 'kling' ? 'Kling / Runway' : 'Google Vids / Veo'}]\nCamera: ${sh.en}, ${an.en}, ${mo.en} (${ln.en}).\nLighting & Color: ${lt.promptEn}.\nSubject & Scene: ${charDescEn} in ${decorTxt}.\nMotion (0-5s): ${actionTxt}. Subtle natural facial micro-expressions, realistic cloth & environment physics, consistent character design, cinematic 24fps.`;
            sfxPrompt = `Cinematic film soundscape for ${decorTxt}: ${soundTxt}. Subtle spatial room tone, realistic foley, dramatic atmosphere, high-fidelity stereo audio.`;
        } else {
            imagePrompt = `Image de film cinéma photoréaliste, ${sh.label}, ${an.label}, objectif ${ln.label}. Personnages : ${charDescFr}. Décor : ${decorTxt}. Action visible : ${actionTxt}. Lumière : ${lt.promptFr}. Esthétique : ${styleGlobal}, texture pellicule 35mm, profondeur de champ cinéma.${arFlag}`;
            videoPrompt = `[Plan Vidéo ${cfg.ratio} — ${engine === 'kling' ? 'Kling / Runway' : 'Google Vids / Veo'}]\nCaméra : ${sh.label}, ${an.label}, ${mo.label} (${ln.label}).\nLumière & Ambiance : ${lt.promptFr}.\nMise en scène : ${charDescFr} dans ${decorTxt}.\nMouvement (0–5s) : ${actionTxt}. Micro-expressions réalistes, mouvement fluide 24 i/s, cohérence stricte des personnages et du décor.`;
            sfxPrompt = `Paysage sonore cinéma pour ${decorTxt} : ${soundTxt}. Acoustique réaliste du lieu, bruitages synchrones subtils, tension atmosphérique haute fidélité.`;
        }

        const voicePrompt = (scene && scene.dialogue && scene.dialogue.trim())
            ? scene.dialogue.trim()
            : `(Aucun dialogue rédigé sur cette scène — idéal pour une scène visuelle muette portée par l'ambiance sonore.)`;

        return { imagePrompt, videoPrompt, sfxPrompt, voicePrompt };
    }

    function renderDirectorCopilot() {
        const bar = document.getElementById('dcSceneBar');
        const body = document.getElementById('dcBody');
        const foot = document.getElementById('dcFoot');
        if (!bar || !body || !foot) return;

        ['visual', 'prompts', 'story'].forEach(t => {
            const b = document.getElementById('dcTab_' + t);
            if (b) b.classList.toggle('active', dcState.tab === t);
        });

        const all = dcGetAllScenes();
        const entry = dcGetActiveSceneEntry();
        const scene = entry ? entry.scene : null;
        if (entry) {
            dcState.stepId = entry.stepId;
            dcState.sceneId = entry.scene.id;
        }

        bar.innerHTML = all.length === 0
            ? `<span style="font-size:0.82rem; color:var(--text-muted);">Aucune scène dans votre scénario pour le moment.</span>
               <button type="button" class="btn" onclick="closeDirectorCopilotModal(); openSceneStudioModal(1);">✨ Créer votre 1re scène (12 modèles)</button>`
            : `<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                   <span style="font-size:0.75rem; font-weight:700; color:var(--text-muted);">🎬 Scène active :</span>
                   <select onchange="dcSelectSceneByKey(this.value)">
                       ${all.map((it, idx) => `<option value="${it.stepId}::${it.scene.id}" ${String(it.scene.id) === String(scene.id) ? 'selected' : ''}>#${idx + 1} (${escapeHtml(it.stepLabel)}) — ${escapeHtml((it.scene.heading || 'Sans titre').slice(0, 42))}</option>`).join('')}
                   </select>
               </div>
               <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                   <button type="button" class="btn-mini ${dcState.lang === 'fr' ? 'active' : ''}" style="${dcState.lang === 'fr' ? 'border-color:var(--ui-accent-border); color:var(--ui-accent-text);' : ''}" onclick="dcSetField('lang', 'fr')">🇫🇷 FR</button>
                   <button type="button" class="btn-mini ${dcState.lang === 'en' ? 'active' : ''}" style="${dcState.lang === 'en' ? 'border-color:var(--ui-accent-border); color:var(--ui-accent-text);' : ''}" onclick="dcSetField('lang', 'en')">🇬🇧 EN</button>
                   <select style="width:auto; padding:4px 8px !important; font-size:0.75rem !important;" onchange="dcSetField('ratio', this.value)" title="Format d'image cinéma">
                       <option value="2.39:1" ${dcState.ratio === '2.39:1' ? 'selected' : ''}>🎬 2.39:1 Scope</option>
                       <option value="16:9" ${dcState.ratio === '16:9' ? 'selected' : ''}>📺 16:9 Cinéma</option>
                       <option value="9:16" ${dcState.ratio === '9:16' ? 'selected' : ''}>📱 9:16 Vertical</option>
                   </select>
               </div>`;

        if (!scene) {
            body.innerHTML = `<div style="text-align:center; padding:48px 20px; color:var(--text-muted);">
                <div style="font-size:2.2rem; margin-bottom:10px;">🎬</div>
                <p>Créez une première scène pour utiliser le Copilote Réalisateur (Plan, Lumière, Caméra, Prompts &amp; Aide au scénario).</p>
            </div>`;
            foot.innerHTML = `<button type="button" class="btn btn-secondary" onclick="closeDirectorCopilotModal()">Fermer</button>`;
            return;
        }

        if (dcState.tab === 'visual') {
            const lt = DC_LIGHTING_SETUPS.find(x => x.id === dcState.light) || DC_LIGHTING_SETUPS[0];
            const sh = DC_SHOT_SIZES.find(x => x.id === dcState.shot) || DC_SHOT_SIZES[1];
            const an = DC_CAMERA_ANGLES.find(x => x.id === dcState.angle) || DC_CAMERA_ANGLES[0];
            const mo = DC_CAMERA_MOTIONS.find(x => x.id === dcState.motion) || DC_CAMERA_MOTIONS[0];

            body.innerHTML = `
                <div style="margin-bottom:12px;">
                    <div class="dc-panel-title" style="margin-bottom:6px;"><span>⚡ Presets d'intention (1 clic règle Plan + Angle + Mouvement + Lumière)</span></div>
                    <div class="dc-preset-strip">
                        ${DC_INTENT_PRESETS.map(pr => `<button type="button" class="dc-preset-btn" onclick="dcApplyIntentPreset('${pr.id}')">${pr.label}</button>`).join('')}
                    </div>
                </div>
                <div class="dc-grid-2">
                    <div class="dc-panel">
                        <div class="dc-panel-title"><span>Aperçu Mise en Scène (${dcState.ratio})</span><span>${dcState.lens}</span></div>
                        <div class="dc-stage-preview">${dcBuildPreviewSVG(dcState, scene)}</div>
                        <div class="dc-stage-badges">
                            <span class="dc-badge is-accent">${lt.icon} ${escapeHtml(lt.label)}</span>
                            <span class="dc-badge">🎥 ${escapeHtml(sh.label.split('(')[0].trim())}</span>
                            <span class="dc-badge">📐 ${escapeHtml(an.label.split('(')[0].trim())}</span>
                            <span class="dc-badge">🎞️ ${escapeHtml(mo.label.split('(')[0].trim())}</span>
                        </div>
                        <div class="dc-cam-grid">
                            <div>
                                <label>Valeur de plan</label>
                                <select onchange="dcSetField('shot', this.value)">
                                    ${DC_SHOT_SIZES.map(s => `<option value="${s.id}" ${dcState.shot === s.id ? 'selected' : ''}>${escapeHtml(s.label)}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label>Angle de caméra</label>
                                <select onchange="dcSetField('angle', this.value)">
                                    ${DC_CAMERA_ANGLES.map(a => `<option value="${a.id}" ${dcState.angle === a.id ? 'selected' : ''}>${escapeHtml(a.label)}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label>Mouvement caméra</label>
                                <select onchange="dcSetField('motion', this.value)">
                                    ${DC_CAMERA_MOTIONS.map(m => `<option value="${m.id}" ${dcState.motion === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
                                </select>
                            </div>
                            <div>
                                <label>Optique / Focale</label>
                                <select onchange="dcSetField('lens', this.value)">
                                    ${DC_LENSES.map(l => `<option value="${l.id}" ${dcState.lens === l.id ? 'selected' : ''}>${escapeHtml(l.label)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div class="dc-panel">
                        <div class="dc-panel-title"><span>💡 Direction Photo — 8 Setups Lumière</span><span>${lt.icon} ${escapeHtml(lt.label)}</span></div>
                        <div class="dc-light-grid">
                            ${DC_LIGHTING_SETUPS.map(l => `
                                <button type="button" class="dc-light-card ${dcState.light === l.id ? 'active' : ''}" onclick="dcSetField('light', '${l.id}')">
                                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                                        <span class="dc-light-name">${l.icon} ${escapeHtml(l.label)}</span>
                                        <span class="dc-light-swatches">${l.swatches.map(c => `<span style="background:${c};"></span>`).join('')}</span>
                                    </div>
                                    <span class="dc-light-sub">${escapeHtml(l.sub)}</span>
                                </button>
                            `).join('')}
                        </div>
                        <div style="padding-top:6px; border-top:1px solid var(--ui-hairline); display:flex; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="btn-mini" style="flex:1;" onclick="dcAutoGenerateThreeShots()" title="Génère automatiquement 3 plans complémentaires (1A Établissement, 1B Conflit, 1C Détail/Réaction) dans le Studio Multi-Plans">🎞️ Auto-découper en 3 plans (A/B/C)</button>
                            <button type="button" class="btn-mini" onclick="setDirectorCopilotTab('prompts')">✨ Voir les prompts générés →</button>
                        </div>
                    </div>
                </div>
            `;

            foot.innerHTML = `
                <span style="font-size:0.76rem; color:var(--text-muted);">Enregistre le setup Caméra + Lumière sur la scène et met à jour ses prompts IA.</span>
                <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-secondary" onclick="closeDirectorCopilotModal()">Fermer</button>
                    <button type="button" class="btn" onclick="dcSaveSetupAndPromptsToScene()">💾 Appliquer à la scène</button>
                </div>
            `;
            return;
        }

        if (dcState.tab === 'prompts') {
            const pr = dcBuildPrompts(scene, dcState.stepId, dcState, dcState.lang, dcState.engine);
            body.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
                    <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                        <span style="font-size:0.76rem; color:var(--text-muted); font-weight:600;">Moteur cible :</span>
                        <button type="button" class="dc-preset-btn ${dcState.engine === 'banana' ? 'active' : ''}" onclick="dcSetField('engine', 'banana')">🍌 Nano Banana / Veo</button>
                        <button type="button" class="dc-preset-btn ${dcState.engine === 'midjourney' ? 'active' : ''}" onclick="dcSetField('engine', 'midjourney')">🎨 Midjourney v6</button>
                        <button type="button" class="dc-preset-btn ${dcState.engine === 'kling' ? 'active' : ''}" onclick="dcSetField('engine', 'kling')">🎬 Flux / Kling / Runway</button>
                    </div>
                    <button type="button" class="btn-mini" onclick="dcCopyAllPromptsPack()">📦 Copier tout le pack (4 prompts)</button>
                </div>

                <div class="dc-prompts-grid">
                    <div class="dc-prompt-card">
                        <div class="dc-panel-title">
                            <span>🖼️ Prompt Image Cinéma</span>
                            <button type="button" class="btn-mini" onclick="dcCopySinglePrompt('dcOutImg', 'Prompt Image')">📋 Copier</button>
                        </div>
                        <textarea id="dcOutImg">${escapeHtml(pr.imagePrompt)}</textarea>
                    </div>

                    <div class="dc-prompt-card">
                        <div class="dc-panel-title">
                            <span>🎬 Prompt Vidéo &amp; Mouvement</span>
                            <button type="button" class="btn-mini" onclick="dcCopySinglePrompt('dcOutVid', 'Prompt Vidéo')">📋 Copier</button>
                        </div>
                        <textarea id="dcOutVid">${escapeHtml(pr.videoPrompt)}</textarea>
                    </div>

                    <div class="dc-prompt-card">
                        <div class="dc-panel-title">
                            <span>🎧 Prompt Ambiance Sonore / SFX</span>
                            <button type="button" class="btn-mini" onclick="dcCopySinglePrompt('dcOutSfx', 'Prompt Son')">📋 Copier</button>
                        </div>
                        <textarea id="dcOutSfx">${escapeHtml(pr.sfxPrompt)}</textarea>
                    </div>

                    <div class="dc-prompt-card">
                        <div class="dc-panel-title">
                            <span>🗣️ Script Voix / ElevenLabs</span>
                            <button type="button" class="btn-mini" onclick="dcCopySinglePrompt('dcOutVoice', 'Script Voix')">📋 Copier</button>
                        </div>
                        <textarea id="dcOutVoice">${escapeHtml(pr.voicePrompt)}</textarea>
                    </div>
                </div>
            `;

            foot.innerHTML = `
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="btn-mini" onclick="setDirectorCopilotTab('visual')">← Ajuster Plan &amp; Lumière</button>
                </div>
                <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-secondary" onclick="closeDirectorCopilotModal()">Fermer</button>
                    <button type="button" class="btn" onclick="dcSavePromptsFromTextareas()">💾 Enregistrer sur la scène</button>
                </div>
            `;
            return;
        }

        // Onglet 3 : Aide au Scénario
        const qual = (typeof analyzeSceneQuality === 'function') ? analyzeSceneQuality(scene) : { score: 0, grade: '', tips: [] };
        const plur = (typeof analyzeScenesPlurality === 'function') ? analyzeScenesPlurality() : { missingTypes: [] };
        const chars = (appState.characters || []);
        const presentChars = (scene.characterIds || []).map(id => chars.find(c => c.id === id)).filter(Boolean);
        const c1 = presentChars[0] || chars[0] || { name: 'Le Héros' };
        const c2 = presentChars[1] || chars.find(c => c.id !== c1.id) || { name: 'L’Adversaire' };
        const n1 = String(c1.name || 'Le Héros').split(' ')[0];
        const n2 = String(c2.name || 'L’Adversaire').split(' ')[0];
        const items = appState.items || [];
        const facts = appState.canonFacts || [];
        const itm = items.length ? items[dcState.ideaSeed % items.length].name.split('(')[0].trim() : 'un objet compromettant';
        const fct = facts.length ? facts[dcState.ideaSeed % facts.length].title : 'un secret enfoui';

        const twistIdeas = [
            `Un imprévu physique coupe l'élan de ${n1} : ${itm} lui échappe au pire moment et tombe à portée de ${n2}.`,
            `${n2} révèle soudain qu'il connaît déjà « ${fct} » — obligeant ${n1} à changer immédiatement de stratégie.`,
            `Un détail sonore ou visuel hors-champ annonce l'arrivée imminente d'un tiers : ${n1} n'a plus que 30 secondes pour conclure.`
        ];
        const subtextLines = [
            `${n1.toUpperCase()}\n(calme apparent)\nTu es sûr que c'est vraiment pour moi que tu fais ça ?\n\n${n2.toUpperCase()}\n(évitant son regard)\nCertaines portes ne s'ouvrent qu'une seule fois.`,
            `${n2.toUpperCase()}\n(ironique)\nTu as toujours cru qu'il suffisait d'avoir raison.\n\n${n1.toUpperCase()}\nNon. J'ai juste cru que tu étais de mon côté.`,
            `${n1.toUpperCase()}\n(à voix basse)\nDis-moi la vérité avant qu'il ne soit trop tard.\n\n${n2.toUpperCase()}\nLa vérité ne te protégera pas de ce qui arrive.`
        ];
        const nextStepId = Math.min(12, (dcState.stepId || 1) + (dcState.stepId < 12 ? 1 : 0));
        const nextStepObj = (HERO_STEPS || []).find(s => s.id === nextStepId) || { id: nextStepId, title: `Étape ${nextStepId}`, desc: '' };
        const missing1 = (plur.missingTypes && plur.missingTypes[0]) || { id: 'silent_visual', icon: '👁️', label: 'Scène visuelle muette' };
        const missing2 = (plur.missingTypes && plur.missingTypes[1]) || { id: 'confrontation', icon: '⚔️', label: 'Confrontation / Duel' };

        window._dcTwistIdeas = twistIdeas;
        window._dcSubtextLines = subtextLines;

        body.innerHTML = `
            <div class="dc-grid-2">
                <div class="dc-panel">
                    <div class="dc-panel-title">
                        <span>⚡ Rebonds &amp; Sous-texte (1 clic pour insérer)</span>
                        <button type="button" class="btn-mini" onclick="dcShuffleIdeas()">🎲 Nouvelles pistes</button>
                    </div>
                    <div class="dc-idea-list">
                        ${twistIdeas.map((txt, idx) => `
                            <div class="dc-idea-card">
                                <p>${escapeHtml(txt)}</p>
                                <div><button type="button" class="btn-mini" onclick="dcInsertActionIdea(${idx})">+ Insérer dans l'action</button></div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="dc-panel-title" style="margin-top:4px;"><span>💬 Répliques à fort sous-texte</span></div>
                    <div class="dc-idea-list">
                        ${subtextLines.map((txt, idx) => `
                            <div class="dc-idea-card">
                                <p style="white-space:pre-line; font-family:Georgia,serif; font-size:0.79rem;">${escapeHtml(txt)}</p>
                                <div><button type="button" class="btn-mini" onclick="dcInsertDialogueIdea(${idx})">+ Ajouter au dialogue</button></div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="dc-panel">
                    <div class="dc-panel-title">
                        <span>🩺 Diagnostic express</span>
                        <span class="dc-badge is-accent">${qual.score}/100 • ${escapeHtml(qual.grade)}</span>
                    </div>
                    ${qual.tips.length
                        ? `<div class="ws-qual-tips">${qual.tips.slice(0, 3).map(t => `<div class="ws-qual-tip-item"><span>•</span><span>${escapeHtml(t)}</span></div>`).join('')}</div>`
                        : `<div style="font-size:0.8rem; color:#6ee7b7;">✅ Cette scène coche déjà tous les fondamentaux dramatiques.</div>`}

                    <div class="dc-panel-title" style="margin-top:8px;"><span>➡️ Scène suivante recommandée (Voyage du Héros + Pluralité)</span></div>
                    <div class="dc-idea-list">
                        <div class="dc-idea-card">
                            <p><strong>Étape ${nextStepObj.id} — ${escapeHtml(nextStepObj.title.replace(/^\d+\.\s*/, ''))}</strong><br><span style="color:var(--text-muted); font-size:0.76rem;">Contrastez avec un registre encore absent : ${missing1.icon} <strong>${escapeHtml(missing1.label)}</strong>.</span></p>
                            <div><button type="button" class="btn-mini" onclick="closeDirectorCopilotModal(); openSceneStudioModal(${nextStepObj.id}, '${missing1.id}');">🎬 Créer cette scène suivante →</button></div>
                        </div>
                        <div class="dc-idea-card">
                            <p><strong>Alternative de rythme</strong><br><span style="color:var(--text-muted); font-size:0.76rem;">Relancez la dynamique avec ${missing2.icon} <strong>${escapeHtml(missing2.label)}</strong> sur l'étape active (${dcState.stepId || 1}).</span></p>
                            <div><button type="button" class="btn-mini" onclick="closeDirectorCopilotModal(); openSceneStudioModal(${dcState.stepId || 1}, '${missing2.id}');">✨ Ouvrir en Studio Scène →</button></div>
                        </div>
                    </div>

                    <div class="dc-panel-title" style="margin-top:8px;">
                        <span>✨ Coach Scénario Gemini IA</span>
                        <button type="button" class="btn-mini" id="dcGeminiCoachBtn" onclick="dcRunGeminiStoryCoach()">✨ Analyser cette scène</button>
                    </div>
                    <div id="dcGeminiCoachOut" style="font-size:0.79rem; color:var(--text-muted); line-height:1.48; white-space:pre-line; background:var(--bg-panel); border:1px solid var(--ui-hairline); border-radius:6px; padding:9px 10px;">
                        ${dcState.geminiFeedback ? escapeHtml(dcState.geminiFeedback) : "Cliquez sur « ✨ Analyser cette scène » pour obtenir 3 conseils sur mesure de script doctor (si votre clé API Gemini est configurée)."}
                    </div>
                </div>
            </div>
        `;

        foot.innerHTML = `
            <button type="button" class="btn-mini" onclick="closeDirectorCopilotModal(); openSceneStudioModal(${dcState.stepId}, null, ${scene.id});">✨ Muscler via Studio Scène</button>
            <button type="button" class="btn btn-secondary" onclick="closeDirectorCopilotModal()">Fermer</button>
        `;
    }

    // --- ACTIONS PUBLIQUES ---
    window.openDirectorCopilotModal = function (tab = 'visual', stepId = null, sceneId = null) {
        dcState.tab = ['visual', 'prompts', 'story'].includes(tab) ? tab : 'visual';
        if (sceneId) {
            dcState.sceneId = sceneId;
            if (typeof stepId === 'number') dcState.stepId = stepId;
        } else {
            dcState.sceneId = (typeof wsActiveSceneId !== 'undefined' && wsActiveSceneId) ? wsActiveSceneId : null;
        }
        const entry = dcGetActiveSceneEntry();
        if (entry) dcLoadConfigFromScene(entry.scene);
        dcState.geminiFeedback = '';
        renderDirectorCopilot();
        const m = document.getElementById('directorCopilotModal');
        if (m) m.classList.remove('hidden');
    };

    window.closeDirectorCopilotModal = function () {
        const m = document.getElementById('directorCopilotModal');
        if (m) m.classList.add('hidden');
    };

    window.setDirectorCopilotTab = function (tab) {
        dcState.tab = tab;
        renderDirectorCopilot();
    };

    window.dcSelectSceneByKey = function (key) {
        const [st, scId] = String(key || '').split('::');
        dcState.stepId = parseInt(st, 10) || 0;
        dcState.sceneId = scId;
        const entry = dcGetActiveSceneEntry();
        if (entry) dcLoadConfigFromScene(entry.scene);
        dcState.geminiFeedback = '';
        renderDirectorCopilot();
    };

    window.dcSetField = function (field, value) {
        dcState[field] = value;
        renderDirectorCopilot();
    };

    window.dcApplyIntentPreset = function (presetId) {
        const pr = DC_INTENT_PRESETS.find(x => x.id === presetId);
        if (!pr) return;
        dcState.light = pr.light;
        dcState.shot = pr.shot;
        dcState.angle = pr.angle;
        dcState.motion = pr.motion;
        dcState.lens = pr.lens;
        dcState.ratio = pr.ratio;
        renderDirectorCopilot();
        showToast(`🎥 Preset « ${pr.label} » appliqué !`);
    };

    window.dcSaveSetupAndPromptsToScene = function () {
        const entry = dcGetActiveSceneEntry();
        if (!entry) return;
        const sc = entry.scene;
        sc.cinematography = {
            light: dcState.light,
            shot: dcState.shot,
            angle: dcState.angle,
            motion: dcState.motion,
            lens: dcState.lens,
            ratio: dcState.ratio
        };
        const pr = dcBuildPrompts(sc, entry.stepId, dcState, dcState.lang, dcState.engine);
        sc.imagePrompt = pr.imagePrompt;
        sc.videoPrompt = pr.videoPrompt;
        saveData();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        if (typeof renderScenes === 'function') renderScenes();
        showToast("💾 Setup Caméra/Lumière et prompts enregistrés sur la scène !");
    };

    window.dcSavePromptsFromTextareas = function () {
        const entry = dcGetActiveSceneEntry();
        if (!entry) return;
        const sc = entry.scene;
        const imgEl = document.getElementById('dcOutImg');
        const vidEl = document.getElementById('dcOutVid');
        const sfxEl = document.getElementById('dcOutSfx');
        if (imgEl) sc.imagePrompt = imgEl.value.trim();
        if (vidEl) sc.videoPrompt = vidEl.value.trim();
        if (sfxEl && !sc.soundAmbience) sc.soundAmbience = sfxEl.value.trim().slice(0, 140);
        sc.cinematography = {
            light: dcState.light, shot: dcState.shot, angle: dcState.angle,
            motion: dcState.motion, lens: dcState.lens, ratio: dcState.ratio
        };
        saveData();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        if (typeof renderScenes === 'function') renderScenes();
        showToast("💾 Prompts enregistrés sur la scène !");
    };

    window.dcCopySinglePrompt = function (elId, label) {
        const el = document.getElementById(elId);
        if (!el) return;
        if (typeof copyTextToClipboard === 'function') copyTextToClipboard(el.value, label);
        else navigator.clipboard?.writeText(el.value);
    };

    window.dcCopyAllPromptsPack = function () {
        const img = document.getElementById('dcOutImg')?.value || '';
        const vid = document.getElementById('dcOutVid')?.value || '';
        const sfx = document.getElementById('dcOutSfx')?.value || '';
        const vox = document.getElementById('dcOutVoice')?.value || '';
        const pack = `=== IMAGE ===\n${img}\n\n=== VIDÉO ===\n${vid}\n\n=== SON / SFX ===\n${sfx}\n\n=== VOIX / DIALOGUE ===\n${vox}`;
        if (typeof copyTextToClipboard === 'function') copyTextToClipboard(pack, 'Pack 4 Prompts');
        else navigator.clipboard?.writeText(pack);
    };

    window.dcAutoGenerateThreeShots = function () {
        const entry = dcGetActiveSceneEntry();
        if (!entry) return;
        const sc = entry.scene;
        const lt = DC_LIGHTING_SETUPS.find(x => x.id === dcState.light) || DC_LIGHTING_SETUPS[0];
        const sh = DC_SHOT_SIZES.find(x => x.id === dcState.shot) || DC_SHOT_SIZES[1];
        const mo = DC_CAMERA_MOTIONS.find(x => x.id === dcState.motion) || DC_CAMERA_MOTIONS[0];

        const baseDur = Math.max(4, Math.round((Number(sc.durationSec) || 18) / 3));
        sc.shots = [
            {
                code: '1A',
                shotLabelFr: "Plan d'ensemble",
                motionLabelFr: 'Travelling lent',
                focal: '24mm',
                durationSec: baseDur,
                note: `Ouverture & géographie du décor — Lumière : ${lt.label}.`,
                image: sc.image || ''
            },
            {
                code: '1B',
                shotLabelFr: sh.label.split('(')[0].trim(),
                motionLabelFr: mo.label.split('(')[0].trim(),
                focal: dcState.lens,
                durationSec: baseDur + 2,
                note: `Cœur de l'action / conflit : ${(sc.conflict || sc.synopsis || 'Tension principale').slice(0, 90)}`,
                image: sc.image || ''
            },
            {
                code: '1C',
                shotLabelFr: 'Gros plan',
                motionLabelFr: 'Plan fixe',
                focal: '85mm',
                durationSec: Math.max(3, baseDur - 1),
                note: `Réaction émotionnelle ou détail clé en ${lt.label}.`,
                image: ''
            }
        ];
        sc.cinematography = {
            light: dcState.light, shot: dcState.shot, angle: dcState.angle,
            motion: dcState.motion, lens: dcState.lens, ratio: dcState.ratio
        };
        saveData();
        showToast("🎞️ 3 plans cinéma (1A, 1B, 1C) générés dans Multi-Plans !");
    };

    window.dcShuffleIdeas = function () {
        dcState.ideaSeed += 1;
        renderDirectorCopilot();
    };

    window.dcInsertActionIdea = function (idx) {
        const entry = dcGetActiveSceneEntry();
        const txt = (window._dcTwistIdeas || [])[idx];
        if (!entry || !txt) return;
        const sc = entry.scene;
        sc.synopsis = sc.synopsis ? `${sc.synopsis.trim()}\n\n${txt}` : txt;
        saveData();
        if (typeof renderWsScriptSheet === 'function') renderWsScriptSheet();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        if (typeof renderScenes === 'function') renderScenes();
        showToast("⚡ Rebond inséré dans l'action de la scène !");
    };

    window.dcInsertDialogueIdea = function (idx) {
        const entry = dcGetActiveSceneEntry();
        const txt = (window._dcSubtextLines || [])[idx];
        if (!entry || !txt) return;
        const sc = entry.scene;
        sc.dialogue = sc.dialogue ? `${sc.dialogue.trim()}\n\n${txt}` : txt;
        saveData();
        if (typeof renderWsScriptSheet === 'function') renderWsScriptSheet();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        if (typeof renderScenes === 'function') renderScenes();
        showToast("💬 Réplique à sous-texte ajoutée au dialogue !");
    };

    window.dcRunGeminiStoryCoach = async function () {
        const entry = dcGetActiveSceneEntry();
        if (!entry) return;
        if (typeof getGeminiKey !== 'function' || !getGeminiKey()) {
            showToast("⚙️ Ajoutez votre clé API Gemini (Studios › APIs IA) pour activer le Coach IA — les outils hors-ligne restent disponibles !", 4500);
            return;
        }
        const btn = document.getElementById('dcGeminiCoachBtn');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Analyse…'; }
        try {
            const sc = entry.scene;
            const p = `Tu es script doctor et réalisateur cinéma. Analyse brièvement cette scène et donne 3 conseils concrets (1. Enjeu/Tension, 2. Mise en scène/Lumière, 3. Sous-texte) en français concis :\nIntitulé: ${sc.heading}\nConflit: ${sc.conflict || '(non défini)'}\nAction: ${sc.synopsis || '(vide)'}\nDialogue: ${sc.dialogue || '(muet)'}`;
            const res = await callGeminiText(p);
            dcState.geminiFeedback = res || "Aucune réponse reçue.";
            renderDirectorCopilot();
        } catch (e) {
            showToast("⚠️ Erreur Gemini : " + (e.message || e));
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '✨ Analyser cette scène'; }
        }
    };

    window.dcQuickCopyScenePrompt = function (kind) {
        const entry = dcGetActiveSceneEntry();
        if (!entry) return;
        dcLoadConfigFromScene(entry.scene);
        const pr = dcBuildPrompts(entry.scene, entry.stepId, dcState, dcState.lang, dcState.engine);
        const text = kind === 'video' ? pr.videoPrompt : pr.imagePrompt;
        const label = kind === 'video' ? 'Prompt Vidéo' : 'Prompt Image';
        if (typeof copyTextToClipboard === 'function') copyTextToClipboard(text, label);
        else navigator.clipboard?.writeText(text);
    };

    // --- HOOK INSPECTEUR : MINI CARTE MISE EN SCÈNE & PROMPTS 1-CLIC ---
    if (typeof renderWsInspector === 'function') {
        const _origInspV145 = renderWsInspector;
        renderWsInspector = function () {
            _origInspV145.apply(this, arguments);
            const body = document.getElementById('wsInspectorBody');
            if (!body || typeof wsFindScene !== 'function') return;
            const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
            if (!sc) return;

            const c = sc.cinematography || {};
            const lt = DC_LIGHTING_SETUPS.find(x => x.id === c.light);
            const sh = DC_SHOT_SIZES.find(x => x.id === c.shot);
            const mo = DC_CAMERA_MOTIONS.find(x => x.id === c.motion);

            const card = document.createElement('div');
            card.className = 'ws-insp-card';
            card.innerHTML = `
                <div class="ws-insp-title">
                    <span>🎥 Plan, Lumière &amp; Prompts</span>
                    <button type="button" class="btn-mini" onclick="openDirectorCopilotModal('visual', ${wsActiveStepId}, ${sc.id})">Ouvrir ↗</button>
                </div>
                <div class="ws-dc-mini-badges">
                    <span>${lt ? `${lt.icon} ${escapeHtml(lt.label)}` : '💡 Lumière auto'}</span>
                    <span>${sh ? `🎥 ${escapeHtml(sh.label.split('(')[0].trim())}` : '🎥 Plan auto'}</span>
                    ${c.lens ? `<span>📷 ${escapeHtml(c.lens)}</span>` : ''}
                    ${mo ? `<span>🎞️ ${escapeHtml(mo.label.split('(')[0].trim())}</span>` : ''}
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" class="btn-mini" style="flex:1;" onclick="dcQuickCopyScenePrompt('image')" title="Copier instantanément le prompt Image cinéma de cette scène">📋 Image</button>
                    <button type="button" class="btn-mini" style="flex:1;" onclick="dcQuickCopyScenePrompt('video')" title="Copier instantanément le prompt Vidéo cinéma de cette scène">📋 Vidéo</button>
                    <button type="button" class="btn-mini" style="flex:1;" onclick="openDirectorCopilotModal('story', ${wsActiveStepId}, ${sc.id})" title="Ouvrir l'Aide au Scénario sur cette scène">🧠 Aide</button>
                </div>
            `;
            // Insérer juste après la carte Qualité (2e position)
            if (body.children.length > 1) body.insertBefore(card, body.children[1]);
            else body.appendChild(card);
        };
        window.renderWsInspector = renderWsInspector;
    }

    // Raccourci clavier Ctrl+Shift+D + Palette Ctrl+K
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            openDirectorCopilotModal();
        } else if (e.key === 'Escape') {
            const m = document.getElementById('directorCopilotModal');
            if (m && !m.classList.contains('hidden')) closeDirectorCopilotModal();
        }
    });

    if (typeof buildCommandPaletteCatalog === 'function') {
        const _origCmdV145 = buildCommandPaletteCatalog;
        buildCommandPaletteCatalog = function () {
            const list = _origCmdV145.apply(this, arguments) || [];
            list.unshift(
                { group: '⚡ Actions & Vues', icon: '🎥', title: 'Copilote Réalisateur — Plan, Lumière & Caméra', sub: 'Ctrl+Shift+D', run: () => openDirectorCopilotModal('visual') },
                { group: '⚡ Actions & Vues', icon: '✨', title: 'Copilote Réalisateur — Prompts IA 1-Clic (FR/EN)', sub: 'Image / Vidéo / Son / Voix', run: () => openDirectorCopilotModal('prompts') },
                { group: '⚡ Actions & Vues', icon: '🧠', title: 'Copilote Réalisateur — Aide au Scénario & Rebonds', sub: 'Déblocage & Scène suivante', run: () => openDirectorCopilotModal('story') }
            );
            return list;
        };
        window.buildCommandPaletteCatalog = buildCommandPaletteCatalog;
    }
})();
