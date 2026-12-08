// HappyScenar — 04-characters-spstudio.js : Studio Personnages, Avatars, SP-Studio SVG, Prompts bilingues & Exemples d'Archétypes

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


    // =========================================================================
    // V33 : STUDIO PERSONNAGE ENRICHI & GÉNÉRATEUR D'AVATAR (BIBLIOTHÈQUES)
    // =========================================================================
    let csAvatarMode = 'live'; // 'live' | 'custom'
    let csCurrentAvatarUrl = '';
    let csDicebearSalt = 1;

    const AVATAR_PRESET_LIBRARY = [
        { label: "Détective Noir", bg: "#141923", ring: "#f59e0b", skin: "#e5b896", hair: "#1a1c22", hairStyle: "short", eyes: "#38bdf8", feature: "beard", clothes: "#1e293b" },
        { label: "Exploratrice SF", bg: "#0d1b2a", ring: "#38bdf8", skin: "#f6d7c3", hair: "#a84324", hairStyle: "bob", eyes: "#06b6d4", feature: "glasses", clothes: "#0e7490" },
        { label: "Sage / Mentor", bg: "#241d15", ring: "#d4af37", skin: "#d19f78", hair: "#d8dee9", hairStyle: "short", eyes: "#f59e0b", feature: "beard", clothes: "#4a3728" },
        { label: "Antagoniste", bg: "#260f14", ring: "#ef4444", skin: "#dce4ee", hair: "#1a1c22", hairStyle: "fringe", eyes: "#ef4444", feature: "scar", clothes: "#111318" },
        { label: "Héroïne Solaire", bg: "#1f1524", ring: "#f472b6", skin: "#a86f4c", hair: "#1a1c22", hairStyle: "curly", eyes: "#6b4423", feature: "earrings", clothes: "#831843" },
        { label: "Aventurier", bg: "#12211b", ring: "#10b981", skin: "#e5b896", hair: "#6d4327", hairStyle: "short", eyes: "#10b981", feature: "freckles", clothes: "#065f46" },
        { label: "Cyber Hacker", bg: "#161126", ring: "#a855f7", skin: "#f6d7c3", hair: "#8b5cf6", hairStyle: "fringe", eyes: "#06b6d4", feature: "sunglasses", clothes: "#312e81" },
        { label: "Pistolero", bg: "#231911", ring: "#e09f3e", skin: "#d19f78", hair: "#3b2416", hairStyle: "short", eyes: "#6b4423", feature: "scar", clothes: "#78350f" },
        { label: "Artiste Bohème", bg: "#1e1624", ring: "#c084fc", skin: "#f6d7c3", hair: "#d8b062", hairStyle: "long", eyes: "#10b981", feature: "glasses", clothes: "#6b21a8" },
        { label: "Androïde IA", bg: "#0e1726", ring: "#06b6d4", skin: "#94a3b8", hair: "#d8dee9", hairStyle: "bald", eyes: "#06b6d4", feature: "none", clothes: "#1e293b" },
        { label: "Stratège", bg: "#161c24", ring: "#94a3b8", skin: "#6b422d", hair: "#1a1c22", hairStyle: "bun", eyes: "#1e1b18", feature: "glasses", clothes: "#334155" },
        { label: "Rebelle", bg: "#261614", ring: "#fb923c", skin: "#a86f4c", hair: "#a84324", hairStyle: "curly", eyes: "#f59e0b", feature: "tattoo", clothes: "#451a03" }
    ];

    function buildComposableAvatarSVG(opts) {
        const bg = opts.bg || "#161b22";
        const ring = opts.ring || "#d4af37";
        const skin = opts.skin || "#e5b896";
        const hair = opts.hair || "#3b2416";
        const hairStyle = opts.hairStyle || "short";
        const eyes = opts.eyes || "#6b4423";
        const feature = opts.feature || "none";
        const clothes = opts.clothes || "#334155";
        const label = (opts.label || "").toUpperCase().slice(0, 18);

        let hairBack = "";
        let hairFront = "";
        if (hairStyle === "long") {
            hairBack = `<path d='M86,120 Q80,210 95,255 L205,255 Q220,210 214,120 Q208,62 150,62 Q92,62 86,120 Z' fill='${hair}'/>`;
            hairFront = `<path d='M98,125 Q125,78 150,92 Q175,78 202,125 Q196,80 150,74 Q104,80 98,125 Z' fill='${hair}'/>`;
        } else if (hairStyle === "curly") {
            hairBack = `<circle cx='110' cy='105' r='34' fill='${hair}'/><circle cx='190' cy='105' r='34' fill='${hair}'/><circle cx='150' cy='82' r='38' fill='${hair}'/><circle cx='98' cy='140' r='26' fill='${hair}'/><circle cx='202' cy='140' r='26' fill='${hair}'/>`;
            hairFront = `<path d='M105,112 Q150,76 195,112 Q175,86 150,92 Q125,86 105,112 Z' fill='${hair}'/>`;
        } else if (hairStyle === "bob") {
            hairBack = `<path d='M90,125 Q88,185 104,198 L196,198 Q212,185 210,125 Q204,68 150,68 Q96,68 90,125 Z' fill='${hair}'/>`;
            hairFront = `<path d='M100,118 Q150,84 200,118 Q192,78 150,74 Q108,78 100,118 Z' fill='${hair}'/>`;
        } else if (hairStyle === "bun") {
            hairBack = `<circle cx='150' cy='60' r='24' fill='${hair}'/><path d='M100,125 Q102,72 150,72 Q198,72 200,125 Z' fill='${hair}'/>`;
            hairFront = `<path d='M104,118 Q150,86 196,118 Q186,80 150,78 Q114,80 104,118 Z' fill='${hair}'/>`;
        } else if (hairStyle === "fringe") {
            hairBack = `<path d='M92,130 Q92,72 150,70 Q208,72 208,130 L198,175 L102,175 Z' fill='${hair}'/>`;
            hairFront = `<path d='M100,115 Q138,80 198,125 Q186,78 150,76 Q110,78 100,115 Z' fill='${hair}'/>`;
        } else if (hairStyle === "short") {
            hairFront = `<path d='M102,126 Q104,74 150,72 Q196,74 198,126 Q188,96 150,96 Q112,96 102,126 Z' fill='${hair}'/>`;
        }

        let featureSvg = "";
        if (feature === "glasses") {
            featureSvg = `<circle cx='131' cy='140' r='13' fill='rgba(255,255,255,0.12)' stroke='#d4af37' stroke-width='2.6'/><circle cx='169' cy='140' r='13' fill='rgba(255,255,255,0.12)' stroke='#d4af37' stroke-width='2.6'/><line x1='144' y1='140' x2='156' y2='140' stroke='#d4af37' stroke-width='2.5'/>`;
        } else if (feature === "sunglasses") {
            featureSvg = `<rect x='115' y='131' width='31' height='17' rx='5' fill='#0f172a' stroke='#94a3b8' stroke-width='2'/><rect x='154' y='131' width='31' height='17' rx='5' fill='#0f172a' stroke='#94a3b8' stroke-width='2'/><line x1='146' y1='138' x2='154' y2='138' stroke='#94a3b8' stroke-width='2'/>`;
        } else if (feature === "scar") {
            featureSvg = `<path d='M166,126 L176,160' stroke='#b91c1c' stroke-width='2.4' stroke-linecap='round' opacity='0.85'/>`;
        } else if (feature === "beard") {
            featureSvg = `<path d='M114,158 Q150,204 186,158 Q182,184 150,192 Q118,184 114,158 Z' fill='${hair}' opacity='0.92'/><path d='M134,164 Q150,158 166,164' fill='none' stroke='${hair}' stroke-width='4' stroke-linecap='round'/>`;
        } else if (feature === "freckles") {
            featureSvg = `<g fill='#8c5332' opacity='0.65'><circle cx='124' cy='153' r='1.6'/><circle cx='130' cy='156' r='1.4'/><circle cx='135' cy='153' r='1.5'/><circle cx='165' cy='153' r='1.5'/><circle cx='171' cy='156' r='1.4'/><circle cx='176' cy='153' r='1.6'/></g>`;
        } else if (feature === "earrings") {
            featureSvg = `<circle cx='104' cy='156' r='4.5' fill='none' stroke='#d4af37' stroke-width='2.2'/><circle cx='196' cy='156' r='4.5' fill='none' stroke='#d4af37' stroke-width='2.2'/>`;
        } else if (feature === "tattoo") {
            featureSvg = `<path d='M133,200 L142,212 L135,220 M167,200 L158,212 L165,220' fill='none' stroke='#1e293b' stroke-width='2.2' opacity='0.75'/>`;
        }

        const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 360'>
            <rect width='300' height='360' fill='${bg}'/>
            <circle cx='150' cy='142' r='105' fill='${ring}' opacity='0.18'/>
            <circle cx='150' cy='142' r='82' fill='${ring}' opacity='0.12'/>
            ${hairBack}
            <rect x='134' y='182' width='32' height='42' rx='10' fill='${skin}'/>
            <path d='M58,360 Q74,225 150,222 Q226,225 242,360 Z' fill='${clothes}'/>
            <path d='M126,222 L150,262 L174,222 Z' fill='#ffffff' opacity='0.18'/>
            <circle cx='106' cy='146' r='9' fill='${skin}'/>
            <circle cx='194' cy='146' r='9' fill='${skin}'/>
            <ellipse cx='150' cy='144' rx='44' ry='50' fill='${skin}'/>
            <path d='M120,128 Q131,122 142,127' fill='none' stroke='${hair}' stroke-width='3' stroke-linecap='round'/>
            <path d='M158,127 Q169,122 180,128' fill='none' stroke='${hair}' stroke-width='3' stroke-linecap='round'/>
            <circle cx='131' cy='140' r='5.2' fill='#ffffff'/>
            <circle cx='169' cy='140' r='5.2' fill='#ffffff'/>
            <circle cx='131' cy='140' r='3.1' fill='${eyes}'/>
            <circle cx='169' cy='140' r='3.1' fill='${eyes}'/>
            <circle cx='132.2' cy='138.8' r='1' fill='#ffffff'/>
            <circle cx='170.2' cy='138.8' r='1' fill='#ffffff'/>
            <path d='M150,145 L147,157 L153,157' fill='none' stroke='rgba(0,0,0,0.22)' stroke-width='2' stroke-linecap='round'/>
            <path d='M138,170 Q150,176 162,170' fill='none' stroke='rgba(120,40,40,0.65)' stroke-width='2.6' stroke-linecap='round'/>
            ${hairFront}
            ${featureSvg}
            ${label ? `<rect x='25' y='318' width='250' height='26' rx='6' fill='rgba(0,0,0,0.48)'/><text x='150' y='336' fill='#f8fafc' font-family='sans-serif' font-size='13' font-weight='bold' text-anchor='middle' letter-spacing='1'>${label}</text>` : ''}
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    const CS_ALL_SELECT_IDS = [
        'csArchetype', 'csGender', 'csAge', 'csOccupation',
        'csSkin', 'csBuild', 'csHairStyle', 'csHairColor', 'csEyeStyle', 'csEyeColor', 'csMouth', 'csFeature', 'csGlasses', 'csHat', 'csClothing', 'csAccessory', 'csBackground',
        'csTrait', 'csVoice', 'csWound', 'csMotivation', 'csFear', 'csDefense', 'csMoral', 'csSecret', 'csAttachment', 'csPsychProfile',
        'csMotion', 'csStyle', 'csVideoTarget'
    ];

    // Fiches créées avec l'ancien Studio Avatar (≤ v55) : leurs valeurs n'existent plus dans les nouvelles listes
    // (tenue sans clé, accessoire sans clé, « lunettes » rangées dans Signe distinctif…). On les convertit
    // vers l'option équivalente pour que l'image ne change pas à la réouverture (ex. trench-coat -> sweat par défaut).
    function upgradeLegacyCharStudioConfig(cfg) {
        const c = Object.assign({}, cfg);
        const opts = id => { const el = document.getElementById(id); return el ? Array.from(el.options) : []; };
        const pick = (id, key) => { const o = opts(id).find(o => o.value.endsWith('|' + key)); return o ? o.value : null; };
        const known = (id, v) => opts(id).some(o => o.value === v);
        const keyOf = v => String(v || '').split('|')[1] || '';
        if (c.csFeature && !known('csFeature', c.csFeature)) {
            const k = keyOf(c.csFeature);
            if (k === 'glasses') { if (!c.csGlasses) c.csGlasses = pick('csGlasses', 'round'); c.csFeature = pick('csFeature', 'none') || c.csFeature; }
            else if (k === 'sunglasses') { if (!c.csGlasses) c.csGlasses = pick('csGlasses', 'sunglasses'); c.csFeature = pick('csFeature', 'none') || c.csFeature; }
            else if (k === 'beard') c.csFeature = pick('csFeature', 'fullbeard') || c.csFeature;
            else { const p = k && pick('csFeature', k); if (p) c.csFeature = p; }
        }
        if (c.csHairStyle && !known('csHairStyle', c.csHairStyle)) {
            const k = keyOf(c.csHairStyle);
            const p = k && pick('csHairStyle', k === 'bald' ? 'none' : k);
            if (p) c.csHairStyle = p;
        }
        if (c.csBuild && !known('csBuild', c.csBuild) && !String(c.csBuild).includes('|')) {
            const t = String(c.csBuild).toLowerCase();
            c.csBuild = pick('csBuild', /broad|imposing/.test(t) ? 'broad' : /slender|slight|slouch/.test(t) ? 'slim' : 'standard') || c.csBuild;
        }
        if (c.csClothing && !known('csClothing', c.csClothing) && String(c.csClothing).split('|').length < 3) {
            const t = String(c.csClothing).toLowerCase();
            const key = /trench|noir/.test(t) ? 'trench' : /sci-?fi|futuristic/.test(t) ? 'scifi' : /formal|tailored|suit/.test(t) ? 'suit'
                : /fantasy|cloak|cape/.test(t) ? 'cape' : /western|duster/.test(t) ? 'western' : /bohemian|sweater|scarf|hoodie/.test(t) ? 'hoodie' : 'jacket';
            c.csClothing = pick('csClothing', key) || c.csClothing;
        }
        if (c.csAccessory && !known('csAccessory', c.csAccessory) && !String(c.csAccessory).includes('|')) {
            const t = String(c.csAccessory).toLowerCase();
            const key = /notebook|\bbook\b|\bpen\b/.test(t) ? 'book' : /camera/.test(t) ? 'camera' : /instrument|guitar/.test(t) ? 'guitar'
                : /locket/.test(t) ? 'locket' : /satchel/.test(t) ? 'satchel' : /headphone|earpiece/.test(t) ? 'headphones' : 'none';
            c.csAccessory = pick('csAccessory', key) || c.csAccessory;
        }
        // Listes de couleurs (teint, cheveux, yeux) : anciens hexadécimaux (≤ v55) -> option équivalente (libellé ou teinte la plus proche)
        const parseRgb = h => {
            const s = String(h || '').replace('#', '');
            return s.length === 6 ? [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)] : null;
        };
        ['csSkin', 'csHairColor', 'csEyeColor'].forEach(id => {
            if (!c[id] || known(id, c[id])) return;
            const raw = String(c[id]);
            const label = raw.split('|')[0].trim().toLowerCase();
            const list = opts(id).filter(o => !o.getAttribute('data-custom-trigger'));
            const byLabel = label && list.find(o => o.value.split('|')[0].trim().toLowerCase() === label);
            if (byLabel) { c[id] = byLabel.value; return; }
            const hexMatch = raw.match(/#[0-9a-fA-F]{6}/);
            const rgb1 = hexMatch && parseRgb(hexMatch[0]);
            if (rgb1) {
                let best = null, bestDist = Infinity;
                list.forEach(o => {
                    const m = o.value.match(/#[0-9a-fA-F]{6}/);
                    const rgb2 = m && parseRgb(m[0]);
                    if (!rgb2) return;
                    const dist = Math.pow(rgb1[0] - rgb2[0], 2) + Math.pow(rgb1[1] - rgb2[1], 2) + Math.pow(rgb1[2] - rgb2[2], 2);
                    if (dist < bestDist) { bestDist = dist; best = o.value; }
                });
                if (best) c[id] = best;
            }
        });
        return c;
    }

    function setSelectValueOrCustom(selectId, rawValue, forceCustom = false) {
        const el = document.getElementById(selectId);
        if (!el) return;
        Array.from(el.querySelectorAll('option[data-custom-sync="true"]')).forEach(o => o.remove());
        const val = (rawValue || '').trim();
        if (!val || val === '__custom__') return;
        const stdOptions = Array.from(el.options).filter(o => !o.getAttribute('data-custom-trigger'));
        if (!forceCustom) {
            const exact = stdOptions.find(o => o.value === val || o.text === val);
            if (exact) {
                el.value = exact.value;
                el.dataset.lastValidValue = exact.value;
                return;
            }
            const low = val.toLowerCase();
            const partial = stdOptions.find(o => {
                const ov = o.value.toLowerCase();
                const ot = o.text.toLowerCase();
                return ov.includes(low) || low.includes(ov) || ot.includes(low) || low.includes(ot);
            });
            if (partial && val.length < 28) {
                el.value = partial.value;
                el.dataset.lastValidValue = partial.value;
                return;
            }
        }
        const opt = document.createElement('option');
        opt.value = val;
        opt.text = '📝 Fiche : ' + (val.length > 48 ? val.slice(0, 48) + '…' : val);
        opt.setAttribute('data-custom-sync', 'true');
        el.insertBefore(opt, el.firstChild);
        el.value = val;
        el.dataset.lastValidValue = val;
    }

    const CS_CUSTOMIZABLE_SELECT_IDS = CS_ALL_SELECT_IDS.filter(id => id !== 'csArchetype' && id !== 'csVideoTarget');

    function initCharStudioCustomFields() {
        CS_CUSTOMIZABLE_SELECT_IDS.forEach(id => {
            const el = document.getElementById(id);
            if (!el || el.dataset.customEnabled === 'true') return;
            el.dataset.customEnabled = 'true';
            el.dataset.lastValidValue = el.value;

            // 1. Ajouter l'option "➕ Hors liste (saisie libre)..." en bas du menu
            const trigOpt = document.createElement('option');
            trigOpt.value = '__custom__';
            trigOpt.text = '➕ Hors liste (saisie libre)...';
            trigOpt.setAttribute('data-custom-trigger', 'true');
            el.appendChild(trigOpt);

            // 2. Ajouter un bouton "✏️ Libre" dans l'en-tête du champ
            const fieldWrap = el.closest('.char-studio-field');
            if (fieldWrap) {
                const lbl = fieldWrap.querySelector('label');
                if (lbl && !lbl.parentElement.classList.contains('cs-label-row')) {
                    const row = document.createElement('div');
                    row.className = 'cs-label-row';
                    lbl.parentNode.insertBefore(row, lbl);
                    row.appendChild(lbl);

                    const editBtn = document.createElement('button');
                    editBtn.type = 'button';
                    editBtn.className = 'cs-custom-edit-btn';
                    editBtn.textContent = '✏️ Libre';
                    editBtn.title = 'Saisir une caractéristique personnalisée hors liste (marquée 📝 Fiche)';
                    editBtn.onclick = () => openCsCustomInput(id);
                    row.appendChild(editBtn);
                }

                // 3. Ajouter la barre de saisie libre inline (masquée par défaut)
                const inlineBox = document.createElement('div');
                inlineBox.className = 'cs-custom-inline-box hidden';
                inlineBox.id = `csCustomBox_${id}`;
                inlineBox.innerHTML = `
                    <input type="text" id="csCustomInput_${id}" placeholder="Saisir hors liste..."
                           onkeydown="if(event.key==='Enter'){event.preventDefault();confirmCsCustomInput('${id}');}else if(event.key==='Escape'){cancelCsCustomInput('${id}');}">
                    <button type="button" class="cs-custom-ok-btn" onclick="confirmCsCustomInput('${id}')" title="Valider">✓</button>
                    <button type="button" class="cs-custom-cancel-btn" onclick="cancelCsCustomInput('${id}')" title="Annuler">✕</button>
                `;
                fieldWrap.appendChild(inlineBox);
            }

            // 4. Intercepter la sélection de "__custom__" avant le preview
            el.addEventListener('change', () => {
                if (el.value === '__custom__') {
                    openCsCustomInput(id);
                } else {
                    el.dataset.lastValidValue = el.value;
                    closeCsCustomInput(id);
                }
            });
        });
    }

    function openCsCustomInput(selectId) {
        const el = document.getElementById(selectId);
        const box = document.getElementById(`csCustomBox_${selectId}`);
        const inp = document.getElementById(`csCustomInput_${selectId}`);
        if (!el || !box || !inp) return;
        const curCustomOpt = el.querySelector('option[data-custom-sync="true"]');
        inp.value = curCustomOpt ? curCustomOpt.value : '';
        box.classList.remove('hidden');
        inp.focus();
        inp.select();
    }

    function closeCsCustomInput(selectId) {
        const box = document.getElementById(`csCustomBox_${selectId}`);
        if (box) box.classList.add('hidden');
    }

    function cancelCsCustomInput(selectId) {
        const el = document.getElementById(selectId);
        closeCsCustomInput(selectId);
        if (el && el.value === '__custom__') {
            el.value = el.dataset.lastValidValue || (el.options[0] ? el.options[0].value : '');
        }
    }

    function confirmCsCustomInput(selectId) {
        const inp = document.getElementById(`csCustomInput_${selectId}`);
        if (!inp) return;
        const val = inp.value.trim();
        if (!val) {
            cancelCsCustomInput(selectId);
            return;
        }
        setSelectValueOrCustom(selectId, val, true);
        closeCsCustomInput(selectId);
        const visualIds = ['csSkin', 'csHairStyle', 'csHairColor', 'csEyeColor', 'csFeature', 'csClothing'];
        updateCharStudioPreview(visualIds.includes(selectId));
        showToast("📝 Option hors liste ajoutée (Fiche) !");
    }

    function selectClosestOptionByHex(selectId, hex) {
        const el = document.getElementById(selectId);
        if (!el || !hex) return;
        const target = hex.toLowerCase();
        const exact = Array.from(el.options).find(o => o.value.toLowerCase().includes(target));
        if (exact) { el.value = exact.value; return; }
        const parseRgb = h => {
            const c = h.replace('#', '');
            if (c.length !== 6) return null;
            return [parseInt(c.slice(0,2),16), parseInt(c.slice(2,4),16), parseInt(c.slice(4,6),16)];
        };
        const rgb1 = parseRgb(target);
        if (!rgb1) return;
        let bestOpt = null, bestDist = Infinity;
        Array.from(el.options).forEach(o => {
            const m = o.value.match(/#[0-9a-fA-F]{6}/);
            if (!m) return;
            const rgb2 = parseRgb(m[0]);
            if (!rgb2) return;
            const dist = Math.pow(rgb1[0]-rgb2[0],2) + Math.pow(rgb1[1]-rgb2[1],2) + Math.pow(rgb1[2]-rgb2[2],2);
            if (dist < bestDist) { bestDist = dist; bestOpt = o; }
        });
        if (bestOpt) el.value = bestOpt.value;
    }

    function captureCharStudioConfigFromDOM() {
        const cfg = { name: (document.getElementById('csName')?.value || '').trim() };
        CS_ALL_SELECT_IDS.forEach(id => {
            const el = document.getElementById(id);
            if (el) cfg[id] = el.value === '__custom__' ? (el.dataset.lastValidValue || '') : el.value;
        });
        return cfg;
    }

    function inferVisualDropdownsFromText(text) {
        const t = (text || '').toLowerCase();
        if (!t) return;
        const pick = (id, key) => {
            const el = document.getElementById(id);
            if (!el) return;
            const opt = Array.from(el.options).find(o => o.value.toLowerCase().includes(key) || o.text.toLowerCase().includes(key));
            if (opt) el.value = opt.value;
        };
        if (/femme|héroïne|woman/.test(t)) pick('csGender', 'woman');
        else if (/homme|man/.test(t)) pick('csGender', 'man');
        else if (/androïde|robot|ia/.test(t)) pick('csGender', 'android');

        if (/enfant/.test(t)) pick('csAge', 'child');
        else if (/adolescent/.test(t)) pick('csAge', 'teenager');
        else if (/50|mûr|cinquant/.test(t)) pick('csAge', '50s');
        else if (/65|70|aîné|vieux|vieil/.test(t)) pick('csAge', '70s');
        else if (/30|35|40|adulte/.test(t)) pick('csAge', '30s');

        if (/détective|enquêteur/.test(t)) pick('csOccupation', 'detective');
        else if (/musicien|artiste|peintre/.test(t)) pick('csOccupation', 'artist');
        else if (/scientifique|ingénieur|professeur|archéologue/.test(t)) pick('csOccupation', 'adventurer');
        else if (/médecin|docteur|soignant/.test(t)) pick('csOccupation', 'healer');
        else if (/rebelle|marginal/.test(t)) pick('csOccupation', 'rebel');

        if (/long/.test(t) && /cheveux/.test(t)) pick('csHairStyle', '|long');
        else if (/bouclé|afro/.test(t)) pick('csHairStyle', '|curly');
        else if (/carré/.test(t)) pick('csHairStyle', '|bob');
        else if (/chignon/.test(t)) pick('csHairStyle', '|bun');
        else if (/rasé|chauve/.test(t)) pick('csHairStyle', '|bald');
        else if (/court/.test(t) && /cheveux/.test(t)) pick('csHairStyle', '|short');

        if (/blond/.test(t)) pick('csHairColor', 'blonde');
        else if (/roux|cuivré/.test(t)) pick('csHairColor', 'copper');
        else if (/argent|blanc|gris/.test(t) && /cheveux/.test(t)) pick('csHairColor', 'silver');
        else if (/noir/.test(t) && /cheveux/.test(t)) pick('csHairColor', 'black');
        else if (/châtain/.test(t)) pick('csHairColor', 'chestnut');
        else if (/brun/.test(t) && /cheveux/.test(t)) pick('csHairColor', 'dark brown');

        if (/lunettes de soleil/.test(t)) pick('csFeature', '|sunglasses');
        else if (/lunettes/.test(t)) pick('csFeature', '|glasses');
        else if (/barbe|moustache/.test(t)) pick('csFeature', '|beard');
        else if (/cicatrice/.test(t)) pick('csFeature', '|scar');
        else if (/rousseur/.test(t)) pick('csFeature', '|freckles');
        else if (/tatouage/.test(t)) pick('csFeature', '|tattoo');

        if (/western|cuir|fedora|blouson/.test(t)) pick('csClothing', 'western');
        else if (/trench|néo-noir/.test(t)) pick('csClothing', 'trench');
        else if (/futuriste|combinaison/.test(t)) pick('csClothing', 'sci-fi');
        else if (/costume|formel/.test(t)) pick('csClothing', 'formal');
        else if (/cape|fantasy/.test(t)) pick('csClothing', 'fantasy');
        else if (/bohème/.test(t)) pick('csClothing', 'bohemian');
    }

    const CS_PHYSICAL_SYNC_IDS = [
        'csSkin', 'csBuild', 'csHairStyle', 'csHairColor', 'csEyeStyle', 'csEyeColor',
        'csMouth', 'csFeature', 'csGlasses', 'csHat', 'csClothing', 'csAccessory', 'csBackground'
    ];

    function selectOptionByPipeKey(selectId, key) {
        const el = document.getElementById(selectId);
        if (!el || key == null) return;
        const suffix = '|' + key;
        const opt = Array.from(el.options).find(o => o.value.endsWith(suffix));
        if (opt) {
            el.value = opt.value;
            el.dataset.lastValidValue = opt.value;
        }
    }

    function applySpConfigToCharStudioDOM(sp) {
        if (!sp) return;
        selectClosestOptionByHex('csSkin', sp.skinColor);
        selectClosestOptionByHex('csHairColor', sp.hairColor);
        selectClosestOptionByHex('csEyeColor', sp.eyeColor);

        selectOptionByPipeKey('csBuild', sp.body);
        selectOptionByPipeKey('csHairStyle', sp.hair);
        selectOptionByPipeKey('csEyeStyle', sp.eyes);
        selectOptionByPipeKey('csMouth', sp.mouth);
        selectOptionByPipeKey('csFeature', sp.facial);
        selectOptionByPipeKey('csGlasses', sp.glasses);
        selectOptionByPipeKey('csHat', sp.hat);
        selectOptionByPipeKey('csClothing', sp.outfit);
        selectOptionByPipeKey('csAccessory', sp.prop);
        selectOptionByPipeKey('csBackground', sp.bg);
    }

    function buildSpConfigFromCharStudioDOM(baseSp = null) {
        const sp = { ...SP_DEFAULT_STATE, ...(baseSp || {}) };
        const getParts = id => (document.getElementById(id)?.value || '').split('|');

        const skinHex = getParts('csSkin')[1];
        const bodyKey = getParts('csBuild')[1];
        const hairKey = getParts('csHairStyle')[1];
        const hairHex = getParts('csHairColor')[1];
        const eyeStyleKey = getParts('csEyeStyle')[1];
        const eyeHex = getParts('csEyeColor')[1];
        const mouthKey = getParts('csMouth')[1];
        const facialKey = getParts('csFeature')[1];
        const glassesKey = getParts('csGlasses')[1];
        const hatKey = getParts('csHat')[1];
        const clothParts = getParts('csClothing');
        const clothHex = clothParts[1];
        const outfitKey = clothParts[2];
        const propKey = getParts('csAccessory')[1];
        const bgKey = getParts('csBackground')[1];

        if (skinHex) sp.skinColor = skinHex;
        if (bodyKey) sp.body = bodyKey;
        if (hairKey) sp.hair = hairKey;
        if (hairHex) sp.hairColor = hairHex;
        if (eyeStyleKey) sp.eyes = eyeStyleKey;
        if (eyeHex) sp.eyeColor = eyeHex;
        if (mouthKey) sp.mouth = mouthKey;
        if (facialKey) sp.facial = facialKey;
        if (glassesKey) sp.glasses = glassesKey;
        if (hatKey) sp.hat = hatKey;
        if (outfitKey) sp.outfit = outfitKey;
        // Conserver la couleur de tenue personnalisée SP-Studio si la tenue n'a pas changé, sinon appliquer la teinte par défaut de la tenue
        if (clothHex && (!baseSp || baseSp.outfit !== outfitKey)) sp.outfitColor = clothHex;
        if (propKey) sp.prop = propKey;
        if (bgKey) sp.bg = bgKey;

        return sp;
    }

    function hydrateCharStudioFromCharacter(char) {
        CS_ALL_SELECT_IDS.forEach(id => {
            const el = document.getElementById(id);
            if (el) Array.from(el.querySelectorAll('option[data-custom-sync="true"]')).forEach(o => o.remove());
        });
        if (!char) return;
        const nameEl = document.getElementById('csName');
        if (nameEl) nameEl.value = char.name || '';
        setSelectValueOrCustom('csArchetype', char.archetype || 'Héros');

        if (char.charStudioConfig) {
            const cfgUp = upgradeLegacyCharStudioConfig(char.charStudioConfig);
            CS_ALL_SELECT_IDS.forEach(id => {
                if (cfgUp[id]) setSelectValueOrCustom(id, cfgUp[id]);
            });
        } else {
            inferVisualDropdownsFromText(char.appearance || '');
        }

        // Si SP-Studio a été configuré, refléter ses traits visuels si non définis dans charStudioConfig
        if (char.spStudioConfig && (!char.charStudioConfig || !char.charStudioConfig.csSkin)) {
            applySpConfigToCharStudioDOM(char.spStudioConfig);
        }

        // Toujours synchroniser les champs psychologiques depuis la fiche détaillée (source de vérité)
        if (char.wound) setSelectValueOrCustom('csWound', char.wound);
        if (char.want) setSelectValueOrCustom('csMotivation', char.want);
        if (char.fear) setSelectValueOrCustom('csFear', char.fear);
        if (char.defenseMechanism) setSelectValueOrCustom('csDefense', char.defenseMechanism);
        if (char.moralCode) setSelectValueOrCustom('csMoral', char.moralCode);
        if (char.secret) setSelectValueOrCustom('csSecret', char.secret);
        if (char.attachmentStyle) setSelectValueOrCustom('csAttachment', char.attachmentStyle);
        if (char.psychProfile) setSelectValueOrCustom('csPsychProfile', char.psychProfile);
    }

    function resetCharStudioBlank() {
        initCharStudioCustomFields();
        const nameEl = document.getElementById('csName');
        if (nameEl) nameEl.value = '';
        CS_ALL_SELECT_IDS.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            Array.from(el.querySelectorAll('option[data-custom-sync="true"]')).forEach(o => o.remove());
            el.selectedIndex = 0;
            el.dataset.lastValidValue = el.value;
            closeCsCustomInput(id);
        });
        csAvatarMode = 'live';
        updateCharStudioPreview(true);
        showToast("🆕 Personnage vierge prêt — cliquez sur « ✏️ Libre » ou « ➕ Hors liste » pour saisir hors liste !");
    }

    let csLinkedSpState = null;


    function openCharStudioModal(loadActiveChar = true) {
        initCharStudioCustomFields();
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        document.getElementById('charStudioModal').classList.remove('hidden');

        if (loadActiveChar && char) {
            hydrateCharStudioFromCharacter(char);
            csLinkedSpState = char.spStudioConfig ? { ...SP_DEFAULT_STATE, ...char.spStudioConfig } : inferSpStateFromCharacter(char);
            // Aligner les listes physiques avec la config SP-Studio si elle existe
            if (char.spStudioConfig) applySpConfigToCharStudioDOM(csLinkedSpState);
            csCurrentAvatarUrl = buildSpStudioSVG(csLinkedSpState);
            const img = document.getElementById('csAvatarPreviewImg');
            if (img) img.src = csCurrentAvatarUrl;
            updateCharStudioPreview(false);
        } else {
            csLinkedSpState = { ...SP_DEFAULT_STATE };
            resetCharStudioBlank();
        }
    }

    function switchCharStudioToSpStudio() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        const curName = (document.getElementById('csName')?.value || '').trim();
        const curArch = document.getElementById('csArchetype')?.value || 'Héros';
        // Transférer l'image SP-Studio corrélée aux listes vers SP-Studio pour l'affiner (chapeau, expression, décor...)
        const syncedSp = buildSpConfigFromCharStudioDOM(csLinkedSpState || (char && char.spStudioConfig ? char.spStudioConfig : null));
        csLinkedSpState = { ...syncedSp };
        closeCharStudioModal();
        spState = { ...syncedSp };
        document.getElementById('spCharName').value = curName || (char ? char.name : '');
        document.getElementById('spCharArchetype').value = curArch;
        document.getElementById('spStudioModal').classList.remove('hidden');
        renderSpStudioUI();
    }

    function closeCharStudioModal() {
        document.getElementById('charStudioModal').classList.add('hidden');
    }









    function downloadStudioAvatarPNG() {
        const src = csCurrentAvatarUrl || document.getElementById('csAvatarPreviewImg')?.src;
        if (!src) return;
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = function() {
            const c = document.createElement('canvas');
            c.width = 400; c.height = 480;
            c.getContext('2d').drawImage(img, 0, 0, 400, 480);
            try {
                const a = document.createElement('a');
                a.href = c.toDataURL('image/png');
                a.download = `avatar_${sanitizeFileSlug(document.getElementById('csName')?.value || 'personnage')}.png`;
                a.click();
                showToast("⬇️ Avatar téléchargé en PNG !");
            } catch (e) {
                window.open(src, '_blank');
            }
        };
        img.src = src;
    }

    function randomizeCharStudio() {
        const selectIds = CS_ALL_SELECT_IDS;
        selectIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            closeCsCustomInput(id);
            const stdOpts = Array.from(el.options).filter(o => !o.getAttribute('data-custom-trigger') && !o.getAttribute('data-custom-sync'));
            if (stdOpts.length > 0) {
                const chosen = stdOpts[Math.floor(Math.random() * stdOpts.length)];
                el.value = chosen.value;
                el.dataset.lastValidValue = chosen.value;
            }
        });
        csAvatarMode = 'live';
        updateCharStudioPreview(true);
        showToast("🎲 Personnage & avatar aléatoires générés !");
    }

    function getCharStudioData() {
        const getVal = id => {
            const el = document.getElementById(id);
            if (!el) return '';
            const v = (el.value || '').trim();
            return v === '__custom__' ? (el.dataset.lastValidValue || '') : v;
        };
        const getText = id => {
            const el = document.getElementById(id);
            if (!el || el.selectedIndex < 0) return '';
            const opt = el.options[el.selectedIndex];
            if (opt.getAttribute('data-custom-trigger')) return '';
            if (opt.getAttribute('data-custom-sync')) return opt.value;
            return opt.text.replace(/^📝\s*Fiche\s*:\s*/i, '');
        };
        const splitPair = val => {
            const parts = val.split('|');
            return [parts[0] || '', parts[1] || ''];
        };

        const name = getVal('csName') || `Nouveau ${getVal('csArchetype') || 'Personnage'}`;
        const archetype = getVal('csArchetype') || 'Héros';
        const gender = getVal('csGender');
        const age = getVal('csAge');
        const occupation = getVal('csOccupation');
        const [skinEn, skinHex] = splitPair(getVal('csSkin'));
        const [build, bodyKey] = splitPair(getVal('csBuild'));
        const [hairStyleEn, hairStyleKey] = splitPair(getVal('csHairStyle'));
        const [hairColorEn, hairHex] = splitPair(getVal('csHairColor'));
        const [eyeStyleEn, eyeStyleKey] = splitPair(getVal('csEyeStyle'));
        const [eyeColorEn, eyeHex] = splitPair(getVal('csEyeColor'));
        const [mouthEn, mouthKey] = splitPair(getVal('csMouth'));
        const [featureEn, featureKey] = splitPair(getVal('csFeature'));
        const [glassesEn, glassesKey] = splitPair(getVal('csGlasses'));
        const [hatEn, hatKey] = splitPair(getVal('csHat'));
        const clothParts = getVal('csClothing').split('|');
        const clothingEn = clothParts[0] || '';
        const clothesHex = clothParts[1] || '#334155';
        const [accessory, propKey] = splitPair(getVal('csAccessory'));
        const [bgEn, bgKey] = splitPair(getVal('csBackground'));
        const trait = getVal('csTrait');
        const voice = getVal('csVoice');
        const wound = getVal('csWound');
        const motivation = getVal('csMotivation');
        const fear = getVal('csFear');
        const defenseMechanism = getVal('csDefense');
        const moralCode = getVal('csMoral');
        const secret = getVal('csSecret');
        const attachmentStyle = getVal('csAttachment');
        const psychProfile = getVal('csPsychProfile');
        const motion = getVal('csMotion');
        const style = getVal('csStyle');
        const videoTarget = getVal('csVideoTarget');

        const appearanceFr = `${getText('csGender')}, ${getText('csAge').toLowerCase()}, ${getText('csOccupation').toLowerCase()}. Teint ${getText('csSkin').toLowerCase()}, silhouette ${getText('csBuild').toLowerCase()}. Cheveux ${getText('csHairStyle').toLowerCase()} (${getText('csHairColor').toLowerCase()}), regard ${getText('csEyeStyle').toLowerCase()} aux yeux ${getText('csEyeColor').toLowerCase()}, expression ${getText('csMouth').toLowerCase()}. Visage : ${getText('csFeature')}` + (glassesKey && glassesKey !== 'none' ? `, lunettes : ${getText('csGlasses')}` : '') + (hatKey && hatKey !== 'none' ? `, coiffe : ${getText('csHat')}` : '') + `. Tenue : ${getText('csClothing')}. Objet : ${getText('csAccessory')}. Décor : ${getText('csBackground')}. Voix : ${voice}. Tempérament : ${trait}.`;
        const appearanceEn = `${age} ${gender} (${occupation}), ${skinEn}, ${build}, ${hairColorEn} ${hairStyleEn}, ${eyeStyleEn}, ${eyeColorEn}, ${mouthEn}, ${featureEn}` + (glassesKey && glassesKey !== 'none' ? `, ${glassesEn}` : '') + (hatKey && hatKey !== 'none' ? `, ${hatEn}` : '') + `, wearing ${clothingEn}` + (accessory && accessory !== 'no specific prop' ? `, ${accessory}` : '') + (bgKey && bgKey !== 'transparent' ? `, ${bgEn}` : '');

        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let imgPrompt = '';
        let vidPrompt = '';

        if (lang === 'fr') {
            const styleFr = getText('csStyle');
            const motionFr = getText('csMotion');
            imgPrompt = `[${genreProfile.label}] Portrait de personnage de ${name} (${archetype}) : ${appearanceFr} Rendu visuel : ${styleFr}, éclairage volumétrique, 8k --ar 2:3`;
            if (videoTarget === 'vids') {
                vidPrompt = `[Clip Personnage Google Vids] Présentation cinématographique (16:9, ${genreProfile.label}) de ${name} : ${appearanceFr} Attitude & caméra : ${motionFr}. Rendu visuel : ${styleFr}.`;
            } else if (videoTarget === 'veo') {
                vidPrompt = `Vidéo essai caméra cinéma (${genreProfile.label}) de ${name} : ${appearanceFr} Attitude : ${motionFr}. Micro-expressions naturelles subtiles, ${styleFr}, 24 ips, 16:9.`;
            } else {
                vidPrompt = `[${genreProfile.label}] Test d'animation personnage : ${name} (${appearanceFr}). Attitude : ${motionFr}. Cohérence visuelle stable, ${styleFr}, grain cinéma fluide 24 ips.`;
            }
        } else {
            imgPrompt = `[${genreProfile.label}] Character portrait of ${name} (${archetype}), ${appearanceEn}. Expression reflecting ${trait}. ${style}, volumetric lighting, 8k --ar 2:3`;
            if (videoTarget === 'vids') {
                vidPrompt = `[Google Vids Character Clip] Cinematic character introduction (16:9, ${genreProfile.label}) of ${name}: ${appearanceEn}. Action & camera: ${motion}. Mood: ${trait}. Voice style: ${voice}. Visual style: ${style}.`;
            } else if (videoTarget === 'veo') {
                vidPrompt = `Cinematic screen test video (${genreProfile.label}) of ${name}, ${appearanceEn}. ${motion}. Subtle natural micro-expressions, ${style}, 24fps, 16:9.`;
            } else {
                vidPrompt = `[${genreProfile.label}] Character motion test: ${name}, ${appearanceEn}. ${motion}. Stable character consistency, ${style}, smooth 24fps film grain.`;
            }
        }

        const archAccent = {
            "Héros": "#3b82f6", "Mentor": "#d4af37", "Ombre": "#ef4444", "Métamorphe": "#a855f7",
            "Gardien du Seuil": "#94a3b8", "Allié": "#10b981", "Messager": "#f59e0b", "Fripon": "#ec4899"
        }[archetype] || "#d4af37";

        const liveAvatarSvg = buildComposableAvatarSVG({
            bg: "#12161f",
            ring: archAccent,
            skin: skinHex || "#e5b896",
            hair: hairHex || "#3b2416",
            hairStyle: hairStyleKey || "short",
            eyes: eyeHex || "#6b4423",
            feature: featureKey || "none",
            clothes: clothesHex || "#334155",
            label: name
        });

        return { name, archetype, appearanceFr, trait, voice, wound, motivation, fear, defenseMechanism, moralCode, secret, attachmentStyle, psychProfile, imgPrompt, vidPrompt, liveAvatarSvg };
    }

    function updateCharStudioPreview(syncSpImage = false) {
        const d = getCharStudioData();
        if (syncSpImage || !csLinkedSpState) {
            csLinkedSpState = buildSpConfigFromCharStudioDOM(csLinkedSpState);
            csCurrentAvatarUrl = buildSpStudioSVG(csLinkedSpState);
        }
        const img = document.getElementById('csAvatarPreviewImg');
        if (img && csCurrentAvatarUrl) img.src = csCurrentAvatarUrl;
        const sumEl = document.getElementById('csSummaryBox');
        if (sumEl) {
            sumEl.innerHTML = `<strong>${escapeHtml(d.name)}</strong> <span style="color:var(--accent);">(${escapeHtml(d.archetype)})</span><br>
                <span style="color:var(--text-muted);">${escapeHtml(d.appearanceFr)}</span><br>
                <span style="color:#fda4af; font-size:0.8rem;">💔 Faille : ${escapeHtml(d.wound)}</span> • <span style="color:#6ee7b7; font-size:0.8rem;">🎯 Motivation : ${escapeHtml(d.motivation)}</span><br>
                <span style="color:#fcd34d; font-size:0.78rem;">😨 Peur : ${escapeHtml(d.fear)}</span> • <span style="color:#93c5fd; font-size:0.78rem;">🛡️ Défense : ${escapeHtml(d.defenseMechanism)}</span> • <span style="color:#c4b5fd; font-size:0.78rem;">🧭 ${escapeHtml(d.psychProfile)}</span>`;
        }
        const imgEl = document.getElementById('csOutImage');
        const vidEl = document.getElementById('csOutVideo');
        if (imgEl) imgEl.value = d.imgPrompt;
        if (vidEl) vidEl.value = d.vidPrompt;
    }

    function applyCharStudioToCurrent() {
        const d = getCharStudioData();
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) {
            createCharFromStudio();
            return;
        }
        if ((document.getElementById('csName')?.value || '').trim()) char.name = d.name;
        char.archetype = d.archetype;
        const syncedSp = buildSpConfigFromCharStudioDOM(csLinkedSpState || char.spStudioConfig || null);
        csLinkedSpState = { ...syncedSp };
        char.spStudioConfig = syncedSp;
        char.image = buildSpStudioSVG(syncedSp);
        csCurrentAvatarUrl = char.image;
        char.appearance = d.appearanceFr;
        char.wound = d.wound;
        char.want = d.motivation;
        char.fear = d.fear;
        char.defenseMechanism = d.defenseMechanism;
        char.moralCode = d.moralCode;
        char.secret = d.secret;
        char.attachmentStyle = d.attachmentStyle;
        char.psychProfile = d.psychProfile;
        char.lie = char.lie || `Tempérament : ${d.trait} (${d.voice})`;
        char.imagePrompt = document.getElementById('csOutImage').value.trim();
        char.videoPrompt = document.getElementById('csOutVideo').value.trim();
        char.charStudioConfig = captureCharStudioConfigFromDOM();
        // char.spStudioConfig reste géré exclusivement par SP-Studio

        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeCharStudioModal();
        showToast(`✏️ Fiche & avatar de « ${char.name} » mis à jour !`);
    }

    function createCharFromStudio() {
        const d = getCharStudioData();
        const newChar = {
            id: createUID(),
            name: d.name,
            archetype: d.archetype,
            image: buildSpStudioSVG(buildSpConfigFromCharStudioDOM(null)),
            appearance: d.appearanceFr,
            imagePrompt: document.getElementById('csOutImage').value.trim(),
            videoPrompt: document.getElementById('csOutVideo').value.trim(),
            wound: d.wound,
            lie: `Tempérament : ${d.trait} (${d.voice})`,
            want: d.motivation,
            need: "",
            fear: d.fear,
            defenseMechanism: d.defenseMechanism,
            moralCode: d.moralCode,
            secret: d.secret,
            attachmentStyle: d.attachmentStyle,
            psychProfile: d.psychProfile,
            arcStart: "",
            arcEnd: "",
            q_arch_1: "",
            q_arch_2: "",
            charStudioConfig: captureCharStudioConfigFromDOM(),
            spStudioConfig: buildSpConfigFromCharStudioDOM(null)
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeCharStudioModal();
        showToast(`🧙 Personnage « ${newChar.name} » créé avec son avatar et ses prompts !`);
    }


    // =========================================================================
    // V34 : CRÉATEUR DE PERSONNAGE MODÈLE SP-STUDIO (CALQUES SVG + COULEURS)
    // =========================================================================
    

    let spState = { ...SP_DEFAULT_STATE };
    let spActiveCategory = 'hair';

    const SP_CATEGORIES = [
        { id: 'body',     label: 'Corps & Peau',    icon: '🧍', colorKey: 'skinColor',    colorLabel: 'Teinte de peau',              swatches: ['#fde2c8', '#f6cfa6', '#e8be96', '#d49d6e', '#b57849', '#8c5332', '#5c341d', '#cbd5e1', '#86efac', '#93c5fd'] },
        { id: 'eyes',     label: 'Yeux',            icon: '👀', colorKey: 'eyeColor',     colorLabel: 'Couleur des yeux / pupilles', swatches: ['#0f172a', '#451a03', '#78350f', '#1e3a8a', '#0369a1', '#065f46', '#10b981', '#f59e0b', '#94a3b8', '#06b6d4', '#ef4444', '#a855f7'] },
        { id: 'eyebrows', label: 'Sourcils',        icon: '🤨', colorKey: 'hairColor',    colorLabel: 'Couleur des sourcils',        swatches: ['#14161a', '#3b2416', '#7c4a26', '#d9a441', '#c2410c', '#e2e8f0', '#ec4899', '#8b5cf6'] },
        { id: 'mouth',    label: 'Bouche',          icon: '👄', colorKey: null },
        { id: 'hair',     label: 'Cheveux',         icon: '💇', colorKey: 'hairColor',    colorLabel: 'Couleur des cheveux',         swatches: ['#14161a', '#3b2416', '#7c4a26', '#b45309', '#d9a441', '#c2410c', '#991b1b', '#e2e8f0', '#94a3b8', '#ec4899', '#8b5cf6', '#0ea5e9', '#10b981'] },
        { id: 'facial',   label: 'Barbe & Visage',  icon: '🧔', colorKey: 'hairColor',    colorLabel: 'Couleur pilosité',            swatches: ['#14161a', '#3b2416', '#7c4a26', '#d9a441', '#c2410c', '#e2e8f0', '#94a3b8'] },
        { id: 'glasses',  label: 'Lunettes & Masq.',icon: '👓', colorKey: 'outfitAccent', colorLabel: 'Couleur monture / accent',    swatches: ['#111827', '#d4af37', '#ef4444', '#38bdf8', '#f8fafc', '#a855f7', '#10b981', '#f59e0b'] },
        { id: 'hat',      label: 'Chapeau & Coiffe',icon: '🎩', colorKey: 'hatColor',     colorLabel: 'Couleur de la coiffe',        swatches: ['#1e293b', '#78350f', '#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#ec4899', '#f8fafc', '#0f172a'] },
        { id: 'outfit',   label: 'Tenue',           icon: '👕', colorKey: 'outfitColor',  colorLabel: 'Couleur principale tenue',    swatches: ['#1e293b', '#0f172a', '#e11d48', '#2563eb', '#059669', '#d97706', '#7c3aed', '#0891b2', '#78350f', '#f472b6', '#f8fafc', '#4d7c0f'] },
        { id: 'neck',     label: 'Cou & Détails',   icon: '🧣', colorKey: 'outfitAccent', colorLabel: 'Couleur accessoire / accent', swatches: ['#fbbf24', '#ef4444', '#38bdf8', '#10b981', '#a855f7', '#f8fafc', '#1e293b', '#f97316', '#ec4899'] },
        { id: 'prop',     label: 'Objet en main',   icon: '🗡️', colorKey: 'outfitAccent', colorLabel: 'Couleur d\'accent objet',     swatches: ['#fbbf24', '#ef4444', '#38bdf8', '#10b981', '#a855f7', '#f8fafc', '#94a3b8', '#f97316'] },
        { id: 'aura',     label: 'Ambiance & Effet',icon: '✨', colorKey: 'outfitAccent', colorLabel: 'Couleur de l\'effet',         swatches: ['#38bdf8', '#fbbf24', '#a855f7', '#ef4444', '#10b981', '#ec4899', '#f8fafc'] },
        { id: 'bg',       label: 'Décor',           icon: '🌄', colorKey: 'bgColor',      colorLabel: 'Teinte du décor',             swatches: ['#38bdf8', '#1e293b', '#0f172a', '#065f46', '#b45309', '#4c1d95', '#831843', '#334155', '#f59e0b', '#0c4a6e'] }
    ];

    const SP_ITEMS = {
        body: [
            { id: 'standard', label: 'Classique' },
            { id: 'slim',     label: 'Élancé' },
            { id: 'athletic', label: 'Athlétique' },
            { id: 'broad',    label: 'Robuste' },
            { id: 'elder',    label: 'Âgé / Sage' },
            { id: 'kid',      label: 'Enfant' }
        ],
        eyes: [
            { id: 'normal',     label: 'Classiques' },
            { id: 'determined', label: 'Déterminés' },
            { id: 'happy',      label: 'Joyeux' },
            { id: 'serious',    label: 'Sérieux' },
            { id: 'angry',      label: 'En colère' },
            { id: 'sad',        label: 'Tristes / Émus' },
            { id: 'skeptic',    label: 'Sceptiques' },
            { id: 'tired',      label: 'Fatigués' },
            { id: 'wink',       label: 'Clin d\'œil' },
            { id: 'wide',       label: 'Surpris' },
            { id: 'closed',     label: 'Fermés (Zen)' },
            { id: 'cyber',      label: 'Cyber' }
        ],
        eyebrows: [
            { id: 'natural',   label: 'Naturels' },
            { id: 'none',      label: 'Aucun' },
            { id: 'angry',     label: 'Froncés' },
            { id: 'worried',   label: 'Inquiets' },
            { id: 'raised',    label: 'Haussés' },
            { id: 'thick',     label: 'Épais' },
            { id: 'skeptic',   label: 'Asymétriques' }
        ],
        mouth: [
            { id: 'smile',     label: 'Sourire' },
            { id: 'neutral',   label: 'Neutre' },
            { id: 'shy',       label: 'Sourire timide' },
            { id: 'laugh',     label: 'Grand rire' },
            { id: 'smirk',     label: 'En coin' },
            { id: 'surprised', label: 'Surpris' },
            { id: 'frown',     label: 'Contrarié' },
            { id: 'pout',      label: 'Moue' },
            { id: 'shout',     label: 'Cri / Colère' },
            { id: 'grit',      label: 'Dents serrées' },
            { id: 'whistle',   label: 'Sifflement' }
        ],
        hair: [
            { id: 'none',      label: 'Chauve' },
            { id: 'short',     label: 'Courts' },
            { id: 'spiky',     label: 'Ébouriffés' },
            { id: 'undercut',  label: 'Undercut' },
            { id: 'slick',     label: 'Gominés / Rétro' },
            { id: 'fringe',    label: 'Mèche' },
            { id: 'wavy',      label: 'Ondulés' },
            { id: 'bob',       label: 'Carré' },
            { id: 'long',      label: 'Longs' },
            { id: 'ponytail',  label: 'Queue de cheval' },
            { id: 'bun',       label: 'Chignon' },
            { id: 'pigtails',  label: 'Couettes' },
            { id: 'curly',     label: 'Afro / Bouclés' },
            { id: 'dreads',    label: 'Tresses / Dreads' },
            { id: 'mohawk',    label: 'Crête Punk' },
            { id: 'sage',      label: 'Cheveux de sage' }
        ],
        facial: [
            { id: 'none',      label: 'Aucun' },
            { id: 'stubble',   label: 'Barbe 3j' },
            { id: 'goatee',    label: 'Bouc' },
            { id: 'fullbeard', label: 'Grande barbe' },
            { id: 'longbeard', label: 'Barbe de sage' },
            { id: 'mustache',  label: 'Moustache' },
            { id: 'freckles',  label: 'Taches rouss.' },
            { id: 'scar',      label: 'Cicatrice' },
            { id: 'bandaid',   label: 'Pansement' },
            { id: 'blush',     label: 'Joues roses' },
            { id: 'makeup',    label: 'Fard sombre' },
            { id: 'earrings',  label: 'Boucles oreilles' },
            { id: 'tattoo',    label: 'Tatouage' }
        ],
        glasses: [
            { id: 'none',       label: 'Aucune' },
            { id: 'round',      label: 'Rondes' },
            { id: 'square',     label: 'Carrées' },
            { id: 'aviator',    label: 'Aviateur' },
            { id: 'sunglasses', label: 'Soleil' },
            { id: 'monocle',    label: 'Monocle' },
            { id: 'eyepatch',   label: 'Bandeau' },
            { id: 'heromask',   label: 'Masque Héros' },
            { id: 'cybermask',  label: 'Masque Cyber' },
            { id: 'visor',      label: 'Visière SF' }
        ],
        hat: [
            { id: 'none',      label: 'Aucun' },
            { id: 'beanie',    label: 'Bonnet' },
            { id: 'cap',       label: 'Casquette' },
            { id: 'fedora',    label: 'Fedora Noir' },
            { id: 'cowboy',    label: 'Cowboy' },
            { id: 'tophat',    label: 'Haut-de-forme' },
            { id: 'beret',     label: 'Béret' },
            { id: 'headband',  label: 'Bandeau front' },
            { id: 'hood',      label: 'Capuche' },
            { id: 'wizard',    label: 'Sorcier' },
            { id: 'crown',     label: 'Couronne' },
            { id: 'tiara',     label: 'Diadème' },
            { id: 'knight',    label: 'Casque Médiéval' },
            { id: 'helmet',    label: 'Casque SF' }
        ],
        outfit: [
            { id: 'hoodie',     label: 'Sweat' },
            { id: 'tshirt',     label: 'T-Shirt' },
            { id: 'turtleneck', label: 'Col roulé' },
            { id: 'jacket',     label: 'Blouson' },
            { id: 'western',    label: 'Western / Cuir' },
            { id: 'suit',       label: 'Costume' },
            { id: 'trench',     label: 'Manteau Noir' },
            { id: 'labcoat',    label: 'Blouse Sci./Méd.' },
            { id: 'uniform',    label: 'Uniforme / Pilote' },
            { id: 'scifi',      label: 'Combi SF' },
            { id: 'armor',      label: 'Armure Médiévale' },
            { id: 'mage',       label: 'Robe de Mage' },
            { id: 'kimono',     label: 'Kimono' },
            { id: 'cape',       label: 'Cape Héros' },
            { id: 'dress',      label: 'Robe / Tunique' },
            { id: 'gala',       label: 'Tenue de Soirée' }
        ],
        neck: [
            { id: 'none',      label: 'Aucun' },
            { id: 'scarf',     label: 'Écharpe' },
            { id: 'bandana',   label: 'Bandana' },
            { id: 'tie',       label: 'Cravate' },
            { id: 'bowtie',    label: 'Nœud papillon' },
            { id: 'pendant',   label: 'Collier / Gemme' },
            { id: 'choker',    label: 'Tour de cou' },
            { id: 'medal',     label: 'Médaille / Badge' }
        ],
        prop: [
            { id: 'none',       label: 'Aucun' },
            { id: 'sword',      label: 'Épée' },
            { id: 'shield',     label: 'Bouclier' },
            { id: 'blaster',    label: 'Blaster SF' },
            { id: 'wand',       label: 'Baguette' },
            { id: 'potion',     label: 'Fiole / Potion' },
            { id: 'flashlight', label: 'Lampe torche' },
            { id: 'key',        label: 'Clé ancienne' },
            { id: 'scroll',     label: 'Parchemin / Carte' },
            { id: 'book',       label: 'Carnet / Livre' },
            { id: 'briefcase',  label: 'Mallette' },
            { id: 'satchel',    label: 'Sacoche cuir' },
            { id: 'camera',     label: 'App. Photo' },
            { id: 'phone',      label: 'Smartphone' },
            { id: 'guitar',     label: 'Guitare' },
            { id: 'mic',        label: 'Micro' },
            { id: 'coffee',     label: 'Café' },
            { id: 'locket',     label: 'Médaillon' },
            { id: 'headphones', label: 'Casque audio' }
        ],
        aura: [
            { id: 'none',     label: 'Aucun' },
            { id: 'rain',     label: 'Pluie cinéma' },
            { id: 'magic',    label: 'Halo magique' },
            { id: 'embers',   label: 'Braises / Feu' },
            { id: 'holo',     label: 'Scan Holo SF' },
            { id: 'noir',     label: 'Vignettage Noir' },
            { id: 'hearts',   label: 'Cœurs / Comédie' }
        ],
        bg: [
            { id: 'transparent', label: 'Transparent' },
            { id: 'solid',       label: 'Uni' },
            { id: 'studio',      label: 'Halo Studio' },
            { id: 'sky',         label: 'Ciel & Nuages' },
            { id: 'sunset',      label: 'Coucher Soleil' },
            { id: 'city',        label: 'Ville Nuit' },
            { id: 'noir_street', label: 'Rue Pluvieuse' },
            { id: 'forest',      label: 'Forêt' },
            { id: 'castle',      label: 'Château / Donjon' },
            { id: 'desert',      label: 'Western' },
            { id: 'space',       label: 'Espace SF' },
            { id: 'lab',         label: 'Labo SF' },
            { id: 'stage',       label: 'Scène Concert' }
        ]
    };

    const SP_EXPRESSION_PRESETS = [
        { id: 'neutral',    label: '😊 Neutre',    eyes: 'normal',     eyebrows: 'natural', mouth: 'smile' },
        { id: 'determined', label: '😤 Déterminé', eyes: 'determined', eyebrows: 'angry',   mouth: 'grit' },
        { id: 'shocked',    label: '😱 Choqué',    eyes: 'wide',       eyebrows: 'raised',  mouth: 'surprised' },
        { id: 'emotional',  label: '😢 Ému',       eyes: 'sad',        eyebrows: 'worried', mouth: 'frown' },
        { id: 'ironic',     label: '😏 Ironique',  eyes: 'skeptic',    eyebrows: 'skeptic', mouth: 'smirk' },
        { id: 'furious',    label: '😠 Furieux',   eyes: 'angry',      eyebrows: 'angry',   mouth: 'shout' }
    ];

    window.applySpExpressionPreset = function (presetId) {
        const pr = SP_EXPRESSION_PRESETS.find(x => x.id === presetId);
        if (!pr) return;
        spState.eyes = pr.eyes;
        spState.eyebrows = pr.eyebrows;
        spState.mouth = pr.mouth;
        renderSpStudioUI();
    };

    function buildSpStudioSVG(st) {
        const s = { ...SP_DEFAULT_STATE, ...st };
        const skin = s.skinColor;
        const hair = s.hairColor;
        const eyeC = s.eyeColor;
        const hatC = s.hatColor;
        const outC = s.outfitColor;
        const accC = s.outfitAccent;
        const bgC = s.bgColor;

        // Body proportions (paper-doll South Park / SP-Studio vibe + V146 Athletic & Elder)
        const scaleY = s.body === 'kid' ? 0.91 : (s.body === 'elder' ? 0.96 : 1.0);
        const torsoW = s.body === 'broad' ? 1.15 : (s.body === 'athletic' ? 1.08 : (s.body === 'slim' ? 0.87 : (s.body === 'elder' ? 0.94 : 1.0)));
        const headR = s.body === 'kid' ? 68 : 64;
        const headCy = s.body === 'kid' ? 142 : (s.body === 'elder' ? 134 : 128);

        // 1. Background layer
        let bgLayer = s.bg === 'transparent' ? '' : `<rect width="320" height="320" fill="${bgC}"/>`;
        if (s.bg === 'transparent') {
            bgLayer = '';
        } else if (s.bg === 'sky') {
            bgLayer = `<rect width="320" height="320" fill="${bgC}"/>
                <rect y="238" width="320" height="82" fill="#e2e8f0" opacity="0.28"/>
                <g fill="#ffffff" opacity="0.85">
                    <ellipse cx="62" cy="64" rx="34" ry="16"/><ellipse cx="84" cy="58" rx="22" ry="14"/>
                    <ellipse cx="255" cy="78" rx="38" ry="17"/><ellipse cx="232" cy="70" rx="22" ry="13"/>
                </g>`;
        } else if (s.bg === 'city') {
            bgLayer = `<rect width="320" height="320" fill="#0f172a"/>
                <circle cx="264" cy="54" r="22" fill="#fef08a" opacity="0.9"/>
                <g fill="#1e293b" stroke="#0b1120" stroke-width="2">
                    <rect x="10" y="135" width="52" height="185"/><rect x="68" y="105" width="46" height="215"/>
                    <rect x="206" y="120" width="52" height="200"/><rect x="262" y="95" width="50" height="225"/>
                </g>
                <g fill="${bgC}" opacity="0.75">
                    <rect x="22" y="152" width="10" height="12"/><rect x="40" y="152" width="10" height="12"/>
                    <rect x="78" y="122" width="10" height="12"/><rect x="94" y="148" width="10" height="12"/>
                    <rect x="220" y="142" width="10" height="12"/><rect x="276" y="116" width="10" height="12"/>
                </g>`;
        } else if (s.bg === 'forest') {
            bgLayer = `<rect width="320" height="320" fill="${bgC}"/>
                <rect y="236" width="320" height="84" fill="#14532d"/>
                <g fill="#166534" stroke="#052e16" stroke-width="2">
                    <polygon points="48,90 12,240 84,240"/><polygon points="274,80 236,240 312,240"/>
                    <polygon points="94,135 66,240 122,240"/><polygon points="228,130 198,240 258,240"/>
                </g>`;
        } else if (s.bg === 'desert') {
            bgLayer = `<rect width="320" height="320" fill="${bgC}"/>
                <circle cx="72" cy="70" r="28" fill="#fef08a" opacity="0.88"/>
                <path d="M0,225 Q80,190 160,215 T320,210 L320,320 L0,320 Z" fill="#b45309"/>
                <path d="M262,225 L262,168 M262,195 L248,195 L248,180 M262,186 L276,186 L276,174" stroke="#15803d" stroke-width="7" stroke-linecap="round" fill="none"/>`;
        } else if (s.bg === 'space') {
            bgLayer = `<rect width="320" height="320" fill="#090d16"/>
                <circle cx="256" cy="64" r="26" fill="${bgC}" opacity="0.85"/>
                <ellipse cx="256" cy="64" rx="44" ry="10" fill="none" stroke="#e2e8f0" stroke-width="3" opacity="0.7" transform="rotate(-18 256 64)"/>
                <g fill="#ffffff" opacity="0.9">
                    <circle cx="34" cy="42" r="2"/><circle cx="88" cy="28" r="1.5"/><circle cx="148" cy="46" r="2"/>
                    <circle cx="52" cy="112" r="1.6"/><circle cx="286" cy="144" r="2"/><circle cx="24" cy="196" r="1.8"/>
                </g>`;
        } else if (s.bg === 'stage') {
            bgLayer = `<rect width="320" height="320" fill="#18122b"/>
                <polygon points="40,0 120,320 0,320" fill="${bgC}" opacity="0.22"/>
                <polygon points="280,0 320,320 200,320" fill="#ec4899" opacity="0.22"/>
                <rect y="248" width="320" height="72" fill="#27272a"/>`;
        } else if (s.bg === 'studio') {
            bgLayer = `<rect width="320" height="320" fill="#121417"/>
                <circle cx="160" cy="155" r="126" fill="${bgC}" opacity="0.24"/>
                <circle cx="160" cy="155" r="92" fill="${bgC}" opacity="0.18"/>`;
        } else if (s.bg === 'sunset') {
            bgLayer = `<defs><linearGradient id="spSunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#311042"/><stop offset="55%" stop-color="#db2777"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>
                <rect width="320" height="320" fill="url(#spSunG)"/>
                <circle cx="160" cy="212" r="54" fill="#fef08a" opacity="0.88"/>
                <rect y="232" width="320" height="88" fill="#1e1028" opacity="0.72"/>`;
        } else if (s.bg === 'noir_street') {
            bgLayer = `<rect width="320" height="320" fill="#0b0e14"/>
                <rect x="26" y="42" width="7" height="218" fill="#334155"/><circle cx="30" cy="48" r="10" fill="#fef08a"/>
                <polygon points="30,54 4,260 112,260" fill="#fef08a" opacity="0.13"/>
                <rect y="246" width="320" height="74" fill="#111827"/>
                <g stroke="#94a3b8" stroke-width="1.4" opacity="0.35"><line x1="65" y1="12" x2="45" y2="110"/><line x1="150" y1="0" x2="128" y2="120"/><line x1="255" y1="22" x2="232" y2="140"/></g>`;
        } else if (s.bg === 'castle') {
            bgLayer = `<rect width="320" height="320" fill="#17192b"/>
                <circle cx="255" cy="58" r="24" fill="#e2e8f0" opacity="0.82"/>
                <path d="M0,320 L0,160 L30,160 L30,130 L48,130 L48,148 L66,148 L66,130 L84,130 L84,185 L236,185 L236,126 L256,126 L256,146 L276,146 L276,126 L296,126 L296,162 L320,162 L320,320 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
                <rect x="46" y="180" width="14" height="22" rx="7" fill="#fbbf24" opacity="0.8"/>
                <rect x="260" y="176" width="14" height="22" rx="7" fill="#fbbf24" opacity="0.8"/>`;
        } else if (s.bg === 'lab') {
            bgLayer = `<rect width="320" height="320" fill="#0b1522"/>
                <g stroke="${bgC}" stroke-width="1.2" opacity="0.24"><line x1="0" y1="64" x2="320" y2="64"/><line x1="0" y1="128" x2="320" y2="128"/><line x1="0" y1="192" x2="320" y2="192"/><line x1="80" y1="0" x2="80" y2="320"/><line x1="240" y1="0" x2="240" y2="320"/></g>
                <rect x="18" y="88" width="46" height="122" rx="8" fill="${bgC}" opacity="0.18" stroke="${bgC}" stroke-width="2"/>
                <rect x="256" y="88" width="46" height="122" rx="8" fill="${bgC}" opacity="0.18" stroke="${bgC}" stroke-width="2"/>`;
        }

        // 2. Back hair & Cape
        let backLayer = '';
        if (s.outfit === 'cape') {
            backLayer += `<path d="M98,194 L62,315 L258,315 L222,194 Z" fill="${accC}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>`;
        }
        if (s.hair === 'long') {
            backLayer += `<path d="M94,${headCy-10} Q84,${headCy+70} 96,${headCy+106} L224,${headCy+106} Q236,${headCy+70} 226,${headCy-10} Q220,${headCy-72} 160,${headCy-72} Q100,${headCy-72} 94,${headCy-10} Z" fill="${hair}" stroke="#111827" stroke-width="3.5"/>`;
        } else if (s.hair === 'bob') {
            backLayer += `<path d="M94,${headCy-6} Q90,${headCy+54} 106,${headCy+62} L214,${headCy+62} Q230,${headCy+54} 226,${headCy-6} Q220,${headCy-70} 160,${headCy-70} Q100,${headCy-70} 94,${headCy-6} Z" fill="${hair}" stroke="#111827" stroke-width="3.5"/>`;
        } else if (s.hair === 'curly') {
            backLayer += `<g fill="${hair}" stroke="#111827" stroke-width="3.5">
                <circle cx="106" cy="${headCy-26}" r="30"/><circle cx="214" cy="${headCy-26}" r="30"/>
                <circle cx="160" cy="${headCy-54}" r="34"/><circle cx="94" cy="${headCy+12}" r="24"/><circle cx="226" cy="${headCy+12}" r="24"/>
            </g>`;
        } else if (s.hair === 'bun') {
            backLayer += `<circle cx="160" cy="${headCy-72}" r="24" fill="${hair}" stroke="#111827" stroke-width="3.5"/>`;
        } else if (s.hair === 'pigtails') {
            backLayer += `<g fill="${hair}" stroke="#111827" stroke-width="3.5">
                <ellipse cx="86" cy="${headCy+16}" rx="20" ry="38" transform="rotate(14 86 ${headCy+16})"/>
                <ellipse cx="234" cy="${headCy+16}" rx="20" ry="38" transform="rotate(-14 234 ${headCy+16})"/>
            </g>`;
        } else if (s.hair === 'ponytail') {
            backLayer += `<path d="M206,${headCy-36} Q256,${headCy-20} 248,${headCy+54} Q236,${headCy+74} 222,${headCy+52} Q224,${headCy+4} 202,${headCy-14} Z" fill="${hair}" stroke="#111827" stroke-width="3.5"/>
                <rect x="208" y="${headCy-34}" width="12" height="16" rx="5" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
        } else if (s.hair === 'wavy') {
            backLayer += `<path d="M92,${headCy-12} Q76,${headCy+22} 92,${headCy+50} Q80,${headCy+76} 102,${headCy+86} L218,${headCy+86} Q240,${headCy+76} 228,${headCy+50} Q244,${headCy+22} 228,${headCy-12} Q220,${headCy-72} 160,${headCy-72} Q100,${headCy-72} 92,${headCy-12} Z" fill="${hair}" stroke="#111827" stroke-width="3.5"/>`;
        } else if (s.hair === 'dreads') {
            backLayer += `<g fill="${hair}" stroke="#111827" stroke-width="3">
                <rect x="86" y="${headCy-12}" width="16" height="92" rx="8"/><rect x="104" y="${headCy-4}" width="16" height="96" rx="8"/>
                <rect x="200" y="${headCy-4}" width="16" height="96" rx="8"/><rect x="218" y="${headCy-12}" width="16" height="92" rx="8"/>
            </g>`;
        } else if (s.hair === 'sage') {
            backLayer += `<path d="M90,${headCy-8} Q78,${headCy+56} 96,${headCy+96} L224,${headCy+96} Q242,${headCy+56} 230,${headCy-8} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>`;
        }

        // 3. Body / Outfit (classic cut-out cartoon torso + feet + mittens)
        const tx = 160;
        const ty = headCy + headR - 6;
        const bw = 54 * torsoW;
        let outfitLayer = `
            <ellipse cx="${tx-22}" cy="296" rx="22" ry="10" fill="#111827"/>
            <ellipse cx="${tx+22}" cy="296" rx="22" ry="10" fill="#111827"/>
            <rect x="${tx-bw+8}" y="${ty+66}" width="${(bw-8)*2}" height="32" rx="6" fill="#1e293b" stroke="#111827" stroke-width="3.2"/>
        `;

        if (s.outfit === 'dress') {
            outfitLayer += `<path d="M${tx-bw+6},${ty} L${tx+bw-6},${ty} L${tx+bw+18},290 L${tx-bw-18},290 Z" fill="${outC}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
                <rect x="${tx-bw+2}" y="${ty+44}" width="${(bw-2)*2}" height="10" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
        } else {
            outfitLayer += `<path d="M${tx-bw+4},${ty} Q${tx},${ty-8} ${tx+bw-4},${ty} L${tx+bw+12},${ty+78} Q${tx},${ty+86} ${tx-bw-12},${ty+78} Z" fill="${outC}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>`;
            if (s.outfit === 'hoodie') {
                outfitLayer += `<line x1="${tx-10}" y1="${ty+8}" x2="${tx-10}" y2="${ty+34}" stroke="${accC}" stroke-width="3.2" stroke-linecap="round"/>
                    <line x1="${tx+10}" y1="${ty+8}" x2="${tx+10}" y2="${ty+34}" stroke="${accC}" stroke-width="3.2" stroke-linecap="round"/>
                    <rect x="${tx-26}" y="${ty+46}" width="52" height="22" rx="6" fill="rgba(0,0,0,0.16)" stroke="#111827" stroke-width="2"/>`;
            } else if (s.outfit === 'jacket') {
                outfitLayer += `<rect x="${tx-15}" y="${ty+4}" width="30" height="74" fill="#f8fafc" stroke="#111827" stroke-width="2.5"/>
                    <line x1="${tx-15}" y1="${ty+4}" x2="${tx-15}" y2="${ty+78}" stroke="#111827" stroke-width="3"/>
                    <line x1="${tx+15}" y1="${ty+4}" x2="${tx+15}" y2="${ty+78}" stroke="#111827" stroke-width="3"/>`;
            } else if (s.outfit === 'suit') {
                outfitLayer += `<polygon points="${tx-16},${ty+2} ${tx+16},${ty+2} ${tx},${ty+42}" fill="#ffffff" stroke="#111827" stroke-width="2.5"/>
                    <polygon points="${tx-5},${ty+6} ${tx+5},${ty+6} ${tx+7},${ty+48} ${tx},${ty+58} ${tx-7},${ty+48}" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
            } else if (s.outfit === 'trench') {
                outfitLayer += `<polygon points="${tx-26},${ty+2} ${tx-4},${ty+34} ${tx-28},${ty+34}" fill="rgba(0,0,0,0.22)" stroke="#111827" stroke-width="2.2"/>
                    <polygon points="${tx+26},${ty+2} ${tx+4},${ty+34} ${tx+28},${ty+34}" fill="rgba(0,0,0,0.22)" stroke="#111827" stroke-width="2.2"/>
                    <circle cx="${tx-10}" cy="${ty+46}" r="3.5" fill="#111827"/><circle cx="${tx+10}" cy="${ty+46}" r="3.5" fill="#111827"/>
                    <circle cx="${tx-10}" cy="${ty+62}" r="3.5" fill="#111827"/><circle cx="${tx+10}" cy="${ty+62}" r="3.5" fill="#111827"/>`;
            } else if (s.outfit === 'scifi') {
                outfitLayer += `<path d="M${tx-36},${ty+24} L${tx+36},${ty+24} M${tx},${ty+24} L${tx},${ty+78}" stroke="${accC}" stroke-width="4" stroke-linecap="round"/>
                    <circle cx="${tx}" cy="${ty+34}" r="9" fill="#0f172a" stroke="${accC}" stroke-width="3"/>`;
            } else if (s.outfit === 'tshirt') {
                outfitLayer += `<path d="M${tx-18},${ty} Q${tx},${ty+16} ${tx+18},${ty}" fill="${skin}" stroke="#111827" stroke-width="2.5"/>
                    <circle cx="${tx}" cy="${ty+40}" r="12" fill="${accC}" opacity="0.9"/>`;
            } else if (s.outfit === 'western') {
                outfitLayer += `<polygon points="${tx-16},${ty+2} ${tx+16},${ty+2} ${tx+14},${ty+76} ${tx-14},${ty+76}" fill="#f5e6d3" stroke="#111827" stroke-width="2.2"/>
                    <polygon points="${tx-22},${ty+2} ${tx+22},${ty+2} ${tx},${ty+26}" fill="${accC}" stroke="#111827" stroke-width="2.4"/>
                    <line x1="${tx-16}" y1="${ty+2}" x2="${tx-16}" y2="${ty+76}" stroke="#111827" stroke-width="3"/>
                    <line x1="${tx+16}" y1="${ty+2}" x2="${tx+16}" y2="${ty+76}" stroke="#111827" stroke-width="3"/>
                    <circle cx="${tx-24}" cy="${ty+30}" r="5" fill="#fbbf24" stroke="#111827" stroke-width="1.8"/>`;
            } else if (s.outfit === 'turtleneck') {
                outfitLayer += `<rect x="${tx-22}" y="${ty-10}" width="44" height="16" rx="5" fill="${outC}" stroke="#111827" stroke-width="3"/>
                    <line x1="${tx-18}" y1="${ty-2}" x2="${tx+18}" y2="${ty-2}" stroke="rgba(0,0,0,0.22)" stroke-width="2"/>`;
            } else if (s.outfit === 'labcoat') {
                outfitLayer += `<path d="M${tx-bw+4},${ty} Q${tx},${ty-8} ${tx+bw-4},${ty} L${tx+bw+14},${ty+86} Q${tx},${ty+92} ${tx-bw-14},${ty+86} Z" fill="#f8fafc" stroke="#111827" stroke-width="3.4"/>
                    <polygon points="${tx-14},${ty+2} ${tx+14},${ty+2} ${tx},${ty+42}" fill="${outC}" stroke="#111827" stroke-width="2.2"/>
                    <rect x="${tx+16}" y="${ty+34}" width="18" height="12" rx="2" fill="${accC}" stroke="#111827" stroke-width="1.8"/>`;
            } else if (s.outfit === 'uniform') {
                outfitLayer += `<rect x="${tx-bw+6}" y="${ty+2}" width="24" height="9" rx="3" fill="${accC}" stroke="#111827" stroke-width="2"/>
                    <rect x="${tx+bw-30}" y="${ty+2}" width="24" height="9" rx="3" fill="${accC}" stroke="#111827" stroke-width="2"/>
                    <rect x="${tx-bw-2}" y="${ty+50}" width="${(bw+2)*2}" height="10" fill="#111827"/>
                    <rect x="${tx-8}" y="${ty+49}" width="16" height="12" rx="2" fill="${accC}" stroke="#111827" stroke-width="2"/>
                    <rect x="${tx+14}" y="${ty+22}" width="16" height="6" fill="${accC}" stroke="#111827" stroke-width="1.5"/>`;
            } else if (s.outfit === 'armor') {
                outfitLayer += `<path d="M${tx-bw+4},${ty} L${tx+bw-4},${ty} L${tx+bw+8},${ty+78} L${tx-bw-8},${ty+78} Z" fill="#94a3b8" stroke="#111827" stroke-width="3.5"/>
                    <path d="M${tx-bw+10},${ty+22} Q${tx},${ty+34} ${tx+bw-10},${ty+22}" fill="none" stroke="#111827" stroke-width="3"/>
                    <polygon points="${tx},${ty+34} ${tx+12},${ty+52} ${tx},${ty+66} ${tx-12},${ty+52}" fill="${accC}" stroke="#111827" stroke-width="2.2"/>
                    <ellipse cx="${tx-bw}" cy="${ty+10}" rx="16" ry="12" fill="#cbd5e1" stroke="#111827" stroke-width="3"/>
                    <ellipse cx="${tx+bw}" cy="${ty+10}" rx="16" ry="12" fill="#cbd5e1" stroke="#111827" stroke-width="3"/>`;
            } else if (s.outfit === 'mage') {
                outfitLayer += `<path d="M${tx-bw+2},${ty} L${tx+bw-2},${ty} L${tx+bw+22},294 L${tx-bw-22},294 Z" fill="${outC}" stroke="#111827" stroke-width="3.5"/>
                    <path d="M${tx-10},${ty} L${tx-14},292 M${tx+10},${ty} L${tx+14},292" stroke="${accC}" stroke-width="4"/>
                    <circle cx="${tx}" cy="${ty+30}" r="8" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
            } else if (s.outfit === 'kimono') {
                outfitLayer += `<path d="M${tx-bw+10},${ty} L${tx+14},${ty+54} M${tx+bw-10},${ty} L${tx-14},${ty+54}" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>
                    <rect x="${tx-bw-4}" y="${ty+46}" width="${(bw+4)*2}" height="16" fill="${accC}" stroke="#111827" stroke-width="2.6"/>`;
            } else if (s.outfit === 'gala') {
                outfitLayer += `<path d="M${tx-bw+8},${ty+10} L${tx+bw-8},${ty+10} L${tx+bw+20},294 L${tx-bw-20},294 Z" fill="${outC}" stroke="#111827" stroke-width="3.5"/>
                    <path d="M${tx-22},${ty+10} Q${tx},${ty+30} ${tx+22},${ty+10}" fill="${skin}" stroke="#111827" stroke-width="2.2"/>
                    <circle cx="${tx}" cy="${ty+34}" r="6" fill="${accC}" stroke="#111827" stroke-width="1.8"/>`;
            }
        }

        // 3b. Neck / Collar accessories (V146)
        let neckLayer = '';
        if (s.neck === 'scarf') {
            neckLayer = `<rect x="${tx-36}" y="${ty-6}" width="72" height="18" rx="9" fill="${accC}" stroke="#111827" stroke-width="3"/>
                <path d="M${tx+12},${ty+8} L${tx+26},${ty+44} L${tx+10},${ty+48} L${tx-2},${ty+10} Z" fill="${accC}" stroke="#111827" stroke-width="2.8" stroke-linejoin="round"/>`;
        } else if (s.neck === 'bandana') {
            neckLayer = `<polygon points="${tx-32},${ty-2} ${tx+32},${ty-2} ${tx},${ty+32}" fill="${accC}" stroke="#111827" stroke-width="2.8" stroke-linejoin="round"/>`;
        } else if (s.neck === 'tie') {
            neckLayer = `<polygon points="${tx-7},${ty} ${tx+7},${ty} ${tx+9},${ty+46} ${tx},${ty+58} ${tx-9},${ty+46}" fill="${accC}" stroke="#111827" stroke-width="2.4"/>`;
        } else if (s.neck === 'bowtie') {
            neckLayer = `<polygon points="${tx-22},${ty-4} ${tx},${ty+6} ${tx-22},${ty+16}" fill="${accC}" stroke="#111827" stroke-width="2.4"/>
                <polygon points="${tx+22},${ty-4} ${tx},${ty+6} ${tx+22},${ty+16}" fill="${accC}" stroke="#111827" stroke-width="2.4"/>
                <circle cx="${tx}" cy="${ty+6}" r="5.5" fill="${accC}" stroke="#111827" stroke-width="2.2"/>`;
        } else if (s.neck === 'pendant') {
            neckLayer = `<path d="M${tx-20},${ty-2} Q${tx},${ty+26} ${tx+20},${ty-2}" fill="none" stroke="#e2e8f0" stroke-width="2.6"/>
                <polygon points="${tx},${ty+12} ${tx+9},${ty+24} ${tx},${ty+34} ${tx-9},${ty+24}" fill="${accC}" stroke="#111827" stroke-width="2.2"/>`;
        } else if (s.neck === 'choker') {
            neckLayer = `<rect x="${tx-28}" y="${ty-7}" width="56" height="10" rx="4" fill="#111827" stroke="#000000" stroke-width="1.8"/>
                <circle cx="${tx}" cy="${ty-2}" r="4.5" fill="${accC}"/>`;
        } else if (s.neck === 'medal') {
            neckLayer = `<path d="M${tx-18},${ty-2} L${tx},${ty+22} L${tx+18},${ty-2}" fill="none" stroke="${accC}" stroke-width="5"/>
                <circle cx="${tx}" cy="${ty+28}" r="10" fill="#fbbf24" stroke="#111827" stroke-width="2.4"/>
                <circle cx="${tx}" cy="${ty+28}" r="4" fill="${accC}"/>`;
        }

        // Cute mittens / hands
        const handColor = (s.outfit === 'scifi' || s.outfit === 'hoodie') ? accC : skin;
        outfitLayer += `
            <circle cx="${tx-bw-12}" cy="${ty+54}" r="14" fill="${handColor}" stroke="#111827" stroke-width="3.2"/>
            <circle cx="${tx+bw+12}" cy="${ty+54}" r="14" fill="${handColor}" stroke="#111827" stroke-width="3.2"/>
        `;

        // 4. Head
        let headLayer = `<circle cx="160" cy="${headCy}" r="${headR}" fill="${skin}" stroke="#111827" stroke-width="3.8"/>`;

        // 5. Facial details (under eyes/mouth or cheeks)
        if (s.facial === 'blush') {
            headLayer += `<ellipse cx="122" cy="${headCy+18}" rx="12" ry="7" fill="#fb7185" opacity="0.45"/>
                <ellipse cx="198" cy="${headCy+18}" rx="12" ry="7" fill="#fb7185" opacity="0.45"/>`;
        } else if (s.facial === 'freckles') {
            headLayer += `<g fill="#8c5332" opacity="0.72">
                <circle cx="120" cy="${headCy+15}" r="2"/><circle cx="128" cy="${headCy+19}" r="1.8"/><circle cx="135" cy="${headCy+14}" r="1.9"/>
                <circle cx="185" cy="${headCy+14}" r="1.9"/><circle cx="192" cy="${headCy+19}" r="1.8"/><circle cx="200" cy="${headCy+15}" r="2"/>
            </g>`;
        } else if (s.facial === 'scar') {
            headLayer += `<path d="M188,${headCy-18} L200,${headCy+24}" stroke="#b91c1c" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M187,${headCy-2} L199,${headCy-6} M190,${headCy+10} L202,${headCy+6}" stroke="#b91c1c" stroke-width="2" stroke-linecap="round"/>`;
        } else if (s.facial === 'stubble') {
            headLayer += `<path d="M106,${headCy+18} Q160,${headCy+76} 214,${headCy+18} Q202,${headCy+58} 160,${headCy+64} Q118,${headCy+58} 106,${headCy+18} Z" fill="${hair}" opacity="0.34"/>`;
        } else if (s.facial === 'fullbeard') {
            headLayer += `<path d="M100,${headCy+12} Q160,${headCy+96} 220,${headCy+12} Q210,${headCy+64} 160,${headCy+76} Q110,${headCy+64} 100,${headCy+12} Z" fill="${hair}" stroke="#111827" stroke-width="3"/>`;
        } else if (s.facial === 'earrings') {
            headLayer += `<circle cx="${160-headR-2}" cy="${headCy+18}" r="7" fill="none" stroke="#fbbf24" stroke-width="3.2"/>
                <circle cx="${160+headR+2}" cy="${headCy+18}" r="7" fill="none" stroke="#fbbf24" stroke-width="3.2"/>`;
        } else if (s.facial === 'tattoo') {
            headLayer += `<path d="M114,${headCy+14} L124,${headCy+22} L118,${headCy+30} M122,${headCy+14} L130,${headCy+26}" stroke="#1e293b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
                <path d="M148,${headCy+headR-4} L160,${headCy+headR+8} L172,${headCy+headR-4}" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        } else if (s.facial === 'goatee') {
            headLayer += `<path d="M144,${headCy+38} Q160,${headCy+68} 176,${headCy+38} Q160,${headCy+52} 144,${headCy+38} Z" fill="${hair}" stroke="#111827" stroke-width="2.4"/>`;
        } else if (s.facial === 'longbeard') {
            headLayer += `<path d="M104,${headCy+14} Q160,${headCy+124} 216,${headCy+14} Q198,${headCy+74} 160,${headCy+110} Q122,${headCy+74} 104,${headCy+14} Z" fill="${hair}" stroke="#111827" stroke-width="3"/>`;
        } else if (s.facial === 'bandaid') {
            headLayer += `<g transform="translate(194,${headCy+16}) rotate(-18)">
                <rect x="-13" y="-6" width="26" height="12" rx="4" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
                <rect x="-5" y="-5" width="10" height="10" fill="#fef3c7"/>
            </g>`;
        } else if (s.facial === 'makeup') {
            headLayer += `<ellipse cx="141" cy="${headCy-2}" rx="22" ry="25" fill="#1e1b4b" opacity="0.32" transform="rotate(-10 141 ${headCy-2})"/>
                <ellipse cx="179" cy="${headCy-2}" rx="22" ry="25" fill="#1e1b4b" opacity="0.32" transform="rotate(10 179 ${headCy-2})"/>`;
        }

        // 6. Eyes (SP-Studio iconic large tilted oval eyes!)
        const ey = headCy - 2;
        let eyesLayer = '';
        if (s.eyes === 'happy') {
            eyesLayer = `<path d="M126,${ey+2} Q140,${ey-14} 154,${ey+2}" fill="none" stroke="#111827" stroke-width="4.2" stroke-linecap="round"/>
                <path d="M166,${ey+2} Q180,${ey-14} 194,${ey+2}" fill="none" stroke="#111827" stroke-width="4.2" stroke-linecap="round"/>`;
        } else if (s.eyes === 'wink') {
            eyesLayer = `<ellipse cx="141" cy="${ey}" rx="17" ry="21" fill="#ffffff" stroke="#111827" stroke-width="3" transform="rotate(-10 141 ${ey})"/>
                <circle cx="145" cy="${ey}" r="4.8" fill="${eyeC}"/>
                <path d="M166,${ey+2} Q180,${ey-12} 194,${ey+2}" fill="none" stroke="#111827" stroke-width="4.2" stroke-linecap="round"/>`;
        } else if (s.eyes === 'cyber') {
            eyesLayer = `<ellipse cx="141" cy="${ey}" rx="17" ry="21" fill="#0f172a" stroke="#111827" stroke-width="3" transform="rotate(-10 141 ${ey})"/>
                <ellipse cx="179" cy="${ey}" rx="17" ry="21" fill="#0f172a" stroke="#111827" stroke-width="3" transform="rotate(10 179 ${ey})"/>
                <circle cx="144" cy="${ey}" r="6" fill="${eyeC}"/><circle cx="176" cy="${ey}" r="6" fill="${eyeC}"/>
                <circle cx="146" cy="${ey-2}" r="2" fill="#ffffff"/><circle cx="178" cy="${ey-2}" r="2" fill="#ffffff"/>`;
        } else if (s.eyes === 'closed') {
            eyesLayer = `<path d="M126,${ey+2} Q140,${ey+10} 154,${ey+2}" fill="none" stroke="#111827" stroke-width="3.8" stroke-linecap="round"/>
                <path d="M166,${ey+2} Q180,${ey+10} 194,${ey+2}" fill="none" stroke="#111827" stroke-width="3.8" stroke-linecap="round"/>`;
        } else {
            const pSize = s.eyes === 'wide' ? 3.4 : 4.8;
            eyesLayer = `<ellipse cx="141" cy="${ey}" rx="17" ry="21" fill="#ffffff" stroke="#111827" stroke-width="3" transform="rotate(-10 141 ${ey})"/>
                <ellipse cx="179" cy="${ey}" rx="17" ry="21" fill="#ffffff" stroke="#111827" stroke-width="3" transform="rotate(10 179 ${ey})"/>
                <circle cx="145" cy="${ey+1}" r="${pSize}" fill="${eyeC}"/><circle cx="175" cy="${ey+1}" r="${pSize}" fill="${eyeC}"/>`;
            if (s.eyes === 'serious' || s.eyes === 'determined') {
                eyesLayer += `<path d="M122,${ey-16} L157,${ey-11}" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
                    <path d="M163,${ey-11} L198,${ey-16}" stroke="#111827" stroke-width="4" stroke-linecap="round"/>`;
                if (s.eyes === 'determined') {
                    eyesLayer += `<circle cx="147" cy="${ey-2}" r="1.8" fill="#ffffff"/><circle cx="177" cy="${ey-2}" r="1.8" fill="#ffffff"/>`;
                }
            } else if (s.eyes === 'angry') {
                eyesLayer += `<path d="M122,${ey-22} L158,${ey-8}" stroke="#111827" stroke-width="4.5" stroke-linecap="round"/>
                    <path d="M198,${ey-22} L162,${ey-8}" stroke="#111827" stroke-width="4.5" stroke-linecap="round"/>`;
            } else if (s.eyes === 'sad') {
                eyesLayer += `<path d="M124,${ey-10} L156,${ey-18}" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>
                    <path d="M196,${ey-10} L164,${ey-18}" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>
                    <circle cx="148" cy="${ey+12}" r="2.6" fill="#38bdf8" opacity="0.85"/>`;
            } else if (s.eyes === 'skeptic') {
                eyesLayer += `<line x1="124" y1="${ey-8}" x2="158" y2="${ey-8}" stroke="#111827" stroke-width="3.2"/>
                    <path d="M164,${ey-18} Q180,${ey-26} 196,${ey-14}" fill="none" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>`;
            } else if (s.eyes === 'tired') {
                eyesLayer += `<path d="M124,${ey-6} L158,${ey-6}" stroke="#111827" stroke-width="3"/>
                    <path d="M162,${ey-6} L196,${ey-6}" stroke="#111827" stroke-width="3"/>
                    <path d="M128,${ey+23} Q141,${ey+27} 152,${ey+23}" fill="none" stroke="#64748b" stroke-width="2.2"/>
                    <path d="M168,${ey+23} Q179,${ey+27} 192,${ey+23}" fill="none" stroke="#64748b" stroke-width="2.2"/>`;
            }
        }

        // 6b. Dedicated Eyebrows layer (V146)
        let eyebrowsLayer = '';
        const by = ey - 24;
        if (s.eyebrows === 'natural') {
            eyebrowsLayer = `<path d="M125,${by+2} Q140,${by-4} 155,${by+1}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M165,${by+1} Q180,${by-4} 195,${by+2}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>`;
        } else if (s.eyebrows === 'angry') {
            eyebrowsLayer = `<path d="M124,${by-4} L156,${by+7}" stroke="${hair}" stroke-width="4.5" stroke-linecap="round"/>
                <path d="M196,${by-4} L164,${by+7}" stroke="${hair}" stroke-width="4.5" stroke-linecap="round"/>`;
        } else if (s.eyebrows === 'worried') {
            eyebrowsLayer = `<path d="M124,${by+6} Q140,${by} 155,${by-5}" fill="none" stroke="${hair}" stroke-width="3.6" stroke-linecap="round"/>
                <path d="M196,${by+6} Q180,${by} 165,${by-5}" fill="none" stroke="${hair}" stroke-width="3.6" stroke-linecap="round"/>`;
        } else if (s.eyebrows === 'raised') {
            eyebrowsLayer = `<path d="M125,${by-4} Q140,${by-14} 155,${by-4}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>
                <path d="M165,${by-4} Q180,${by-14} 195,${by-4}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>`;
        } else if (s.eyebrows === 'thick') {
            eyebrowsLayer = `<rect x="124" y="${by-4}" width="32" height="8" rx="4" fill="${hair}" stroke="#111827" stroke-width="1.5"/>
                <rect x="164" y="${by-4}" width="32" height="8" rx="4" fill="${hair}" stroke="#111827" stroke-width="1.5"/>`;
        } else if (s.eyebrows === 'skeptic') {
            eyebrowsLayer = `<line x1="125" y1="${by+2}" x2="155" y2="${by+2}" stroke="${hair}" stroke-width="3.8" stroke-linecap="round"/>
                <path d="M165,${by+1} Q180,${by-12} 196,${by-2}" fill="none" stroke="${hair}" stroke-width="3.8" stroke-linecap="round"/>`;
        }

        // 7. Mouth + Mustache
        const my = headCy + 34;
        let mouthLayer = '';
        if (s.mouth === 'smile') {
            mouthLayer = `<path d="M144,${my-3} Q160,${my+12} 176,${my-3}" fill="none" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>`;
        } else if (s.mouth === 'neutral') {
            mouthLayer = `<line x1="146" y1="${my+2}" x2="174" y2="${my+2}" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>`;
        } else if (s.mouth === 'laugh') {
            mouthLayer = `<path d="M140,${my-6} Q160,${my+22} 180,${my-6} Z" fill="#7f1d1d" stroke="#111827" stroke-width="3"/>
                <path d="M145,${my-4} L175,${my-4} L173,${my+1} L147,${my+1} Z" fill="#ffffff"/>`;
        } else if (s.mouth === 'surprised') {
            mouthLayer = `<ellipse cx="160" cy="${my+2}" rx="9" ry="11" fill="#111827"/>`;
        } else if (s.mouth === 'frown') {
            mouthLayer = `<path d="M144,${my+8} Q160,${my-7} 176,${my+8}" fill="none" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>`;
        } else if (s.mouth === 'smirk') {
            mouthLayer = `<path d="M146,${my+4} Q164,${my+6} 177,${my-5}" fill="none" stroke="#111827" stroke-width="3.6" stroke-linecap="round"/>`;
        } else if (s.mouth === 'pout') {
            mouthLayer = `<path d="M150,${my+2} Q160,${my-4} 170,${my+2}" fill="none" stroke="#111827" stroke-width="3.5" stroke-linecap="round"/>`;
        } else if (s.mouth === 'shy') {
            mouthLayer = `<path d="M150,${my} Q160,${my+7} 170,${my}" fill="none" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/>`;
        } else if (s.mouth === 'shout') {
            mouthLayer = `<path d="M140,${my+10} Q160,${my-16} 180,${my+10} Q160,${my+20} 140,${my+10} Z" fill="#7f1d1d" stroke="#111827" stroke-width="3"/>
                <rect x="148" y="${my-3}" width="24" height="5" rx="2" fill="#ffffff"/>`;
        } else if (s.mouth === 'grit') {
            mouthLayer = `<rect x="142" y="${my-4}" width="36" height="12" rx="4" fill="#ffffff" stroke="#111827" stroke-width="3"/>
                <line x1="142" y1="${my+2}" x2="178" y2="${my+2}" stroke="#111827" stroke-width="2"/>
                <line x1="154" y1="${my-4}" x2="154" y2="${my+8}" stroke="#111827" stroke-width="1.8"/>
                <line x1="166" y1="${my-4}" x2="166" y2="${my+8}" stroke="#111827" stroke-width="1.8"/>`;
        } else if (s.mouth === 'whistle') {
            mouthLayer = `<circle cx="160" cy="${my+2}" r="5.5" fill="#111827"/>`;
        }

        if (s.facial === 'mustache') {
            mouthLayer += `<path d="M134,${my-6} Q148,${my-16} 160,${my-8} Q172,${my-16} 186,${my-6} Q172,${my+2} 160,${my-2} Q148,${my+2} 134,${my-6} Z" fill="${hair}" stroke="#111827" stroke-width="2.2"/>`;
        }

        // 8. Front Hair
        let frontHair = '';
        if (s.hair === 'short') {
            frontHair = `<path d="M98,${headCy-12} Q102,${headCy-72} 160,${headCy-70} Q218,${headCy-72} 222,${headCy-12} Q202,${headCy-38} 160,${headCy-36} Q118,${headCy-38} 98,${headCy-12} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>`;
        } else if (s.hair === 'spiky') {
            frontHair = `<path d="M96,${headCy-14} L106,${headCy-56} L124,${headCy-46} L142,${headCy-78} L160,${headCy-54} L180,${headCy-78} L196,${headCy-48} L214,${headCy-58} L224,${headCy-14} Q198,${headCy-34} 160,${headCy-32} Q122,${headCy-34} 96,${headCy-14} Z" fill="${hair}" stroke="#111827" stroke-width="3.2" stroke-linejoin="round"/>`;
        } else if (s.hair === 'long' || s.hair === 'bob' || s.hair === 'bun' || s.hair === 'pigtails' || s.hair === 'ponytail' || s.hair === 'wavy' || s.hair === 'dreads') {
            frontHair = `<path d="M98,${headCy-12} Q106,${headCy-68} 160,${headCy-68} Q214,${headCy-68} 222,${headCy-12} Q194,${headCy-42} 160,${headCy-34} Q126,${headCy-42} 98,${headCy-12} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>`;
        } else if (s.hair === 'undercut') {
            frontHair = `<path d="M116,${headCy-44} Q124,${headCy-76} 174,${headCy-74} Q208,${headCy-66} 214,${headCy-32} Q178,${headCy-46} 116,${headCy-44} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>`;
        } else if (s.hair === 'slick') {
            frontHair = `<path d="M98,${headCy-18} Q100,${headCy-74} 166,${headCy-72} Q220,${headCy-70} 222,${headCy-18} Q190,${headCy-48} 136,${headCy-44} Q116,${headCy-42} 98,${headCy-18} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>
                <path d="M126,${headCy-56} Q160,${headCy-62} 194,${headCy-52}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-linecap="round"/>`;
        } else if (s.hair === 'sage') {
            frontHair = `<path d="M96,${headCy-10} Q102,${headCy-54} 128,${headCy-48} Q116,${headCy-28} 96,${headCy-10} Z M224,${headCy-10} Q218,${headCy-54} 192,${headCy-48} Q204,${headCy-28} 224,${headCy-10} Z" fill="${hair}" stroke="#111827" stroke-width="3"/>`;
        } else if (s.hair === 'fringe') {
            frontHair = `<path d="M96,${headCy-10} Q106,${headCy-72} 160,${headCy-70} Q216,${headCy-70} 224,${headCy-8} Q196,${headCy-30} 174,${headCy-16} Q140,${headCy-44} 96,${headCy-10} Z" fill="${hair}" stroke="#111827" stroke-width="3.2"/>`;
        } else if (s.hair === 'mohawk') {
            frontHair = `<path d="M144,${headCy-56} L146,${headCy-92} L160,${headCy-82} L174,${headCy-92} L176,${headCy-56} Z" fill="${hair}" stroke="#111827" stroke-width="3.2" stroke-linejoin="round"/>`;
        }

        // 9. Glasses / Mask
        let glassesLayer = '';
        if (s.glasses === 'round') {
            glassesLayer = `<g fill="rgba(255,255,255,0.16)" stroke="${accC}" stroke-width="3.5">
                <circle cx="139" cy="${ey}" r="18"/><circle cx="181" cy="${ey}" r="18"/>
                <line x1="157" y1="${ey}" x2="163" y2="${ey}"/>
            </g>`;
        } else if (s.glasses === 'square') {
            glassesLayer = `<g fill="rgba(255,255,255,0.16)" stroke="${accC}" stroke-width="3.5">
                <rect x="119" y="${ey-15}" width="38" height="28" rx="4"/><rect x="163" y="${ey-15}" width="38" height="28" rx="4"/>
                <line x1="157" y1="${ey-2}" x2="163" y2="${ey-2}"/>
            </g>`;
        } else if (s.glasses === 'sunglasses') {
            glassesLayer = `<g stroke="#111827" stroke-width="3">
                <rect x="117" y="${ey-14}" width="40" height="26" rx="7" fill="#0f172a"/>
                <rect x="163" y="${ey-14}" width="40" height="26" rx="7" fill="#0f172a"/>
                <line x1="157" y1="${ey-4}" x2="163" y2="${ey-4}" stroke-width="3.5"/>
                <line x1="124" y1="${ey-8}" x2="134" y2="${ey-8}" stroke="#ffffff" stroke-width="2" opacity="0.5"/>
                <line x1="170" y1="${ey-8}" x2="180" y2="${ey-8}" stroke="#ffffff" stroke-width="2" opacity="0.5"/>
            </g>`;
        } else if (s.glasses === 'eyepatch') {
            glassesLayer = `<line x1="106" y1="${ey-28}" x2="212" y2="${ey+18}" stroke="#111827" stroke-width="4.5"/>
                <ellipse cx="179" cy="${ey}" rx="20" ry="18" fill="#111827"/>`;
        } else if (s.glasses === 'visor') {
            glassesLayer = `<rect x="114" y="${ey-13}" width="92" height="24" rx="10" fill="${accC}" opacity="0.82" stroke="#111827" stroke-width="3"/>
                <line x1="126" y1="${ey-4}" x2="194" y2="${ey-4}" stroke="#ffffff" stroke-width="3" opacity="0.7" stroke-linecap="round"/>`;
        } else if (s.glasses === 'aviator') {
            glassesLayer = `<g stroke="${accC}" stroke-width="3">
                <path d="M116,${ey-12} L156,${ey-12} L152,${ey+12} Q136,${ey+20} 118,${ey+8} Z" fill="rgba(15,23,42,0.72)"/>
                <path d="M164,${ey-12} L204,${ey-12} L202,${ey+8} Q184,${ey+20} 168,${ey+12} Z" fill="rgba(15,23,42,0.72)"/>
                <line x1="156" y1="${ey-9}" x2="164" y2="${ey-9}"/>
            </g>`;
        } else if (s.glasses === 'monocle') {
            glassesLayer = `<circle cx="180" cy="${ey}" r="19" fill="rgba(255,255,255,0.16)" stroke="#fbbf24" stroke-width="3.5"/>
                <path d="M198,${ey+6} Q208,${ey+36} 200,${ey+64}" fill="none" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="3,2"/>`;
        } else if (s.glasses === 'heromask') {
            glassesLayer = `<path d="M104,${ey-12} Q132,${ey-22} 160,${ey-10} Q188,${ey-22} 216,${ey-12} L210,${ey+14} Q184,${ey+20} 160,${ey+8} Q136,${ey+20} 110,${ey+14} Z" fill="${accC}" stroke="#111827" stroke-width="3"/>
                <ellipse cx="141" cy="${ey}" rx="12" ry="9" fill="#ffffff" stroke="#111827" stroke-width="2.2"/>
                <ellipse cx="179" cy="${ey}" rx="12" ry="9" fill="#ffffff" stroke="#111827" stroke-width="2.2"/>`;
        } else if (s.glasses === 'cybermask') {
            glassesLayer = `<path d="M116,${my-12} Q160,${my-20} 204,${my-12} L196,${my+22} Q160,${my+32} 124,${my+22} Z" fill="#1e293b" stroke="#111827" stroke-width="3"/>
                <line x1="138" y1="${my+2}" x2="182" y2="${my+2}" stroke="${accC}" stroke-width="3.5" stroke-linecap="round"/>
                <line x1="146" y1="${my+10}" x2="174" y2="${my+10}" stroke="${accC}" stroke-width="2.5" stroke-linecap="round"/>`;
        }

        // 10. Hat / Headgear
        let hatLayer = '';
        const hy = headCy - headR + 18;
        if (s.hat === 'beanie') {
            hatLayer = `<path d="M96,${hy+12} Q100,${hy-42} 160,${hy-42} Q220,${hy-42} 224,${hy+12} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5"/>
                <rect x="92" y="${hy+4}" width="136" height="18" rx="8" fill="${accC}" stroke="#111827" stroke-width="3.2"/>
                <circle cx="160" cy="${hy-46}" r="13" fill="${accC}" stroke="#111827" stroke-width="3"/>`;
        } else if (s.hat === 'cap') {
            hatLayer = `<path d="M96,${hy+12} Q100,${hy-38} 160,${hy-38} Q220,${hy-38} 224,${hy+12} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5"/>
                <path d="M94,${hy+10} Q160,${hy-4} 246,${hy+14} Q224,${hy+26} 160,${hy+20} Q112,${hy+20} 94,${hy+10} Z" fill="${accC}" stroke="#111827" stroke-width="3.2"/>`;
        } else if (s.hat === 'cowboy') {
            hatLayer = `<path d="M114,${hy+10} L124,${hy-34} Q160,${hy-24} 196,${hy-34} L206,${hy+10} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5" stroke-linejoin="round"/>
                <path d="M74,${hy+8} Q160,${hy+26} 246,${hy+8} Q238,${hy+22} 160,${hy+26} Q82,${hy+22} 74,${hy+8} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5"/>
                <rect x="115" y="${hy-2}" width="90" height="9" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
        } else if (s.hat === 'crown') {
            hatLayer = `<polygon points="116,${hy+4} 112,${hy-30} 138,${hy-12} 160,${hy-38} 182,${hy-12} 208,${hy-30} 204,${hy+4}" fill="#fbbf24" stroke="#111827" stroke-width="3.2" stroke-linejoin="round"/>
                <circle cx="160" cy="${hy-10}" r="5" fill="#ef4444"/>`;
        } else if (s.hat === 'beret') {
            hatLayer = `<ellipse cx="154" cy="${hy-6}" rx="68" ry="22" fill="${hatC}" stroke="#111827" stroke-width="3.5" transform="rotate(-10 154 ${hy-6})"/>
                <line x1="152" y1="${hy-26}" x2="156" y2="${hy-36}" stroke="#111827" stroke-width="4" stroke-linecap="round"/>`;
        } else if (s.hat === 'hood') {
            hatLayer = `<path d="M88,${headCy+56} Q82,${headCy-74} 160,${headCy-78} Q238,${headCy-74} 232,${headCy+56} L216,${headCy+62} Q220,${headCy-54} 160,${headCy-58} Q100,${headCy-54} 104,${headCy+62} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5"/>`;
        } else if (s.hat === 'helmet') {
            hatLayer = `<path d="M90,${headCy+10} Q90,${headCy-76} 160,${headCy-76} Q230,${headCy-76} 230,${headCy+10} Q218,${headCy-36} 160,${headCy-36} Q102,${headCy-36} 90,${headCy+10} Z" fill="${hatC}" stroke="#111827" stroke-width="3.5"/>
                <rect x="148" y="${headCy-72}" width="24" height="32" rx="4" fill="${accC}" stroke="#111827" stroke-width="2.5"/>`;
        } else if (s.hat === 'fedora') {
            hatLayer = `<path d="M110,${hy+10} L122,${hy-30} Q160,${hy-38} 198,${hy-30} L210,${hy+10} Z" fill="${hatC}" stroke="#111827" stroke-width="3.4"/>
                <rect x="111" y="${hy-4}" width="98" height="10" fill="${accC}" stroke="#111827" stroke-width="2"/>
                <ellipse cx="160" cy="${hy+10}" rx="82" ry="12" fill="${hatC}" stroke="#111827" stroke-width="3.4"/>`;
        } else if (s.hat === 'tophat') {
            hatLayer = `<rect x="118" y="${hy-54}" width="84" height="62" rx="4" fill="${hatC}" stroke="#111827" stroke-width="3.4"/>
                <rect x="118" y="${hy-6}" width="84" height="11" fill="${accC}" stroke="#111827" stroke-width="2"/>
                <ellipse cx="160" cy="${hy+8}" rx="74" ry="10" fill="${hatC}" stroke="#111827" stroke-width="3.4"/>`;
        } else if (s.hat === 'wizard') {
            hatLayer = `<polygon points="102,${hy+12} 168,${hy-76} 218,${hy+12}" fill="${hatC}" stroke="#111827" stroke-width="3.4" stroke-linejoin="round"/>
                <ellipse cx="160" cy="${hy+12}" rx="84" ry="13" fill="${hatC}" stroke="#111827" stroke-width="3.4"/>
                <polygon points="160,${hy-24} 164,${hy-14} 174,${hy-14} 166,${hy-8} 169,${hy+2} 160,${hy-4} 151,${hy+2} 154,${hy-8} 146,${hy-14} 156,${hy-14}" fill="${accC}"/>`;
        } else if (s.hat === 'headband') {
            hatLayer = `<path d="M98,${hy+20} Q160,${hy+8} 222,${hy+20} L220,${hy+34} Q160,${hy+22} 100,${hy+34} Z" fill="${hatC}" stroke="#111827" stroke-width="2.8"/>
                <rect x="148" y="${hy+14}" width="24" height="12" rx="3" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
        } else if (s.hat === 'tiara') {
            hatLayer = `<path d="M114,${hy+14} Q136,${hy-16} 160,${hy-24} Q184,${hy-16} 206,${hy+14} Q160,${hy+2} 114,${hy+14} Z" fill="#e2e8f0" stroke="#111827" stroke-width="2.8"/>
                <polygon points="160,${hy-18} 167,${hy-6} 160,${hy+4} 153,${hy-6}" fill="${accC}" stroke="#111827" stroke-width="1.8"/>`;
        } else if (s.hat === 'knight') {
            hatLayer = `<path d="M92,${headCy+18} Q92,${headCy-74} 160,${headCy-74} Q228,${headCy-74} 228,${headCy+18} L216,${headCy+22} L216,${headCy-28} L104,${headCy-28} L104,${headCy+22} Z" fill="#94a3b8" stroke="#111827" stroke-width="3.5"/>
                <path d="M154,${headCy-74} L166,${headCy-74} L164,${headCy-28} L156,${headCy-28} Z" fill="${accC}" stroke="#111827" stroke-width="2"/>`;
        }

        // 11. Hand Prop (right side)
        let propLayer = '';
        const px = tx + bw + 14;
        const py = ty + 48;
        if (s.prop === 'guitar') {
            propLayer = `<g transform="translate(${px-10},${py-35}) rotate(18)">
                <rect x="8" y="-28" width="9" height="58" rx="3" fill="#78350f" stroke="#111827" stroke-width="2.5"/>
                <ellipse cx="12" cy="46" rx="22" ry="26" fill="#d97706" stroke="#111827" stroke-width="3"/>
                <circle cx="12" cy="42" r="7" fill="#1e293b"/>
            </g>`;
        } else if (s.prop === 'book') {
            propLayer = `<rect x="${px-8}" y="${py-24}" width="32" height="40" rx="4" fill="${accC}" stroke="#111827" stroke-width="3"/>
                <line x1="${px-2}" y1="${py-24}" x2="${px-2}" y2="${py+16}" stroke="#111827" stroke-width="2.5"/>
                <line x1="${px+4}" y1="${py-12}" x2="${px+18}" y2="${py-12}" stroke="#ffffff" stroke-width="2.5"/>`;
        } else if (s.prop === 'sword') {
            propLayer = `<g transform="translate(${px+4},${py}) rotate(14)">
                <polygon points="-5,-78 5,-78 8,-6 0,0 -8,-6" fill="#e2e8f0" stroke="#111827" stroke-width="2.8"/>
                <rect x="-16" y="-8" width="32" height="8" rx="3" fill="${accC}" stroke="#111827" stroke-width="2.5"/>
                <rect x="-4" y="0" width="8" height="18" rx="2" fill="#78350f" stroke="#111827" stroke-width="2.5"/>
            </g>`;
        } else if (s.prop === 'mic') {
            propLayer = `<g transform="translate(${px+4},${py}) rotate(-18)">
                <rect x="-4" y="-12" width="8" height="32" rx="3" fill="#1e293b" stroke="#111827" stroke-width="2.5"/>
                <circle cx="0" cy="-18" r="11" fill="#94a3b8" stroke="#111827" stroke-width="2.8"/>
            </g>`;
        } else if (s.prop === 'coffee') {
            propLayer = `<rect x="${px-8}" y="${py-14}" width="24" height="28" rx="4" fill="#f8fafc" stroke="#111827" stroke-width="2.8"/>
                <rect x="${px-10}" y="${py-18}" width="28" height="6" rx="2" fill="${accC}" stroke="#111827" stroke-width="2.5"/>
                <rect x="${px-8}" y="${py-2}" width="24" height="10" fill="#78350f"/>`;
        } else if (s.prop === 'camera') {
            propLayer = `<rect x="${px-14}" y="${py-14}" width="36" height="26" rx="5" fill="#1e293b" stroke="#111827" stroke-width="2.8"/>
                <circle cx="${px+4}" cy="${py-1}" r="9" fill="#38bdf8" stroke="#e2e8f0" stroke-width="2.5"/>`;
        } else if (s.prop === 'wand') {
            propLayer = `<g transform="translate(${px+4},${py}) rotate(22)">
                <rect x="-3" y="-54" width="6" height="66" rx="3" fill="#78350f" stroke="#111827" stroke-width="2.2"/>
                <polygon points="0,-70 5,-58 17,-58 7,-50 11,-38 0,-46 -11,-38 -7,-50 -17,-58 -5,-58" fill="${accC}" stroke="#111827" stroke-width="2"/>
            </g>`;
        } else if (s.prop === 'phone') {
            propLayer = `<rect x="${px-6}" y="${py-22}" width="22" height="36" rx="4" fill="#0f172a" stroke="#111827" stroke-width="2.8"/>
                <rect x="${px-3}" y="${py-17}" width="16" height="24" rx="2" fill="#38bdf8"/>`;
        } else if (s.prop === 'locket') {
            propLayer = `<path d="M${tx-18},${ty+2} Q${tx},${ty+32} ${tx+18},${ty+2}" fill="none" stroke="#fbbf24" stroke-width="2.8"/>
                <circle cx="${tx}" cy="${ty+24}" r="9" fill="#fbbf24" stroke="#111827" stroke-width="2.4"/>
                <circle cx="${tx}" cy="${ty+24}" r="4" fill="${accC}"/>`;
        } else if (s.prop === 'satchel') {
            propLayer = `<line x1="${tx-bw+10}" y1="${ty+4}" x2="${px-4}" y2="${py+4}" stroke="#78350f" stroke-width="6" stroke-linecap="round"/>
                <rect x="${px-18}" y="${py-4}" width="36" height="28" rx="5" fill="#92400e" stroke="#111827" stroke-width="2.8"/>
                <path d="M${px-18},${py-4} L${px+18},${py-4} L${px+14},${py+9} L${px-14},${py+9} Z" fill="#78350f" stroke="#111827" stroke-width="2.2"/>
                <rect x="${px-3}" y="${py+5}" width="6" height="7" rx="1.5" fill="#fbbf24" stroke="#111827" stroke-width="1.5"/>`;
        } else if (s.prop === 'headphones') {
            propLayer = `<path d="M${160-headR-4},${headCy+2} Q${160-headR-2},${headCy-headR-18} 160,${headCy-headR-18} Q${160+headR+2},${headCy-headR-18} ${160+headR+4},${headCy+2}" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
                <rect x="${160-headR-12}" y="${headCy-14}" width="14" height="32" rx="6" fill="${accC}" stroke="#111827" stroke-width="2.8"/>
                <rect x="${160+headR-2}" y="${headCy-14}" width="14" height="32" rx="6" fill="${accC}" stroke="#111827" stroke-width="2.8"/>`;
        } else if (s.prop === 'shield') {
            propLayer = `<path d="M${px-16},${py-28} L${px+22},${py-28} L${px+22},${py+6} Q${px+3},${py+30} ${px-16},${py+6} Z" fill="#94a3b8" stroke="#111827" stroke-width="3.2"/>
                <path d="M${px+3},${py-20} L${px+3},${py+16} M${px-10},${py-6} L${px+16},${py-6}" stroke="${accC}" stroke-width="5" stroke-linecap="round"/>`;
        } else if (s.prop === 'blaster') {
            propLayer = `<g transform="translate(${px-6},${py-8})">
                <rect x="0" y="-10" width="38" height="15" rx="4" fill="#334155" stroke="#111827" stroke-width="2.8"/>
                <rect x="4" y="4" width="12" height="20" rx="3" fill="#1e293b" stroke="#111827" stroke-width="2.5"/>
                <rect x="28" y="-6" width="14" height="7" rx="2" fill="${accC}" stroke="#111827" stroke-width="2"/>
            </g>`;
        } else if (s.prop === 'potion') {
            propLayer = `<circle cx="${px+4}" cy="${py+2}" r="16" fill="${accC}" stroke="#111827" stroke-width="2.8"/>
                <rect x="${px-2}" y="${py-22}" width="12" height="12" rx="2" fill="#e2e8f0" stroke="#111827" stroke-width="2.4"/>
                <rect x="${px-4}" y="${py-26}" width="16" height="6" rx="2" fill="#92400e" stroke="#111827" stroke-width="2"/>
                <circle cx="${px-1}" cy="${py-2}" r="4" fill="#ffffff" opacity="0.55"/>`;
        } else if (s.prop === 'flashlight') {
            propLayer = `<g transform="translate(${px-6},${py-6}) rotate(-22)">
                <polygon points="24,-12 72,-32 72,22 24,8" fill="#fef08a" opacity="0.34"/>
                <rect x="-4" y="-8" width="28" height="14" rx="3" fill="#334155" stroke="#111827" stroke-width="2.6"/>
                <rect x="22" y="-11" width="8" height="20" rx="2" fill="${accC}" stroke="#111827" stroke-width="2.2"/>
            </g>`;
        } else if (s.prop === 'key') {
            propLayer = `<g transform="translate(${px+4},${py-6}) rotate(-28)">
                <circle cx="0" cy="-22" r="12" fill="none" stroke="#fbbf24" stroke-width="5"/>
                <rect x="-3" y="-10" width="6" height="36" rx="2" fill="#fbbf24" stroke="#111827" stroke-width="2"/>
                <rect x="3" y="10" width="9" height="5" fill="#fbbf24" stroke="#111827" stroke-width="1.8"/>
                <rect x="3" y="19" width="7" height="5" fill="#fbbf24" stroke="#111827" stroke-width="1.8"/>
            </g>`;
        } else if (s.prop === 'scroll') {
            propLayer = `<g transform="translate(${px+4},${py-6}) rotate(14)">
                <rect x="-10" y="-26" width="22" height="50" rx="4" fill="#fef3c7" stroke="#92400e" stroke-width="2.6"/>
                <rect x="-12" y="-4" width="26" height="7" rx="2" fill="${accC}" stroke="#111827" stroke-width="2"/>
            </g>`;
        } else if (s.prop === 'briefcase') {
            propLayer = `<rect x="${px-16}" y="${py-6}" width="38" height="28" rx="4" fill="#1e293b" stroke="#111827" stroke-width="2.8"/>
                <path d="M${px-4},${py-6} L${px-4},${py-14} L${px+10},${py-14} L${px+10},${py-6}" fill="none" stroke="#111827" stroke-width="3.2"/>
                <rect x="${px+1}" y="${py+5}" width="6" height="6" rx="1" fill="${accC}"/>`;
        }

        // 12. Atmospheric Aura / Cinema Effects (V146)
        let auraLayer = '';
        if (s.aura === 'rain') {
            auraLayer = `<g stroke="#bae6fd" stroke-width="1.6" stroke-linecap="round" opacity="0.5">
                <line x1="36" y1="14" x2="18" y2="82"/><line x1="94" y1="6" x2="76" y2="78"/><line x1="256" y1="18" x2="238" y2="92"/>
                <line x1="298" y1="42" x2="278" y2="120"/><line x1="64" y1="168" x2="46" y2="246"/><line x1="278" y1="180" x2="260" y2="262"/>
            </g>`;
        } else if (s.aura === 'magic') {
            auraLayer = `<g fill="${accC}" opacity="0.88">
                <circle cx="54" cy="84" r="4"/><circle cx="268" cy="76" r="5"/><circle cx="46" cy="212" r="3.5"/><circle cx="274" cy="196" r="4"/>
                <path d="M72,54 L76,66 L88,70 L76,74 L72,86 L68,74 L56,70 L68,66 Z"/><path d="M250,122 L253,130 L261,133 L253,136 L250,144 L247,136 L239,133 L247,130 Z"/>
            </g>`;
        } else if (s.aura === 'embers') {
            auraLayer = `<g fill="#fb923c" opacity="0.82">
                <circle cx="48" cy="264" r="4"/><circle cx="78" cy="218" r="3"/><circle cx="264" cy="252" r="4.5"/><circle cx="242" cy="186" r="2.8"/>
                <circle cx="62" cy="128" r="2.5" fill="#fde047"/><circle cx="276" cy="108" r="3.2" fill="#fde047"/>
            </g>`;
        } else if (s.aura === 'holo') {
            auraLayer = `<g stroke="${accC}" stroke-width="1.3" opacity="0.34">
                <line x1="0" y1="36" x2="320" y2="36"/><line x1="0" y1="84" x2="320" y2="84"/><line x1="0" y1="132" x2="320" y2="132"/>
                <line x1="0" y1="180" x2="320" y2="180"/><line x1="0" y1="228" x2="320" y2="228"/><line x1="0" y1="276" x2="320" y2="276"/>
            </g><rect x="8" y="8" width="304" height="304" rx="14" fill="none" stroke="${accC}" stroke-width="2" stroke-dasharray="12,8" opacity="0.55"/>`;
        } else if (s.aura === 'noir') {
            auraLayer = `<defs><radialGradient id="spNoirV" cx="50%" cy="46%" r="60%"><stop offset="52%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.62"/></radialGradient></defs>
                <rect width="320" height="320" fill="url(#spNoirV)"/>`;
        } else if (s.aura === 'hearts') {
            auraLayer = `<g fill="#f43f5e" opacity="0.82">
                <path d="M56,74 C56,66 44,66 44,74 C44,82 56,90 56,90 C56,90 68,82 68,74 C68,66 56,66 56,74 Z"/>
                <path d="M268,94 C268,88 258,88 258,94 C258,100 268,106 268,106 C268,106 278,100 278,94 C278,88 268,88 268,94 Z"/>
            </g>`;
        }

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320">
            ${bgLayer}
            <g transform="translate(0,${s.body === 'kid' ? 14 : 0}) scale(1,${scaleY})">
                ${backLayer}
                ${outfitLayer}
                ${neckLayer}
                ${headLayer}
                ${eyesLayer}
                ${eyebrowsLayer}
                ${mouthLayer}
                ${frontHair}
                ${glassesLayer}
                ${hatLayer}
                ${propLayer}
            </g>
            ${auraLayer}
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function inferSpStateFromCharacter(char, variantIdx = 0) {
        if (!char) return { ...SP_DEFAULT_STATE };
        if (char.spStudioConfig) return { ...SP_DEFAULT_STATE, ...char.spStudioConfig };
        const arch = char.archetype || 'Héros';
        let sp = (typeof getArchetypeSpConfig === 'function')
            ? { ...SP_DEFAULT_STATE, ...getArchetypeSpConfig(arch, variantIdx) }
            : { ...SP_DEFAULT_STATE };

        // Adapter légèrement au genre actif du scénario
        const gKey = (typeof appState !== 'undefined' && appState && appState.genre) ? appState.genre : 'sf';
        if (gKey === 'sf') { sp.bg = 'space'; sp.bgColor = '#0ea5e9'; if (sp.outfit === 'hoodie') sp.outfit = 'scifi'; }
        else if (gKey === 'western') { sp.bg = 'desert'; sp.bgColor = '#d97706'; if (sp.outfit === 'hoodie') sp.outfit = 'western'; }
        else if (gKey === 'fantasy') { sp.bg = 'castle'; sp.bgColor = '#7c3aed'; if (sp.outfit === 'hoodie') sp.outfit = 'cape'; }
        else if (gKey === 'thriller') { sp.bg = 'noir_street'; sp.bgColor = '#334155'; if (sp.outfit === 'hoodie') sp.outfit = 'trench'; }
        else if (gKey === 'horror') { sp.bg = 'noir_street'; sp.bgColor = '#1e293b'; sp.aura = 'noir'; }
        else if (gKey === 'romcom') { sp.bg = 'sunset'; sp.bgColor = '#ec4899'; }

        // Détecter indice de genre (féminin/masculin) + apparence textuelle
        const t = `${char.name || ''} ${char.appearance || ''} ${char.voice || ''}`.toLowerCase();
        const isFem = /\b(femme|fille|jeune femme|elle|h[eé]ro[ïi]ne|reine|princesse|clara|elena|marie|sophie|claire|l[eé]a|chlo[eé]|emma|camille|julie|sarah|nina|alice|lucie|am[eé]lie|audrey)\b/i.test(t);
        if (isFem && !/barbe|moustache/.test(t)) {
            sp.facial = 'none';
            const femHairs = ['long', 'wavy', 'bob', 'ponytail', 'bun'];
            sp.hair = femHairs[variantIdx % femHairs.length];
        }

        if (/enfant|gamin|ado/.test(t)) sp.body = 'kid';
        else if (/vieux|vieil|[aâ]g[eé]|ancien|sage/.test(t)) sp.body = 'elder';
        else if (/athl[eé]tique|muscl/.test(t)) sp.body = 'athletic';
        else if (/élancé|menu|mince/.test(t)) sp.body = 'slim';
        else if (/robuste|imposant|colosse/.test(t)) sp.body = 'broad';

        if (/queue de cheval/.test(t)) sp.hair = 'ponytail';
        else if (/tresse|dread/.test(t)) sp.hair = 'dreads';
        else if (/ondul/.test(t)) sp.hair = 'wavy';
        else if (/cheveux longs|longs/.test(t)) sp.hair = 'long';
        else if (/bouclé|afro/.test(t)) sp.hair = 'curly';
        else if (/carré/.test(t)) sp.hair = 'bob';
        else if (/chignon/.test(t)) sp.hair = 'bun';
        else if (/rasé|chauve/.test(t)) sp.hair = 'none';
        else if (/mèche/.test(t)) sp.hair = 'fringe';
        else if (/cr[eê]te|punk/.test(t)) sp.hair = 'mohawk';

        if (/blond/.test(t)) sp.hairColor = '#d9a441';
        else if (/roux|cuivré/.test(t)) sp.hairColor = '#c2410c';
        else if (/argent|blanc|gris/.test(t) && /cheveux|barbe|sage/.test(t)) sp.hairColor = '#e2e8f0';
        else if (/noir/.test(t) && /cheveux/.test(t)) sp.hairColor = '#14161a';
        else if (/châtain|brun/.test(t)) sp.hairColor = '#7c4a26';

        if (/monocle/.test(t)) sp.glasses = 'monocle';
        else if (/aviateur/.test(t)) sp.glasses = 'aviator';
        else if (/lunettes de soleil/.test(t)) sp.glasses = 'sunglasses';
        else if (/lunettes/.test(t)) sp.glasses = 'round';
        else if (/visi[eè]re/.test(t)) sp.glasses = 'visor';
        else if (/masque/.test(t)) sp.glasses = gKey === 'sf' ? 'cybermask' : 'heromask';

        if (/barbe de trois|barbe 3j/.test(t)) sp.facial = 'stubble';
        else if (/longue barbe|barbe blanche/.test(t)) sp.facial = 'longbeard';
        else if (/bouc/.test(t)) sp.facial = 'goatee';
        else if (/barbe/.test(t)) sp.facial = 'fullbeard';
        else if (/moustache/.test(t)) sp.facial = 'mustache';
        else if (/cicatrice/.test(t)) sp.facial = 'scar';
        else if (/rousseur/.test(t)) sp.facial = 'freckles';

        if (/fedora|d[eé]tective/.test(t)) { sp.hat = 'fedora'; sp.hatColor = '#1e293b'; }
        else if (/cowboy|western/.test(t)) { sp.hat = 'cowboy'; sp.hatColor = '#78350f'; }
        else if (/sorcier|mage/.test(t)) { sp.hat = 'wizard'; sp.hatColor = '#4c1d95'; }
        else if (/bonnet/.test(t)) sp.hat = 'beanie';
        else if (/casquette/.test(t)) sp.hat = 'cap';
        else if (/couronne/.test(t)) sp.hat = 'crown';
        else if (/casque/.test(t)) sp.hat = gKey === 'fantasy' ? 'knight' : 'helmet';

        if (/armure|chevalier/.test(t)) { sp.outfit = 'armor'; }
        else if (/blouse|scientifique|m[eé]decin|docteur/.test(t)) { sp.outfit = 'labcoat'; }
        else if (/uniforme|pilote|soldat|capitaine/.test(t)) { sp.outfit = 'uniform'; }
        else if (/kimono/.test(t)) { sp.outfit = 'kimono'; }
        else if (/mage|sorcier/.test(t)) { sp.outfit = 'mage'; }
        else if (/blouson|cuir|veste/.test(t)) { sp.outfit = 'jacket'; sp.outfitColor = '#78350f'; }
        else if (/trench|manteau/.test(t)) { sp.outfit = 'trench'; sp.outfitColor = '#1e293b'; }
        else if (/costume|smoking/.test(t)) { sp.outfit = 'suit'; sp.outfitColor = '#312e81'; }
        else if (/combinaison|futuriste/.test(t)) { sp.outfit = 'scifi'; sp.outfitColor = '#0891b2'; }
        else if (/cape/.test(t)) { sp.outfit = 'cape'; sp.outfitColor = '#059669'; }
        else if (/robe/.test(t)) { sp.outfit = 'dress'; }

        if (/[eé]charpe/.test(t)) sp.neck = 'scarf';
        else if (/cravate/.test(t)) sp.neck = 'tie';
        else if (/collier|pendentif|m[eé]daillon/.test(t)) sp.neck = 'pendant';

        if (/carnet|livre|journal/.test(t)) sp.prop = 'book';
        else if (/guitare|instrument/.test(t)) sp.prop = 'guitar';
        else if (/épée|sabre/.test(t)) sp.prop = 'sword';
        else if (/bouclier/.test(t)) sp.prop = 'shield';
        else if (/blaster|pistolet|arme/.test(t)) sp.prop = 'blaster';
        else if (/lampe|torche/.test(t)) sp.prop = 'flashlight';
        else if (/cl[eé]/.test(t)) sp.prop = 'key';
        else if (/parchemin|carte/.test(t)) sp.prop = 'scroll';
        else if (/potion|fiole/.test(t)) sp.prop = 'potion';
        else if (/appareil photo/.test(t)) sp.prop = 'camera';

        return sp;
    }

    // V146 : Garantit que SP-Studio est la base de tous les personnages (y compris après import JSON / MD / ZIP)
    window.ensureSpStudioBaselineForAllCharacters = function (state, forceAll = false) {
        if (!state || !Array.isArray(state.characters)) return 0;
        const isRealUploadedPhoto = (src) => {
            if (typeof src !== 'string') return false;
            const s = src.trim();
            return s.length > 20 && !s.startsWith('data:image/svg+xml');
        };
        let updated = 0;
        state.characters.forEach((c, idx) => {
            if (!c || typeof c !== 'object') return;
            const hasExistingCfg = !!(c.spStudioConfig && typeof c.spStudioConfig === 'object');
            const cfg = hasExistingCfg
                ? { ...SP_DEFAULT_STATE, ...c.spStudioConfig }
                : inferSpStateFromCharacter(c, idx);
            c.spStudioConfig = cfg;

            const keepUploadedPhoto = !forceAll && isRealUploadedPhoto(c.image) && c.avatarSource === 'upload';
            if (forceAll || !isRealUploadedPhoto(c.image) || !keepUploadedPhoto) {
                // Conserver uniquement les vraies photos (PNG/JPG/URL) si forceAll=false
                if (!forceAll && isRealUploadedPhoto(c.image)) {
                    return;
                }
                c.image = buildSpStudioSVG(cfg);
                if (!c.avatarSource || forceAll) c.avatarSource = hasExistingCfg ? 'custom_sp' : 'archetype';
                updated++;
            }
        });
        return updated;
    };

    window.applySpStudioBaselineToEntireCast = function () {
        const count = ensureSpStudioBaselineForAllCharacters(appState, true);
        saveData();
        if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
        if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (typeof renderScenes === 'function') renderScenes();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderMoodboard === 'function') renderMoodboard();
        showToast(`🎨 ${count} personnage(s) unifié(s) en avatars SP-Studio Pro !`);
    };

    function openSpStudioModal(loadActiveChar = true) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (loadActiveChar && char) {
            spState = inferSpStateFromCharacter(char);
            document.getElementById('spCharName').value = char.name || '';
            document.getElementById('spCharArchetype').value = char.archetype || 'Héros';
        } else {
            spState = { ...SP_DEFAULT_STATE };
            document.getElementById('spCharName').value = '';
            document.getElementById('spCharArchetype').value = 'Héros';
        }
        document.getElementById('spStudioModal').classList.remove('hidden');
        renderSpStudioUI();
    }

    function switchSpStudioToCharStudio() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        const curName = (document.getElementById('spCharName')?.value || '').trim();
        const curArch = document.getElementById('spCharArchetype')?.value || 'Héros';
        const curSp = { ...spState };
        const curImg = buildSpStudioSVG(curSp);
        closeSpStudioModal();
        document.getElementById('charStudioModal').classList.remove('hidden');
        if (char) hydrateCharStudioFromCharacter(char);
        if (curName) document.getElementById('csName').value = curName;
        setSelectValueOrCustom('csArchetype', curArch);
        applySpConfigToCharStudioDOM(curSp);
        csLinkedSpState = { ...curSp };
        csCurrentAvatarUrl = curImg;
        const img = document.getElementById('csAvatarPreviewImg');
        if (img) img.src = curImg;
        updateCharStudioPreview(false);
    }

    function closeSpStudioModal() {
        document.getElementById('spStudioModal').classList.add('hidden');
    }

    function setSpCategory(catId) {
        spActiveCategory = catId;
        renderSpStudioUI();
    }

    function setSpItem(catId, itemId) {
        spState[catId] = itemId;
        renderSpStudioUI();
    }

    function setSpColor(colorKey, hexVal) {
        spState[colorKey] = hexVal;
        renderSpStudioUI();
    }

    function randomizeSpStudio() {
        Object.keys(SP_ITEMS).forEach(catId => {
            const arr = SP_ITEMS[catId];
            spState[catId] = arr[Math.floor(Math.random() * arr.length)].id;
        });
        SP_CATEGORIES.forEach(c => {
            if (c.colorKey && c.swatches && c.swatches.length) {
                spState[c.colorKey] = c.swatches[Math.floor(Math.random() * c.swatches.length)];
            }
        });
        renderSpStudioUI();
        showToast("🎲 Personnage SP-Studio aléatoire généré !");
    }

    function resetSpStudio() {
        spState = { ...SP_DEFAULT_STATE };
        renderSpStudioUI();
        showToast("🔄 Calques réinitialisés.");
    }

    let spLastNonTransparentBg = 'sky';
    function toggleSpTransparentBg(isTransparent) {
        if (isTransparent) {
            if (spState.bg !== 'transparent') spLastNonTransparentBg = spState.bg;
            spState.bg = 'transparent';
        } else {
            spState.bg = spLastNonTransparentBg || 'sky';
        }
        renderSpStudioUI();
    }

    function renderSpStudioLive() {
        const img = document.getElementById('spLivePreviewImg');
        const frame = document.getElementById('spCanvasFrame');
        const chk = document.getElementById('spTransparentBgToggle');
        const isTrans = spState.bg === 'transparent';
        if (frame) frame.classList.toggle('sp-checkerboard', isTrans);
        if (chk) chk.checked = isTrans;
        if (img) img.src = buildSpStudioSVG(spState);
    }

    function renderSpStudioUI() {
        renderSpStudioLive();

        // 1. Category tabs
        const tabsEl = document.getElementById('spCategoryTabs');
        if (tabsEl) {
            tabsEl.innerHTML = SP_CATEGORIES.map(cat =>
                `<button type="button" class="sp-cat-tab ${spActiveCategory === cat.id ? 'active' : ''}" onclick="setSpCategory('${cat.id}')">${cat.icon} ${cat.label}</button>`
            ).join('');
        }

        // 2. Thumbnail grid for active category
        const gridEl = document.getElementById('spItemsGrid');
        const items = SP_ITEMS[spActiveCategory] || [];
        if (gridEl) {
            gridEl.innerHTML = items.map(item => {
                const previewState = { ...spState, [spActiveCategory]: item.id };
                const thumbSrc = buildSpStudioSVG(previewState);
                const isSel = spState[spActiveCategory] === item.id;
                const isTransTile = (spActiveCategory === 'bg' && item.id === 'transparent') || (spActiveCategory !== 'bg' && spState.bg === 'transparent');
                return `<button type="button" class="sp-item-tile ${isSel ? 'selected' : ''}" onclick="setSpItem('${spActiveCategory}', '${item.id}')">
                    <img src="${thumbSrc}" alt="${item.label}" class="${isTransTile ? 'sp-checkerboard' : ''}">
                    <span>${item.label}</span>
                </button>`;
            }).join('');
        }

        // 3. Color palette bar for active category
        const colorBar = document.getElementById('spColorBar');
        const activeCatObj = SP_CATEGORIES.find(c => c.id === spActiveCategory);
        if (colorBar) {
            if (!activeCatObj || !activeCatObj.colorKey) {
                colorBar.innerHTML = `<span style="font-size:0.78rem; color:var(--text-muted);">🎨 Sélectionnez un onglet colorisable (Peau, Cheveux, Chapeau, Tenue, Décor...) pour ajuster sa couleur.</span>`;
            } else {
                const curHex = spState[activeCatObj.colorKey] || '#d4af37';
                const swatchesHtml = (activeCatObj.swatches || []).map(hex =>
                    `<button type="button" class="sp-color-swatch ${curHex.toLowerCase() === hex.toLowerCase() ? 'active' : ''}" style="background:${hex};" title="${hex}" onclick="setSpColor('${activeCatObj.colorKey}', '${hex}')"></button>`
                ).join('');
                colorBar.innerHTML = `
                    <div style="font-size:0.78rem; font-weight:600; color:var(--accent);">🎨 ${activeCatObj.colorLabel} :</div>
                    <div class="sp-color-row">
                        ${swatchesHtml}
                        <input type="color" class="sp-color-picker-input" value="${curHex}" title="Couleur personnalisée" onchange="setSpColor('${activeCatObj.colorKey}', this.value)">
                    </div>
                `;
            }
        }
    }

    function buildSpDescriptionAndPrompts(name, archetype) {
        const findLabel = (cat, id) => ((SP_ITEMS[cat] || []).find(i => i.id === id) || {}).label || id;
        const parts = [
            `Silhouette ${findLabel('body', spState.body).toLowerCase()}`,
            `yeux ${findLabel('eyes', spState.eyes).toLowerCase()}`,
            spState.eyebrows && spState.eyebrows !== 'natural' ? `sourcils ${findLabel('eyebrows', spState.eyebrows).toLowerCase()}` : null,
            `expression ${findLabel('mouth', spState.mouth).toLowerCase()}`,
            spState.hair !== 'none' ? `cheveux ${findLabel('hair', spState.hair).toLowerCase()}` : 'crâne rasé',
            spState.facial !== 'none' ? findLabel('facial', spState.facial).toLowerCase() : null,
            spState.glasses !== 'none' ? `lunettes/masque : ${findLabel('glasses', spState.glasses).toLowerCase()}` : null,
            spState.hat !== 'none' ? `coiffe : ${findLabel('hat', spState.hat).toLowerCase()}` : null,
            `tenue : ${findLabel('outfit', spState.outfit).toLowerCase()}`,
            spState.neck && spState.neck !== 'none' ? `accessoire cou : ${findLabel('neck', spState.neck).toLowerCase()}` : null,
            spState.prop !== 'none' ? `objet : ${findLabel('prop', spState.prop).toLowerCase()}` : null,
            spState.aura && spState.aura !== 'none' ? `ambiance : ${findLabel('aura', spState.aura).toLowerCase()}` : null
        ].filter(Boolean);

        const appearanceFr = parts.join(', ') + '.';
        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const rawStyle = appState.aiStyle || genreProfile.aiStyle;
        const imgPrompt = lang === 'fr'
            ? `[${genreProfile.label}] Portrait stylisé de personnage de ${name} (${archetype}) : ${appearanceFr} ${translatePromptTextOffline(rawStyle, 'fr')}`
            : `[${genreProfile.label}] Stylized character portrait of ${name} (${archetype}): ${appearanceFr} ${rawStyle}`;
        const vidPrompt = lang === 'fr'
            ? `[Google Vids / ${genreProfile.label}] Animation de personnage de ${name} (${appearanceFr}), mouvements expressifs subtils, 24 ips, 16:9.`
            : `[Google Vids / ${genreProfile.label}] Character animation of ${name} (${appearanceFr}), expressive subtle movement, 24fps, 16:9.`;
        return { appearanceFr, imgPrompt, vidPrompt };
    }

    function applySpStudioToCurrent() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) {
            createCharFromSpStudio();
            return;
        }
        const nameInput = (document.getElementById('spCharName')?.value || '').trim();
        const archInput = document.getElementById('spCharArchetype')?.value || char.archetype;
        if (nameInput) char.name = nameInput;
        char.archetype = archInput;
        // SP-Studio met à jour l'image, ses calques ET corrèle uniquement les listes physiques de Studio Avatar (psychologie préservée)
        char.image = buildSpStudioSVG(spState);
        char.spStudioConfig = { ...spState };
        csLinkedSpState = { ...spState };
        csCurrentAvatarUrl = char.image;
        applySpConfigToCharStudioDOM(spState);
        const domSnap = captureCharStudioConfigFromDOM();
        const prevCfg = char.charStudioConfig || {};
        const mergedCfg = { ...prevCfg, name: char.name, csArchetype: char.archetype };
        CS_PHYSICAL_SYNC_IDS.forEach(k => { if (domSnap[k]) mergedCfg[k] = domSnap[k]; });
        char.charStudioConfig = mergedCfg;

        if (document.getElementById('spSyncPrompts')?.checked) {
            const gen = buildSpDescriptionAndPrompts(char.name, char.archetype);
            char.appearance = gen.appearanceFr;
            char.imagePrompt = gen.imgPrompt;
            char.videoPrompt = gen.vidPrompt;
        }

        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeSpStudioModal();
        showToast(`🎨 Avatar SP-Studio appliqué à « ${char.name} » !`);
    }

    function createCharFromSpStudio() {
        const archInput = document.getElementById('spCharArchetype')?.value || 'Héros';
        const nameInput = (document.getElementById('spCharName')?.value || '').trim() || `Nouveau ${archInput}`;
        const gen = buildSpDescriptionAndPrompts(nameInput, archInput);

        const newChar = {
            id: createUID(),
            name: nameInput,
            archetype: archInput,
            image: buildSpStudioSVG(spState),
            spStudioConfig: { ...spState },
            appearance: gen.appearanceFr,
            imagePrompt: gen.imgPrompt,
            videoPrompt: gen.vidPrompt,
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();
        closeSpStudioModal();
        showToast(`🎨 Personnage « ${newChar.name} » créé avec SP-Studio !`);
    }

    function downloadSpStudioPNG() {
        const src = buildSpStudioSVG(spState);
        const isTrans = spState.bg === 'transparent';
        const img = new Image();
        img.onload = function() {
            const c = document.createElement('canvas');
            c.width = 512; c.height = 512;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 512, 512);
            ctx.drawImage(img, 0, 0, 512, 512);
            const a = document.createElement('a');
            a.href = c.toDataURL('image/png');
            const suffix = isTrans ? '_sprite_transparent' : '';
            a.download = `sp_avatar_${sanitizeFileSlug(document.getElementById('spCharName')?.value || 'personnage')}${suffix}.png`;
            a.click();
            showToast(isTrans ? "⬇️ Sprite PNG transparent téléchargé (512×512) !" : "⬇️ Avatar SP-Studio téléchargé en PNG (512×512) !");
        };
        img.src = src;
    }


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


    // =========================================================================
    // V38 / V39 : BIBLIOTHÈQUE DES 40 EXEMPLES ILLUSTRÉS & SYNCHRONISÉS
    // =========================================================================
    let activeArchExampleTab = "Héros";

    function openArchetypeExamplesModal(archetypeName = null) {
        if (archetypeName && ARCHETYPE_EXAMPLES_DB[archetypeName]) {
            activeArchExampleTab = archetypeName;
        } else {
            const curChar = appState.characters.find(c => c.id === appState.selectedCharId);
            if (curChar && ARCHETYPE_EXAMPLES_DB[curChar.archetype]) {
                activeArchExampleTab = curChar.archetype;
            }
        }
        document.getElementById('archetypeExamplesModal').classList.remove('hidden');
        renderArchetypeExamplesModal();
    }

    function closeArchetypeExamplesModal() {
        document.getElementById('archetypeExamplesModal').classList.add('hidden');
    }

    function selectArchetypeExampleTab(arch) {
        activeArchExampleTab = arch;
        renderArchetypeExamplesModal();
    }

    function getExampleAvatarSVG(ex, archetypeName) {
        if (ex && ex.spStudioConfig && typeof buildSpStudioSVG === 'function') {
            return buildSpStudioSVG(ex.spStudioConfig);
        }
        return getArchetypeAvatarSVG(archetypeName);
    }

    function buildExampleCharacterObject(archetypeName, exampleIndex) {
        const data = ARCHETYPE_EXAMPLES_DB[archetypeName];
        if (!data || !data.examples[exampleIndex]) return null;
        const ex = data.examples[exampleIndex];
        const m = ex.studioMeta || {};
        const spCfg = { ...SP_DEFAULT_STATE, ...(ex.spStudioConfig || {}) };
        const avatarSvg = buildSpStudioSVG(spCfg);

        const lang = typeof getPromptLang === 'function' ? getPromptLang() : 'en';
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const appearanceText = `${ex.roleSummary} (Référence : ${ex.name} — ${ex.work}). Tempérament : ${m.trait || 'Marqué'}. Voix : ${m.voice || 'Expressive'}.`;
        const rawStyle = appState.aiStyle || genreProfile.aiStyle;
        const imgPrompt = lang === 'fr'
            ? `[${ex.genre}] Portrait cinématographique inspiré de ${ex.name} (${archetypeName}) : ${ex.roleSummary} ${translatePromptTextOffline(rawStyle, 'fr')}`
            : `[${ex.genre}] Cinematic character portrait inspired by ${ex.name} (${archetypeName}): ${ex.roleSummary} ${rawStyle}`;
        const vidPrompt = lang === 'fr'
            ? `[Google Vids / ${ex.genre}] Essai caméra de ${ex.name} (${archetypeName}) : ${ex.roleSummary} Scène clé : ${ex.keyScene}. Mouvement cinéma fluide 24 ips, 16:9.`
            : `[Google Vids / ${ex.genre}] Character screen test inspired by ${ex.name} (${archetypeName}): ${ex.roleSummary} Key moment: ${ex.keyScene}. Smooth 24fps cinematic motion, 16:9.`;

        // Préparer charStudioConfig synchronisé avec les listes déroulantes
        const charStudioCfg = {
            name: ex.name,
            csArchetype: archetypeName,
            csGender: m.gender || 'man',
            csAge: m.age || 'adult in their 30s',
            csOccupation: m.occupation || 'adventurer / traveler',
            csBuild: m.build || 'athletic build, upright confident posture',
            csTrait: m.trait || 'Déterminé mais tourmenté',
            csVoice: m.voice || 'Voix posée et grave',
            csWound: ex.wound || '',
            csMotivation: ex.roleSummary || '',
            csFear: m.fear || '',
            csDefense: m.defenseMechanism || '',
            csMoral: m.moralCode || '',
            csSecret: m.secret || '',
            csAttachment: m.attachmentStyle || '',
            csPsychProfile: m.psychProfile || ''
        };

        return {
            id: createUID(),
            name: ex.name,
            archetype: archetypeName,
            image: avatarSvg,
            spStudioConfig: spCfg,
            charStudioConfig: charStudioCfg,
            appearance: appearanceText,
            imagePrompt: imgPrompt,
            videoPrompt: vidPrompt,
            wound: ex.wound || '',
            lie: m.lie || '',
            want: ex.roleSummary || '',
            need: m.need || '',
            fear: m.fear || '',
            defenseMechanism: m.defenseMechanism || '',
            moralCode: m.moralCode || '',
            secret: m.secret || '',
            attachmentStyle: m.attachmentStyle || '',
            psychProfile: m.psychProfile || '',
            arcStart: ex.arc || '',
            arcEnd: '',
            q_arch_1: ex.keyScene || '',
            q_arch_2: ''
        };
    }

    function renderArchetypeExamplesModal() {
        const tabsEl = document.getElementById('archetypeExamplesTabs');
        const introEl = document.getElementById('archetypeExamplesIntro');
        const gridEl = document.getElementById('archetypeExamplesGrid');
        if (!tabsEl || !introEl || !gridEl) return;

        const archKeys = Object.keys(ARCHETYPE_EXAMPLES_DB);
        tabsEl.innerHTML = archKeys.map(arch =>
            `<button type="button" class="arch-ex-tab ${arch === activeArchExampleTab ? 'active' : ''}" onclick="selectArchetypeExampleTab('${arch.replace(/'/g, "\\'")}')">${arch} (5)</button>`
        ).join('');

        const data = ARCHETYPE_EXAMPLES_DB[activeArchExampleTab] || ARCHETYPE_EXAMPLES_DB["Héros"];
        introEl.innerHTML = `<strong>🎭 ${escapeHtml(activeArchExampleTab)} :</strong> ${escapeHtml(data.intro)}`;

        const safeArch = activeArchExampleTab.replace(/'/g, "\\'");
        gridEl.innerHTML = data.examples.map((ex, idx) => {
            const avatarSrc = getExampleAvatarSVG(ex, activeArchExampleTab);
            return `
            <div class="arch-ex-card">
                <div>
                    <div class="arch-ex-top-row">
                        <img src="${avatarSrc}" class="arch-ex-avatar" alt="${escapeHtml(ex.name)}" onclick="openLightbox(this.src)" title="Cliquer pour agrandir l'avatar">
                        <div style="flex:1; min-width:0;">
                            <div class="arch-ex-card-header">
                                <div>
                                    <div class="arch-ex-name">${idx + 1}. ${escapeHtml(ex.name)}</div>
                                    <div class="arch-ex-work">🎬 ${escapeHtml(ex.work)}</div>
                                </div>
                                <span class="arch-ex-genre-badge">${escapeHtml(ex.genre)}</span>
                            </div>
                            <div class="arch-ex-detail" style="margin-top:6px;">
                                <strong>Rôle :</strong> ${escapeHtml(ex.roleSummary)}
                            </div>
                        </div>
                    </div>
                    <div class="arch-ex-detail" style="margin-top:7px;">
                        <strong>Faille / Moteur :</strong> ${escapeHtml(ex.wound)}
                    </div>
                    <div class="arch-ex-detail" style="margin-top:4px;">
                        <strong>Arc / Fonction :</strong> ${escapeHtml(ex.arc)}
                    </div>
                </div>
                <div>
                    <div class="arch-ex-scene">✨ <strong>Scène culte :</strong> ${escapeHtml(ex.keyScene)}</div>
                    <div class="arch-ex-actions">
                        <button type="button" class="btn-mini" style="border-color:var(--accent); color:var(--accent);" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'sheet')" title="Ajouter comme modèle et ouvrir la Fiche Détaillée">📋 Fiche</button>
                        <button type="button" class="btn-mini" style="border-color:#c4b5fd; color:#ddd6fe;" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'charStudio')" title="Ajouter et ouvrir directement dans le Studio Personnage (Listes)">🧙 Listes</button>
                        <button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#67e8f9;" onclick="createCharacterFromExample('${safeArch}', ${idx}, 'spStudio')" title="Ajouter et ouvrir directement dans le Créateur SP-Studio">🎨 SP-Studio</button>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    function createCharacterFromExample(archetypeName, exampleIndex, openTarget = 'sheet') {
        const newChar = buildExampleCharacterObject(archetypeName, exampleIndex);
        if (!newChar) return;

        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        closeArchetypeExamplesModal();
        switchView('characters');
        setCharacterSubView('sheet');
        renderCharactersSidebar();
        renderCharacterEditor();

        if (openTarget === 'charStudio') {
            closeSpStudioModal();
            openCharStudioModal(true);
            applySpConfigToCharStudioDOM(newChar.spStudioConfig);
            csAvatarMode = 'custom';
            csCurrentAvatarUrl = newChar.image;
            const img = document.getElementById('csAvatarPreviewImg');
            if (img) img.src = newChar.image;
            updateCharStudioPreview(false);
            showToast(`🧙 Modèle « ${newChar.name} » chargé dans Studio Création (Listes) !`);
        } else if (openTarget === 'spStudio') {
            closeCharStudioModal();
            openSpStudioModal(true);
            showToast(`🎨 Modèle « ${newChar.name} » chargé dans SP-Studio !`);
        } else {
            showToast(`📚 Modèle « ${newChar.name} » (${archetypeName}) ajouté avec son avatar et ses 10 critères psycho !`);
        }
    }


    // Avatar 40×40 d'une réplique : image du personnage, sinon rond avec son initiale (garde les répliques alignées)
    function speakerAvatarHtml(speakerName, charObj, cls) {
        if (charObj && safeImageSrc(charObj.image)) {
            return `<img src="${safeImageAttr(charObj.image)}" alt="${escapeHtml(charObj.name)}" class="${cls}">`;
        }
        const label = String((charObj && charObj.name) || speakerName || '').trim();
        if (!label) return '';
        const initial = Array.from(label)[0].toUpperCase();
        return `<span class="${cls} dlg-avatar-initial" aria-hidden="true">${escapeHtml(initial)}</span>`;
    }

    function adjustProjectTitleWidth() {
        const el = document.getElementById('projectTitle');
        if (!el) return;
        if (el.value && /[\r\n]/.test(el.value)) {
            el.value = el.value.replace(/[\r\n]+/g, ' ');
        }
        const val = el.value || el.placeholder || '';
        el.title = val;
        // Le titre occupe toute la largeur disponible et s'adapte en hauteur si très long
        el.style.width = '';
        if (el.tagName === 'TEXTAREA') {
            el.style.height = 'auto';
            el.style.height = Math.max(28, el.scrollHeight) + 'px';
        }
    }
    window.addEventListener('resize', adjustProjectTitleWidth);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(adjustProjectTitleWidth).catch(() => {});
    }

    // INITIALISATION
    document.getElementById('projectTitle').value = appState.title;
    adjustProjectTitleWidth();
    document.getElementById('projectGenre').value = appState.genre || "sf";
    const initGenreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
    document.getElementById('genreIcon').textContent = initGenreProfile.icon;
    applyGenreTheme(appState.genre || 'sf');

