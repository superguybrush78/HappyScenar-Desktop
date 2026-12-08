// HappyScenar — 16-precision-prompts-v149.js : Prompts IA Ultra-Précis (Bible : Persos, Lieux, Objets, Faits + Scènes + Hub Fin de Chaîne) & Copie 1-Clic
(function () {
    const ENGINE_KEY = 'hj_v149_prompt_engine';
    const PREVIEW_TAB_KEY = 'hj_v149_prompt_tab';

    const V149_ENGINES = {
        banana:     { id: 'banana',     label: '🍌 Nano Banana',       kind: 'image', ratioMode: 'natural' },
        midjourney: { id: 'midjourney', label: '🎨 Midjourney v6.1',   kind: 'image', ratioMode: 'mj' },
        flux:       { id: 'flux',       label: '⚡ Flux / Imagen',     kind: 'image', ratioMode: 'natural' },
        veo:        { id: 'veo',        label: '🎥 Veo / Google Vids', kind: 'video', ratioMode: 'natural' },
        kling:      { id: 'kling',      label: '🎞️ Kling / Runway',    kind: 'video', ratioMode: 'natural' }
    };

    let activeEngine = (function () { try { return localStorage.getItem(ENGINE_KEY) || 'banana'; } catch (_) { return 'banana'; } })();
    if (!V149_ENGINES[activeEngine]) activeEngine = 'banana';
    let activePreviewTab = (function () { try { return localStorage.getItem(PREVIEW_TAB_KEY) || 'image'; } catch (_) { return 'image'; } })();
    if (!['image', 'video', 'negative', 'audio'].includes(activePreviewTab)) activePreviewTab = 'image';

    const entityPreviewTabs = { char: 'image', loc: 'image', item: 'image', fact: 'image' };
    const hubState = { tab: 'characters', kind: 'image' };

    function esc(s) {
        if (typeof escapeHtml === 'function') return escapeHtml(s);
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function cleanSentence(txt) {
        return String(txt || '').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    }

    function getLang(override) {
        const l = override || (typeof getPromptLang === 'function' ? getPromptLang() : 'fr');
        return l === 'en' ? 'en' : 'fr';
    }

    function hexToColorName(hex, lang) {
        if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return '';
        const h = hex.replace('#', '');
        if (h.length !== 6) return '';
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const l = (max + min) / 510;
        const sat = max === min ? 0 : (max - min) / (l > 0.5 ? (510 - max - min) : (max + min));
        if (l < 0.16) return lang === 'en' ? 'black' : 'noir';
        if (l > 0.88 && sat < 0.25) return lang === 'en' ? 'white' : 'blanc';
        if (sat < 0.16) return l < 0.45 ? (lang === 'en' ? 'charcoal gray' : 'gris anthracite') : (lang === 'en' ? 'light gray' : 'gris clair');
        if (r > g && r > b) {
            if (g > 150 && b < 90) return lang === 'en' ? 'golden yellow' : 'jaune doré';
            if (g > 90 && b < 70) return l < 0.4 ? (lang === 'en' ? 'warm brown' : 'marron chaud') : (lang === 'en' ? 'amber orange' : 'orange ambré');
            if (b > 130) return lang === 'en' ? 'crimson magenta' : 'magenta profond';
            return l < 0.4 ? (lang === 'en' ? 'burgundy red' : 'bordeaux') : (lang === 'en' ? 'crimson red' : 'rouge vif');
        }
        if (g >= r && g >= b) {
            if (b > 140) return lang === 'en' ? 'teal cyan' : 'bleu sarcelle';
            return l < 0.35 ? (lang === 'en' ? 'forest green' : 'vert forêt') : (lang === 'en' ? 'emerald green' : 'vert émeraude');
        }
        if (r > 130) return lang === 'en' ? 'deep violet' : 'violet profond';
        return l < 0.35 ? (lang === 'en' ? 'navy blue' : 'bleu marine') : (lang === 'en' ? 'cobalt blue' : 'bleu cobalt');
    }

    function describeSpStudioVisuals(cfg, lang) {
        if (!cfg || typeof cfg !== 'object') return '';
        const hairMap = {
            short:    ['cheveux courts', 'short hair'],
            long:     ['cheveux longs', 'long hair'],
            spiky:    ['cheveux ébouriffés', 'spiky tousled hair'],
            bun:      ['cheveux attachés en chignon', 'hair tied in a bun'],
            bob:      ['carré net', 'sleek bob haircut'],
            curly:    ['cheveux bouclés', 'curly hair'],
            ponytail: ['queue de cheval', 'ponytail'],
            bald:     ['crâne rasé', 'shaved head'],
            hood:     ['capuche rabattue', 'hooded silhouette']
        };
        const outfitMap = {
            hoodie:  ['sweat à capuche', 'hoodie'],
            jacket:  ['blouson structuré', 'tailored jacket'],
            coat:    ['manteau long', 'long trench coat'],
            suit:    ['costume élégant', 'tailored suit'],
            armor:   ['armure tactique', 'tactical armor'],
            robe:    ['tunique ample', 'flowing robe'],
            vest:    ['gilet sans manches', 'fitted vest'],
            tshirt:  ['haut sobre', 'minimalist top'],
            dress:   ['robe longue', 'flowing dress']
        };
        const glassesMap = {
            round:   ['lunettes rondes', 'round glasses'],
            square:  ['lunettes carrées', 'square-frame glasses'],
            shades:  ['lunettes de soleil sombres', 'dark sunglasses'],
            visor:   ['visière futuriste', 'futuristic visor']
        };
        const facialMap = {
            stubble: ['barbe de trois jours', 'light stubble'],
            beard:   ['barbe fournie', 'full beard'],
            mustache:['moustache fine', 'mustache'],
            scar:    ['cicatrice marquée sur la joue', 'distinctive facial scar']
        };

        const idx = lang === 'en' ? 1 : 0;
        const parts = [];
        const hPair = hairMap[cfg.hair];
        const hColor = cfg.hair && cfg.hair !== 'bald' ? hexToColorName(cfg.hairColor, lang) : '';
        if (hPair) parts.push(hColor ? `${hPair[idx]} ${hColor}` : hPair[idx]);
        if (cfg.facial && facialMap[cfg.facial]) parts.push(facialMap[cfg.facial][idx]);
        if (cfg.glasses && glassesMap[cfg.glasses]) parts.push(glassesMap[cfg.glasses][idx]);
        const oPair = outfitMap[cfg.outfit];
        const oColor = hexToColorName(cfg.outfitColor, lang);
        if (oPair) parts.push(oColor ? (lang === 'en' ? `wearing a ${oColor} ${oPair[1]}` : `portant un ${oPair[0]} ${oColor}`) : (lang === 'en' ? `wearing ${oPair[1]}` : `en ${oPair[0]}`));
        return parts.join(', ');
    }

    function parseHeadingVisuals(heading, lang) {
        const raw = cleanSentence(heading || '');
        if (!raw) return { space: '', place: '', timeLight: '' };

        let space = '';
        let rest = raw;
        const mPrefix = rest.match(/^(INT\.?\s*\/\s*EXT\.?|EXT\.?\s*\/\s*INT\.?|INT\.?|EXT\.?)\s*/i);
        if (mPrefix) {
            const p = mPrefix[1].toUpperCase();
            if (p.includes('/')) space = lang === 'en' ? 'interior-exterior threshold' : 'seuil intérieur/extérieur';
            else if (p.startsWith('INT')) space = lang === 'en' ? 'interior' : 'intérieur';
            else space = lang === 'en' ? 'exterior' : 'extérieur';
            rest = rest.slice(mPrefix[0].length).trim();
        }

        let timeLight = '';
        let place = rest;
        const mTime = rest.match(/\s*[-–—]\s*(AUBE|MATIN|JOUR|MIDI|APRÈS-MIDI|CRÉPUSCULE|SOIR|NUIT|DAWN|MORNING|DAY|DUSK|EVENING|NIGHT)\s*$/i);
        if (mTime) {
            place = rest.slice(0, mTime.index).trim();
            const t = mTime[1].toUpperCase();
            const map = {
                AUBE:       ['lumière rasante dorée de l’aube, brume légère', 'soft golden dawn light, subtle morning mist'],
                DAWN:       ['lumière rasante dorée de l’aube, brume légère', 'soft golden dawn light, subtle morning mist'],
                MATIN:      ['lumière matinale claire et fraîche', 'crisp natural morning daylight'],
                MORNING:    ['lumière matinale claire et fraîche', 'crisp natural morning daylight'],
                JOUR:       ['lumière naturelle du jour réaliste', 'natural daylight, balanced shadows'],
                DAY:        ['lumière naturelle du jour réaliste', 'natural daylight, balanced shadows'],
                MIDI:       ['lumière zénithale franche', 'high midday sun, crisp shadows'],
                'APRÈS-MIDI':['lumière chaude de fin d’après-midi', 'warm late-afternoon sunlight'],
                CRÉPUSCULE: ['lumière bleue-ambrée du crépuscule, ombres allongées', 'twilight dusk glow, amber horizon and deep blue shadows'],
                DUSK:       ['lumière bleue-ambrée du crépuscule, ombres allongées', 'twilight dusk glow, amber horizon and deep blue shadows'],
                SOIR:       ['lumières pratiques chaudes de soirée, pénombre cinéma', 'evening practical lighting, rich cinema shadows'],
                EVENING:    ['lumières pratiques chaudes de soirée, pénombre cinéma', 'evening practical lighting, rich cinema shadows'],
                NUIT:       ['éclairage nocturne cinématographique contrasté, sources pratiques', 'cinematic night lighting, practical light sources, deep atmospheric shadows'],
                NIGHT:      ['éclairage nocturne cinématographique contrasté, sources pratiques', 'cinematic night lighting, practical light sources, deep atmospheric shadows']
            };
            if (map[t]) timeLight = map[t][lang === 'en' ? 1 : 0];
        }
        return { space, place, timeLight };
    }

    function normalizeGlobalStyle(lang) {
        const genreProf = (typeof GENRE_PROFILES !== 'undefined' && appState && GENRE_PROFILES[appState.genre]) || {};
        const raw = cleanSentence((appState && appState.aiStyle) || genreProf.aiStyle || 'cinematic film still, 35mm film grain, rich textures')
            .replace(/--ar\s+\S+/gi, '')
            .replace(/--v\s+\S+/gi, '')
            .replace(/--style\s+\S+/gi, '')
            .replace(/\s+,/g, ',')
            .replace(/,\s*,+/g, ',')
            .trim();
        if (lang === 'fr' && typeof translatePromptTextOffline === 'function') {
            return cleanSentence(translatePromptTextOffline(raw, 'fr'));
        }
        return raw;
    }

    function buildEngineTail(engine, ratio, lang, noExtra = '') {
        const r = ratio || '16:9';
        const mjRatio = r === '2.39:1' ? '21:9' : r;
        if (engine === 'midjourney') {
            const noList = ['text', 'watermark', 'blurry', 'deformed hands', 'extra fingers', noExtra].filter(Boolean).join(', ');
            return ` --ar ${mjRatio} --style raw --v 6.1 --no ${noList}`;
        }
        if (engine === 'flux') {
            return lang === 'en'
                ? ` Aspect ratio ${r}, ultra-detailed photorealistic 35mm cinema still.`
                : ` Format ${r}, photoréalisme cinéma 35mm haute définition.`;
        }
        return lang === 'en'
            ? ` Aspect ratio ${r}, live-action feature film still, natural textures, crisp optical focus.`
            : ` Format ${r}, photogramme de film cinéma en prises de vues réelles, textures naturelles, mise au point optique nette.`;
    }

    function getAllScenesOrdered() {
        const out = [];
        const map = (appState && appState.scenes) || {};
        const steps = [];
        if (typeof UNCLASSIFIED_STEP !== 'undefined') steps.push(UNCLASSIFIED_STEP);
        if (typeof HERO_STEPS !== 'undefined' && Array.isArray(HERO_STEPS)) HERO_STEPS.forEach(s => steps.push(s));
        steps.forEach(st => {
            (map[st.id] || []).forEach(sc => out.push({ step: st, scene: sc }));
        });
        return out;
    }

    // =========================================================================
    // 1. GÉNÉRATEURS ULTRA-PRÉCIS POUR LA BIBLE (PERSO, LIEU, OBJET, FAIT)
    // =========================================================================
    function buildPrecisionPromptsForCharacter(char, opts = {}) {
        const lang = getLang(opts.lang);
        const engine = V149_ENGINES[opts.engine] ? opts.engine : activeEngine;
        const missingHints = [];
        let score = 25;
        if (!char) return { imagePrompt: '', videoPrompt: '', negativePrompt: '', audioPrompt: '', fullPack: '', precisionScore: 0, missingHints: ['Sélectionnez un personnage.'] };

        const name = cleanSentence(char.name || (lang === 'en' ? 'Protagonist' : 'Protagoniste'));
        const appearance = cleanSentence(char.appearance || '');
        const spVisual = describeSpStudioVisuals(char.spStudioConfig, lang);
        const phys = appearance || spVisual;
        if (appearance.length >= 20) score += 35;
        else if (phys) {
            score += 20;
            missingHints.push('Complétez le champ « Apparence physique » (âge, visage, tenue) pour verrouiller la cohérence sur tous les plans.');
        } else {
            missingHints.push('Décrivez l’apparence physique ou personnalisez le personnage dans SP-Studio.');
        }

        const trait = cleanSentence(char.trait || '');
        if (trait) score += 15;
        else missingHints.push('Ajoutez un trait de posture ou d’attitude (regard, expression) pour enrichir le jeu vidéo.');

        const styleText = normalizeGlobalStyle(lang);
        if (appState && appState.aiStyle) score += 10;

        // Vérifie si le personnage a un profil vocal ou des répliques dans le script
        const voice = char.voice || {};
        const voiceDesc = cleanSentence([voice.gender, voice.age, voice.tone, voice.pace, voice.notes].filter(Boolean).join(', '));
        if (voiceDesc) score += 15;
        score = Math.min(100, score);

        const negativePrompt = lang === 'en'
            ? 'text, watermark, label, collage borders, inconsistent face, cross-eyed, deformed hands, extra fingers, mutated anatomy, plastic skin, CGI doll look, cartoon, blurry, lowres'
            : 'texte incrusté, filigrane, cadre collage, visage incohérent, strabisme, mains déformées, doigts en trop, anatomie mutée, peau plastique, rendu poupée 3D, flou, basse résolution';

        const tail = buildEngineTail(engine, '3:4', lang, 'inconsistent face');
        const imagePrompt = (lang === 'en'
            ? cleanSentence([
                `Cinematic character reference portrait of ${name}, medium close-up, eye-level, 85mm prime portrait lens, shallow depth of field.`,
                phys ? `Physical appearance & wardrobe: ${phys}.` : 'Natural realistic human features, distinctive cinematic wardrobe.',
                trait ? `Expression & presence: ${trait}.` : 'Subtle authentic expression, expressive eyes, natural posture.',
                `Lighting: soft cinematic key light with crisp rim light separating subject from neutral dark studio background.`,
                styleText ? `Film look: ${styleText}, consistent character design anchor.` : ''
            ].filter(Boolean).join(' '))
            : cleanSentence([
                `Portrait cinéma de référence du personnage ${name}, plan rapproché poitrine, hauteur des yeux, objectif portrait 85mm, faible profondeur de champ.`,
                phys ? `Apparence physique et tenue : ${phys}.` : 'Traits humains réalistes et distinctifs, costume cinéma cohérent.',
                trait ? `Expression et présence : ${trait}.` : 'Expression subtile et authentique, regard vivant, posture naturelle.',
                `Éclairage : lumière clé cinéma douce avec fin contre-jour détachant la silhouette sur fond studio neutre sombre.`,
                styleText ? `Esthétique film : ${styleText}, modèle de cohérence personnage.` : ''
            ].filter(Boolean).join(' '))) + tail;

        const engineVidLabel = engine === 'kling' ? 'Kling / Runway' : 'Veo / Google Vids';
        const videoPrompt = lang === 'en'
            ? [
                `[${engineVidLabel} • Character Screen Test • 16:9 • 5s]`,
                `Camera: medium close-up, 85mm cinema lens, very slow subtle push-in.`,
                `Subject: ${name}${phys ? ' — ' + phys : ''}.`,
                `Performance (0-5s): ${trait || 'calm grounded presence'}, natural breathing, subtle eye movement turning slowly toward camera, authentic micro-expressions, realistic hair and fabric motion.`,
                `Lighting & Look: cinematic directional key light, soft bokeh background, ${styleText}, 24fps live-action.`
            ].join('\n')
            : [
                `[${engineVidLabel} • Test Caméra Personnage • 16:9 • 5s]`,
                `Caméra : plan rapproché poitrine, objectif 85mm, très léger travelling avant.`,
                `Sujet : ${name}${phys ? ' — ' + phys : ''}.`,
                `Jeu d'acteur (0–5s) : ${trait || 'présence calme et habitée'}, respiration naturelle, lent mouvement du regard vers la caméra, micro-expressions réalistes, mouvement subtil des cheveux et du tissu.`,
                `Lumière & Rendu : lumière clé cinéma douce, bokeh cinématographique, ${styleText}, 24 i/s prises de vues réelles.`
            ].join('\n');

        // Extrait une réplique exemple du personnage depuis les scènes
        let sampleLine = '';
        const nameLow = name.toLowerCase();
        for (const { scene } of getAllScenesOrdered()) {
            const dlg = (scene.dialogue || '').split('\n');
            for (let i = 0; i < dlg.length; i++) {
                if (dlg[i].toLowerCase().includes(nameLow) && dlg[i + 1] && dlg[i + 1].trim()) {
                    sampleLine = dlg[i + 1].trim();
                    break;
                }
            }
            if (sampleLine) break;
        }
        const audioPrompt = lang === 'en'
            ? [
                `Voice Profile (ElevenLabs) — ${name} (${char.archetype || 'Character'})`,
                `Timbre & delivery: ${voiceDesc || 'natural cinematic voice, grounded emotional nuance, clear articulation, realistic breath'}.`,
                sampleLine ? `Sample line: "${sampleLine}"` : `Sample line: "I know what it costs, and I'm still going."`
            ].join('\n')
            : [
                `Profil Voix (ElevenLabs) — ${name} (${char.archetype || 'Personnage'})`,
                `Timbre & diction : ${voiceDesc || 'voix cinéma naturelle, nuances émotionnelles justes, diction claire, respiration réaliste'}.`,
                sampleLine ? `Réplique test : « ${sampleLine} »` : `Réplique test : « Je sais exactement ce que ça coûte, et j'y vais quand même. »`
            ].join('\n');

        const fullPack = [
            `=== 🎭 PERSONNAGE : ${name} (${V149_ENGINES[engine].label} • ${lang.toUpperCase()}) ===`,
            `\n[🖼️ PROMPT PORTRAIT / COHÉRENCE]\n${imagePrompt}`,
            `\n[🚫 PROMPT NÉGATIF]\n${negativePrompt}`,
            `\n[🎬 PROMPT VIDÉO — TEST CAMÉRA]\n${videoPrompt}`,
            `\n[🎙️ PROFIL VOIX ELEVENLABS]\n${audioPrompt}`
        ].join('\n');

        return { imagePrompt, videoPrompt, negativePrompt, audioPrompt, fullPack, precisionScore: score, missingHints, lang, engine };
    }

    function buildPrecisionPromptsForLocation(loc, opts = {}) {
        const lang = getLang(opts.lang);
        const engine = V149_ENGINES[opts.engine] ? opts.engine : activeEngine;
        const missingHints = [];
        let score = 25;
        if (!loc) return { imagePrompt: '', videoPrompt: '', negativePrompt: '', audioPrompt: '', fullPack: '', precisionScore: 0, missingHints: ['Sélectionnez un lieu.'] };

        const prefixInfo = parseHeadingVisuals(`${loc.prefix || 'INT.'} ${loc.name || ''}`, lang);
        const name = cleanSentence(loc.name || (lang === 'en' ? 'Film Location' : 'Décor de film'));
        const desc = cleanSentence(loc.description || '');
        const atmos = cleanSentence(loc.atmosphere || '');
        const props = cleanSentence(loc.props || '');

        if (desc.length >= 20) score += 30;
        else missingHints.push('Ajoutez une description architecturale (matières, volumes, textures) sur la fiche Lieu.');
        if (atmos) score += 20;
        else missingHints.push('Précisez l’atmosphère et l’éclairage (brume, néons, lumière rasante, heure du jour).');
        if (props) score += 15;
        if (appState && appState.aiStyle) score += 10;
        score = Math.min(100, score);

        const styleText = normalizeGlobalStyle(lang);
        const negativePrompt = lang === 'en'
            ? 'people, crowds, characters, text, watermark, logo, warped perspective, crooked architecture, CGI video game look, blurry, lowres'
            : 'foule, personnages aléatoires, texte incrusté, filigrane, perspective déformée, architecture tordue, rendu jeu vidéo, flou, basse résolution';

        const tail = buildEngineTail(engine, '16:9', lang, 'people, crowds');
        const imagePrompt = (lang === 'en'
            ? cleanSentence([
                `Cinematic wide establishing shot, 24mm anamorphic lens, deep architectural perspective, empty film set without people.`,
                `Location: ${prefixInfo.space ? prefixInfo.space + ', ' : ''}${name}${desc ? ' — ' + desc : ''}.`,
                props ? `Key set dressing & props: ${props}.` : '',
                atmos ? `Atmosphere & lighting: ${atmos}.` : 'Atmospheric volumetric lighting, rich textures and realistic shadows.',
                styleText ? `Visual style: ${styleText}.` : ''
            ].filter(Boolean).join(' '))
            : cleanSentence([
                `Plan d'ensemble cinématographique d'établissement, objectif grand-angle 24mm anamorphique, profondeur architecturale, décor vide sans personnages.`,
                `Lieu : ${prefixInfo.space ? prefixInfo.space + ', ' : ''}${name}${desc ? ' — ' + desc : ''}.`,
                props ? `Accessoires et détails du décor : ${props}.` : '',
                atmos ? `Atmosphère et lumière : ${atmos}.` : 'Éclairage cinématographique volumétrique, textures riches et ombres naturelles.',
                styleText ? `Esthétique : ${styleText}.` : ''
            ].filter(Boolean).join(' '))) + tail;

        const engineVidLabel = engine === 'kling' ? 'Kling / Runway' : 'Veo / Google Vids';
        const videoPrompt = lang === 'en'
            ? [
                `[${engineVidLabel} • Location Establishing Shot • 16:9 • 5s]`,
                `Camera: 24mm wide cinema lens, slow smooth lateral dolly glide revealing the depth of the set.`,
                `Environment: ${prefixInfo.space ? prefixInfo.space + ', ' : ''}${name}${desc ? ' — ' + desc : ''}.`,
                props ? `Visible details: ${props}.` : '',
                `Motion (0-5s): subtle ambient life (drifting dust motes, shifting light beams, gentle weather or reflections), strictly locked architecture, 24fps cinema look.`,
                `Atmosphere: ${atmos || 'immersive cinema lighting'}. ${styleText}.`
            ].filter(Boolean).join('\n')
            : [
                `[${engineVidLabel} • Plan d'Établissement Décor • 16:9 • 5s]`,
                `Caméra : objectif 24mm cinéma, lent travelling latéral fluide révélant la profondeur du décor.`,
                `Environnement : ${prefixInfo.space ? prefixInfo.space + ', ' : ''}${name}${desc ? ' — ' + desc : ''}.`,
                props ? `Détails visibles : ${props}.` : '',
                `Mouvement (0–5s) : vie ambiante subtile (poussières dans les rayons, reflets, météo légère), architecture parfaitement stable, rendu cinéma 24 i/s.`,
                `Ambiance : ${atmos || 'éclairage cinématographique immersif'}. ${styleText}.`
            ].filter(Boolean).join('\n');

        const audioPrompt = lang === 'en'
            ? `Spatial Soundscape for ${name} (${prefixInfo.space || 'location'}): realistic room tone, ${atmos || 'subtle ambient wind and distant environment textures'}, organic stereo foley, film-grade acoustics.`
            : `Ambiance Sonore Spatialisée pour ${name} (${prefixInfo.space || 'lieu'}) : acoustique réaliste du lieu, ${atmos || 'souffle ambiant subtil et textures environnementales lointaines'}, bruitages stéréo haute fidélité.`;

        const fullPack = [
            `=== 📍 LIEU : ${name} (${V149_ENGINES[engine].label} • ${lang.toUpperCase()}) ===`,
            `\n[🖼️ PROMPT DÉCOR / ESTABLISHING SHOT]\n${imagePrompt}`,
            `\n[🚫 PROMPT NÉGATIF]\n${negativePrompt}`,
            `\n[🎬 PROMPT VIDÉO — TRAVELLING DÉCOR]\n${videoPrompt}`,
            `\n[🔊 AMBIANCE SONORE DU LIEU]\n${audioPrompt}`
        ].join('\n');

        return { imagePrompt, videoPrompt, negativePrompt, audioPrompt, fullPack, precisionScore: score, missingHints, lang, engine };
    }

    function buildPrecisionPromptsForItem(item, opts = {}) {
        const lang = getLang(opts.lang);
        const engine = V149_ENGINES[opts.engine] ? opts.engine : activeEngine;
        const missingHints = [];
        let score = 30;
        if (!item) return { imagePrompt: '', videoPrompt: '', negativePrompt: '', audioPrompt: '', fullPack: '', precisionScore: 0, missingHints: ['Sélectionnez un objet.'] };

        const name = cleanSentence(item.name || (lang === 'en' ? 'Hero Prop' : 'Objet clé'));
        const cat = cleanSentence(item.category || '');
        const desc = cleanSentence(item.description || '');
        const status = cleanSentence(item.status || '');
        if (desc.length >= 15) score += 40;
        else missingHints.push('Précisez les matières, l’usure et la taille de l’objet pour un rendu cinéma fidèle.');
        if (cat) score += 15;
        if (status) score += 15;
        score = Math.min(100, score);

        const styleText = normalizeGlobalStyle(lang);
        const negativePrompt = lang === 'en'
            ? 'hands holding object, text, watermark, white e-commerce background, plastic toy look, blurry, deformed geometry, lowres'
            : 'mains visibles, texte incrusté, filigrane, fond blanc catalogue e-commerce, aspect jouet plastique, géométrie déformée, flou';

        const tail = buildEngineTail(engine, '16:9', lang, 'white background');
        const imagePrompt = (lang === 'en'
            ? cleanSentence([
                `Cinematic macro hero-prop film still, 85mm macro lens, shallow depth of field, tactile physical textures.`,
                `Object: ${name}${cat ? ' (' + cat + ')' : ''}${desc ? ' — ' + desc : ''}.`,
                status ? `Condition & wear: ${status}.` : '',
                `Staging: resting naturally on a moody dark weathered surface, dramatic raking side key light highlighting surface patina and micro-scratches.`,
                styleText ? `Film style: ${styleText}.` : ''
            ].filter(Boolean).join(' '))
            : cleanSentence([
                `Photogramme cinéma macro d'objet clé (hero prop), objectif macro 85mm, faible profondeur de champ, textures physiques réalistes.`,
                `Objet : ${name}${cat ? ' (' + cat + ')' : ''}${desc ? ' — ' + desc : ''}.`,
                status ? `État et patine : ${status}.` : '',
                `Mise en scène : posé naturellement sur une surface sombre texturée, lumière rasante latérale révélant les micro-rayures et les matières.`,
                styleText ? `Esthétique film : ${styleText}.` : ''
            ].filter(Boolean).join(' '))) + tail;

        const engineVidLabel = engine === 'kling' ? 'Kling / Runway' : 'Veo / Google Vids';
        const videoPrompt = lang === 'en'
            ? `[${engineVidLabel} • Hero Prop Macro • 16:9 • 4s]\nCamera: 85mm macro cinema lens, ultra-slow subtle orbital push-in with gentle rack focus.\nSubject: ${name}${desc ? ' — ' + desc : ''}.\nLighting & Physics: raking dramatic side light gliding across authentic surface textures, floating dust motes, ${styleText}, 24fps.`
            : `[${engineVidLabel} • Gros Plan Objet • 16:9 • 4s]\nCaméra : objectif macro 85mm, très lent mouvement orbital avec léger point de netteté progressif.\nSujet : ${name}${desc ? ' — ' + desc : ''}.\nLumière & Matière : faisceau latéral glissant sur la patine réelle de l'objet, poussières en suspension, ${styleText}, 24 i/s.`;

        const audioPrompt = lang === 'en'
            ? `Foley & sound signature for ${name}: tactile close-up handling sound, realistic material resonance.`
            : `Signature sonore / bruitage pour ${name} : manipulation rapprochée réaliste, résonance authentique de la matière.`;

        const fullPack = [
            `=== 🎒 OBJET : ${name} (${V149_ENGINES[engine].label} • ${lang.toUpperCase()}) ===`,
            `\n[🖼️ PROMPT MACRO OBJET]\n${imagePrompt}`,
            `\n[🚫 PROMPT NÉGATIF]\n${negativePrompt}`,
            `\n[🎬 PROMPT VIDÉO — GROS PLAN]\n${videoPrompt}`
        ].join('\n');

        return { imagePrompt, videoPrompt, negativePrompt, audioPrompt, fullPack, precisionScore: score, missingHints, lang, engine };
    }

    function buildPrecisionPromptsForFact(fact, opts = {}) {
        const lang = getLang(opts.lang);
        const engine = V149_ENGINES[opts.engine] ? opts.engine : activeEngine;
        const missingHints = [];
        let score = 30;
        if (!fact) return { imagePrompt: '', videoPrompt: '', negativePrompt: '', audioPrompt: '', fullPack: '', precisionScore: 0, missingHints: ['Sélectionnez un fait canonique.'] };

        const title = cleanSentence(fact.title || (lang === 'en' ? 'World Lore Keyframe' : 'Concept Univers'));
        const cat = cleanSentence(fact.category || '');
        const desc = cleanSentence(fact.description || fact.impact || '');
        if (desc.length >= 20) score += 45;
        else missingHints.push('Ajoutez des détails visuels concrets dans la description du fait pour guider le concept art.');
        if (cat) score += 15;
        if (appState && appState.aiStyle) score += 10;
        score = Math.min(100, score);

        const styleText = normalizeGlobalStyle(lang);
        const negativePrompt = lang === 'en'
            ? 'text, infographic labels, diagram arrows, watermark, cartoon clipart, blurry, lowres'
            : 'texte incrusté, flèches de schéma, infographie, filigrane, dessin enfantin, flou, basse résolution';

        const tail = buildEngineTail(engine, '16:9', lang, 'text, infographic');
        const imagePrompt = (lang === 'en'
            ? cleanSentence([
                `Cinematic concept art keyframe illustrating a pivotal world event / rule, 35mm widescreen cinema composition.`,
                `Visual concept: ${title}${desc ? ' — ' + desc : ''}.`,
                `Visual storytelling: show concrete atmospheric consequences through environment, light, and symbolic details without any on-screen text.`,
                styleText ? `Aesthetic: ${styleText}.` : ''
            ].filter(Boolean).join(' '))
            : cleanSentence([
                `Concept art cinématographique clé illustrant un événement ou une règle fondatrice de l'univers, cadre panoramique 35mm.`,
                `Concept visuel : ${title}${desc ? ' — ' + desc : ''}.`,
                `Narration par l'image : montrer les conséquences visuelles concrètes dans le décor, la lumière et les détails symboliques, sans aucun texte à l'image.`,
                styleText ? `Esthétique : ${styleText}.` : ''
            ].filter(Boolean).join(' '))) + tail;

        const engineVidLabel = engine === 'kling' ? 'Kling / Runway' : 'Veo / Google Vids';
        const videoPrompt = lang === 'en'
            ? `[${engineVidLabel} • Prologue / Lore Sequence • 16:9 • 5s]\nCamera: sweeping atmospheric 35mm cinema push-in.\nVisual Concept: ${title}${desc ? ' — ' + desc : ''}.\nMotion (0-5s): evocative slow-motion atmospheric movement, dramatic light shift, ${styleText}, 24fps cinema quality.`
            : `[${engineVidLabel} • Séquence Prologue / Univers • 16:9 • 5s]\nCaméra : lent mouvement d'appareil 35mm atmosphérique.\nConcept visuel : ${title}${desc ? ' — ' + desc : ''}.\nMouvement (0–5s) : ralenti cinématographique évocateur, jeu d'ombres et de lumière, ${styleText}, qualité film 24 i/s.`;

        const audioPrompt = lang === 'en'
            ? `Atmospheric narrator / prologue soundbed for "${title}": deep cinematic drone, evocative subtle sound design.`
            : `Habillage sonore prologue pour « ${title} » : nappe cinématographique profonde, sound design évocateur.`;

        const fullPack = [
            `=== 📜 FAIT / LORE : ${title} (${V149_ENGINES[engine].label} • ${lang.toUpperCase()}) ===`,
            `\n[🖼️ PROMPT CONCEPT ART]\n${imagePrompt}`,
            `\n[🚫 PROMPT NÉGATIF]\n${negativePrompt}`,
            `\n[🎬 PROMPT VIDÉO — PROLOGUE]\n${videoPrompt}`
        ].join('\n');

        return { imagePrompt, videoPrompt, negativePrompt, audioPrompt, fullPack, precisionScore: score, missingHints, lang, engine };
    }

    // =========================================================================
    // 2. GÉNÉRATEUR ULTRA-PRÉCIS POUR LES SCÈNES
    // =========================================================================
    function getSceneCinematographyDescriptions(scene, lang) {
        const c = (scene && scene.cinematography) || null;
        const shotMap = {
            wide:    ["plan d'ensemble large", 'wide establishing shot'],
            medium:  ['plan moyen', 'medium shot'],
            cowboy:  ['plan américain', 'medium-wide cowboy shot'],
            mcu:     ['plan rapproché taille', 'medium close-up'],
            closeup: ['gros plan expressif', 'intimate close-up'],
            ecu:     ['très gros plan détail', 'extreme close-up detail shot']
        };
        const angleMap = {
            eye:   ['caméra à hauteur des yeux', 'eye-level camera'],
            low:   ['contre-plongée dramatique', 'dramatic low-angle'],
            high:  ['plongée plongeante', 'high-angle looking down'],
            dutch: ['cadrage légèrement incliné (Dutch angle)', 'subtle Dutch tilt'],
            ots:   ["cadrage par-dessus l'épaule", 'over-the-shoulder framing']
        };
        const motionMap = {
            static:    ['plan fixe posé sur trépied', 'locked-off static tripod shot'],
            push_in:   ['travelling avant lent vers le sujet', 'slow deliberate dolly push-in'],
            pull_back: ['travelling arrière lent révélant le décor', 'slow cinematic dolly pull-back revealing the environment'],
            pan:       ['panoramique latéral fluide', 'smooth horizontal pan'],
            steadicam: ['suivi fluide au steadicam', 'fluid steadicam tracking shot'],
            handheld:  ['caméra portée organique et nerveuse', 'urgent organic handheld camera']
        };
        const lensMap = {
            '24mm': ['objectif grand-angle 24mm cinéma', '24mm wide cinema lens'],
            '35mm': ['objectif cinéma 35mm anamorphique', '35mm anamorphic cinema lens'],
            '50mm': ['objectif fixe 50mm à faible profondeur de champ', '50mm prime lens, shallow depth of field'],
            '85mm': ['téléobjectif portrait 85mm avec bokeh crémeux', '85mm portrait lens, creamy shallow bokeh']
        };
        const lightMap = {
            golden_hour:          ['éclairage heure dorée chaude en contre-jour ambré', 'warm golden hour sunlight with amber rim light'],
            chiaroscuro:          ['clair-obscur film noir marqué, lumière clé latérale dure', 'dramatic chiaroscuro film noir lighting, hard side key light'],
            neon_cyber:           ['éclairage nocturne néon cyan et magenta, reflets humides', 'nocturnal cyan and magenta neon lighting with wet surface reflections'],
            moonlight:            ['clair de lune bleuté argenté, brume nocturne', 'cool silvery moonlight with deep blue shadows and light mist'],
            overcast_natural:     ['lumière naturelle diffuse par ciel couvert, rendu réaliste', 'soft overcast natural daylight, naturalistic color grading'],
            backlight_silhouette: ['fort contre-jour volumétrique découpant la silhouette', 'strong volumetric backlighting creating a luminous silhouette halo'],
            candle_warm:          ['lueur intime et chaude à la bougie, arrière-plan dans la pénombre', 'intimate warm practical candlelight with velvety dark falloff'],
            high_key_clinical:    ['éclairage clinique froid et uniforme', 'clean clinical cool-white overhead lighting']
        };

        const idx = lang === 'en' ? 1 : 0;
        if (c && (c.shot || c.light || c.lens || c.motion)) {
            return {
                framing: [shotMap[c.shot]?.[idx], angleMap[c.angle]?.[idx], lensMap[c.lens]?.[idx]].filter(Boolean).join(', '),
                motion: motionMap[c.motion]?.[idx] || (lang === 'en' ? 'slow subtle cinematic push-in' : 'travelling avant lent et subtil'),
                lighting: lightMap[c.light]?.[idx] || '',
                ratio: c.ratio || '16:9',
                hasCustom: true
            };
        }

        const camEmo = (scene && scene.cameraEmotion && typeof CAMERA_EMOTION_GUIDE !== 'undefined')
            ? CAMERA_EMOTION_GUIDE.find(e => e.id === scene.cameraEmotion)
            : null;
        if (camEmo) {
            return {
                framing: lang === 'en' ? camEmo.promptImgEn : camEmo.promptImgFr,
                motion: lang === 'en' ? camEmo.promptVidEn : camEmo.promptVidFr,
                lighting: '',
                ratio: '16:9',
                hasCustom: true
            };
        }

        return {
            framing: lang === 'en' ? 'medium cinematic shot, eye-level, 35mm cinema lens' : 'plan moyen cinéma, hauteur des yeux, objectif 35mm',
            motion: lang === 'en' ? 'slow controlled dolly push-in' : 'travelling avant lent et maîtrisé',
            lighting: '',
            ratio: '16:9',
            hasCustom: false
        };
    }

    function buildPrecisionPromptsForScene(scene, stepId, opts = {}) {
        const lang = getLang(opts.lang);
        const engine = V149_ENGINES[opts.engine] ? opts.engine : activeEngine;
        const missingHints = [];
        let score = 20;

        if (!scene) {
            return {
                imagePrompt: '', videoPrompt: '', negativePrompt: '', audioPrompt: '',
                fullPack: '', precisionScore: 0, missingHints: ['Sélectionnez ou créez une scène.']
            };
        }

        const headingInfo = parseHeadingVisuals(scene.heading, lang);
        const cam = getSceneCinematographyDescriptions(scene, lang);
        if (cam.hasCustom) score += 15;
        else missingHints.push('Réglez le cadrage/lumière dans le Copilote Réalisateur pour un plan sur mesure.');

        const loc = scene.locationId
            ? (appState.locations || []).find(l => String(l.id) === String(scene.locationId))
            : null;
        const locParts = [];
        if (headingInfo.space) locParts.push(headingInfo.space);
        if (loc) {
            locParts.push(loc.name);
            if (loc.description) locParts.push(cleanSentence(loc.description));
            if (loc.atmosphere) locParts.push(cleanSentence(loc.atmosphere));
            if (loc.props) locParts.push((lang === 'en' ? 'visible set details: ' : 'détails du décor : ') + cleanSentence(loc.props));
            score += 20;
        } else if (headingInfo.place && !/nouveau lieu/i.test(headingInfo.place)) {
            locParts.push(headingInfo.place);
            score += 10;
            missingHints.push('Liez une fiche Lieu (Bible) pour injecter architecture et texture.');
        } else {
            locParts.push(lang === 'en' ? 'cinematic film set' : 'décor de cinéma détaillé');
            missingHints.push('Précisez l’intitulé du lieu (ex. INT. LABORATOIRE - NUIT) ou liez un Lieu.');
        }
        const settingText = cleanSentence(locParts.join(', '));

        const chars = (scene.characterIds || [])
            .map(id => (appState.characters || []).find(c => String(c.id) === String(id)))
            .filter(Boolean);
        let hasVisualCharDetails = false;
        const charDescriptions = chars.map(c => {
            const phys = cleanSentence(c.appearance || '') || describeSpStudioVisuals(c.spStudioConfig, lang);
            if (phys) hasVisualCharDetails = true;
            const trait = cleanSentence(c.trait || '');
            const details = [phys, trait].filter(Boolean).join(', ');
            return details ? `${c.name} (${details})` : c.name;
        });
        if (chars.length > 0 && hasVisualCharDetails) score += 20;
        else if (chars.length > 0) {
            score += 10;
            missingHints.push('Renseignez l’apparence physique des personnages dans la Bible pour verrouiller leur visage/tenue.');
        } else {
            missingHints.push('Associez les personnages présents à cette scène dans l’Inspecteur.');
        }
        const subjectText = charDescriptions.length
            ? charDescriptions.join(lang === 'en' ? ' and ' : ' et ')
            : (lang === 'en' ? 'a lone protagonist' : 'un protagoniste solitaire');

        const items = (scene.itemIds || [])
            .map(id => (appState.items || []).find(it => String(it.id) === String(id)))
            .filter(Boolean);
        const itemsText = items.length
            ? items.map(it => it.description ? `${it.name} (${cleanSentence(it.description)})` : it.name).join(', ')
            : '';

        const rawAction = cleanSentence(scene.synopsis || '');
        const rawConflict = cleanSentence(scene.conflict || '');
        let actionText = rawAction;
        if (rawAction.length >= 25) score += 20;
        else if (rawAction.length > 0) score += 10;
        else {
            actionText = rawConflict || (lang === 'en' ? 'tense dramatic stillness before action' : 'instant dramatique suspendu chargé de tension');
            missingHints.push('Décrivez une action visuelle concrète (gestes, posture, regard) dans la scène.');
        }

        const lightText = cam.lighting || headingInfo.timeLight || (lang === 'en' ? 'cinematic directional lighting, soft atmospheric depth' : 'éclairage cinématographique directionnel, profondeur atmosphérique');
        const styleText = normalizeGlobalStyle(lang);
        if (appState && appState.aiStyle && appState.aiStyle.trim()) score += 5;
        score = Math.min(100, score);

        const negativePrompt = lang === 'en'
            ? 'text, watermark, subtitles, logo, UI overlay, blurry, out of focus, deformed hands, extra fingers, mutated anatomy, inconsistent face, plastic skin, CGI doll look, oversaturated, lowres, jpeg artifacts'
            : 'texte incrusté, filigrane, sous-titres, logo, flou, mains déformées, doigts en trop, anatomie incohérente, visage déformé, peau plastique, rendu amateur, basse résolution, artefacts de compression';

        const ratio = cam.ratio || '16:9';
        const engineTail = buildEngineTail(engine, ratio, lang);

        const imageSegments = lang === 'en'
            ? [
                `${cam.framing}.`,
                `Subject: ${subjectText}.`,
                `Action & posture: ${actionText}.`,
                itemsText ? `Key visible props: ${itemsText}.` : '',
                `Setting: ${settingText}.`,
                `Lighting & atmosphere: ${lightText}.`,
                styleText ? `Visual style: ${styleText}.` : ''
            ]
            : [
                `${cam.framing}.`,
                `Sujet : ${subjectText}.`,
                `Action & posture : ${actionText}.`,
                itemsText ? `Objets visibles clés : ${itemsText}.` : '',
                `Décor : ${settingText}.`,
                `Lumière & atmosphère : ${lightText}.`,
                styleText ? `Esthétique : ${styleText}.` : ''
            ];
        const imagePrompt = cleanSentence(imageSegments.filter(Boolean).join(' ')) + engineTail;

        const dur = Number(scene.durationSec) || 5;
        const clipDur = Math.min(10, Math.max(4, dur <= 10 ? dur : 5));
        const engineVidLabel = engine === 'kling' ? 'Kling / Runway' : 'Veo / Google Vids';
        const videoPrompt = lang === 'en'
            ? [
                `[${engineVidLabel} • ${ratio} • ${clipDur}s]`,
                `Camera: ${cam.framing}; motion: ${cam.motion}.`,
                `Subject: ${subjectText}.`,
                `Setting: ${settingText}.`,
                itemsText ? `Props: ${itemsText}.` : '',
                `Continuous Action (0-${clipDur}s): ${actionText}. Natural micro-expressions, realistic cloth and ambient motion, strict character and lighting continuity.`,
                `Lighting & Look: ${lightText}. ${styleText}, smooth 24fps cinema motion.`
            ].filter(Boolean).join('\n')
            : [
                `[${engineVidLabel} • ${ratio} • ${clipDur}s]`,
                `Caméra : ${cam.framing} ; mouvement : ${cam.motion}.`,
                `Sujet : ${subjectText}.`,
                `Décor : ${settingText}.`,
                itemsText ? `Accessoires : ${itemsText}.` : '',
                `Action continue (0–${clipDur}s) : ${actionText}. Micro-expressions naturelles, physique réaliste des vêtements et du décor, continuité stricte des visages et de la lumière.`,
                `Lumière & Rendu : ${lightText}. ${styleText}, mouvement cinéma fluide 24 i/s.`
            ].filter(Boolean).join('\n');

        const soundRaw = cleanSentence(scene.soundAmbience || '');
        const musicTitle = scene.music && scene.music.title ? cleanSentence(scene.music.title) : '';
        const dlgRaw = (scene.dialogue || '').trim();
        const audioParts = [];
        if (lang === 'en') {
            audioParts.push(`Soundscape (${settingText}): ${soundRaw || 'realistic spatial room tone, subtle footsteps and organic foley'}.`);
            if (musicTitle) audioParts.push(`Score mood: ${musicTitle}.`);
            if (dlgRaw) audioParts.push(`Dialogue / Voiceover:\n${dlgRaw}`);
        } else {
            audioParts.push(`Ambiance sonore (${settingText}) : ${soundRaw || 'acoustique réaliste du lieu, respirations et bruitages naturels synchrones'}.`);
            if (musicTitle) audioParts.push(`Couleur musicale : ${musicTitle}.`);
            if (dlgRaw) audioParts.push(`Dialogues / Voix :\n${dlgRaw}`);
        }
        const audioPrompt = audioParts.join('\n');

        const fullPack = [
            `=== 🎬 SCÈNE : ${cleanSentence(scene.heading || 'Sans titre')} (${V149_ENGINES[engine].label} • ${lang.toUpperCase()}) ===`,
            `\n[🖼️ PROMPT IMAGE]\n${imagePrompt}`,
            `\n[🚫 PROMPT NÉGATIF]\n${negativePrompt}`,
            `\n[🎬 PROMPT VIDÉO]\n${videoPrompt}`,
            `\n[🔊 PROMPT AUDIO & VOIX]\n${audioPrompt}`
        ].join('\n');

        return { imagePrompt, videoPrompt, negativePrompt, audioPrompt, fullPack, precisionScore: score, missingHints, lang, engine };
    }

    window.buildPrecisionPromptsForScene = buildPrecisionPromptsForScene;
    window.buildPrecisionPromptsForCharacter = buildPrecisionPromptsForCharacter;
    window.buildPrecisionPromptsForLocation = buildPrecisionPromptsForLocation;
    window.buildPrecisionPromptsForItem = buildPrecisionPromptsForItem;
    window.buildPrecisionPromptsForFact = buildPrecisionPromptsForFact;

    // Harmonise les générateurs existants (V85 / Nano Banana) sur ce moteur propre
    if (typeof window.buildFullScenePromptData === 'function' && !window.__v149ScenePromptPatched) {
        window.__v149ScenePromptPatched = true;
        window.buildFullScenePromptData = function (scene, stepId, lang) {
            const p = buildPrecisionPromptsForScene(scene, stepId, { lang });
            return { imagePrompt: p.imagePrompt, videoPrompt: p.videoPrompt, negativePrompt: p.negativePrompt };
        };
    }
    if (typeof window.buildFullCharacterPromptData === 'function' && !window.__v150CharPromptPatched) {
        window.__v150CharPromptPatched = true;
        window.buildFullCharacterPromptData = function (char, lang) {
            const p = buildPrecisionPromptsForCharacter(char, { lang });
            return { imagePrompt: p.imagePrompt, videoPrompt: p.videoPrompt, negativePrompt: p.negativePrompt };
        };
    }
    if (typeof window.buildFullLocationPromptData === 'function' && !window.__v150LocPromptPatched) {
        window.__v150LocPromptPatched = true;
        window.buildFullLocationPromptData = function (loc, lang) {
            const p = buildPrecisionPromptsForLocation(loc, { lang });
            return { imagePrompt: p.imagePrompt, videoPrompt: p.videoPrompt, negativePrompt: p.negativePrompt };
        };
    }
    if (typeof window.buildNanoBananaScenePrompt === 'function' && !window.__v149BananaPatched) {
        window.__v149BananaPatched = true;
        window.buildNanoBananaScenePrompt = function (scene) {
            if (!scene) return '';
            if (scene.imagePrompt && scene.imagePrompt.trim()) return scene.imagePrompt.trim();
            return buildPrecisionPromptsForScene(scene, appState.currentStepId || 1, { engine: 'banana' }).imagePrompt;
        };
    }

    // =========================================================================
    // 3. COPIE 1-CLIC UNIFIÉE POUR TOUTES LES ENTITÉS (BIBLE & SCÈNES)
    // =========================================================================
    function findEntityByType(entityType, entityId) {
        if (entityType === 'char') return (appState.characters || []).find(x => String(x.id) === String(entityId));
        if (entityType === 'loc') return (appState.locations || []).find(x => String(x.id) === String(entityId));
        if (entityType === 'item') return (appState.items || []).find(x => String(x.id) === String(entityId));
        if (entityType === 'fact') return (appState.canonFacts || []).find(x => String(x.id) === String(entityId));
        if (entityType === 'scene') {
            const hit = getAllScenesOrdered().find(x => String(x.scene.id) === String(entityId));
            return hit || null;
        }
        return null;
    }

    function buildEntityPromptPack(entityType, entityId, opts = {}) {
        const obj = findEntityByType(entityType, entityId);
        if (!obj) return null;
        if (entityType === 'char') return buildPrecisionPromptsForCharacter(obj, opts);
        if (entityType === 'loc') return buildPrecisionPromptsForLocation(obj, opts);
        if (entityType === 'item') return buildPrecisionPromptsForItem(obj, opts);
        if (entityType === 'fact') return buildPrecisionPromptsForFact(obj, opts);
        if (entityType === 'scene') return buildPrecisionPromptsForScene(obj.scene, obj.step.id, opts);
        return null;
    }

    window.copyEntityPrecisionPrompt = function (entityType, entityId, kind = 'image', btnEl = null) {
        const p = buildEntityPromptPack(entityType, entityId, { engine: activeEngine });
        if (!p) return;
        const labels = {
            image:    { text: p.imagePrompt,    label: 'Prompt Image précis' },
            video:    { text: p.videoPrompt,    label: 'Prompt Vidéo précis' },
            negative: { text: p.negativePrompt, label: 'Prompt Négatif' },
            audio:    { text: p.audioPrompt,    label: entityType === 'char' ? 'Profil Voix ElevenLabs' : 'Prompt Audio / Ambiance' },
            pack:     { text: p.fullPack,       label: 'Pack complet IA' }
        };
        const target = labels[kind] || labels.image;
        if (typeof copyTextToClipboard === 'function') {
            copyTextToClipboard(target.text, target.label, btnEl);
        }
    };

    window.applyEntityPrecisionPrompts = function (entityType, entityId, btnEl = null) {
        const obj = findEntityByType(entityType, entityId);
        const p = buildEntityPromptPack(entityType, entityId, { engine: activeEngine });
        if (!obj || !p) return;
        const target = entityType === 'scene' ? obj.scene : obj;
        target.imagePrompt = p.imagePrompt;
        target.videoPrompt = p.videoPrompt;
        if (typeof saveData === 'function') saveData();
        if (entityType === 'char' && typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (entityType === 'loc' && typeof renderLocationEditor === 'function') renderLocationEditor();
        if (entityType === 'item' && typeof renderItemEditor === 'function') renderItemEditor();
        if (entityType === 'fact' && typeof renderFactEditor === 'function') renderFactEditor();
        if (entityType === 'scene' && typeof renderScenes === 'function') renderScenes();
        if (typeof showToast === 'function') showToast('💾 Prompts Image & Vidéo précis enregistrés sur la fiche !');
        if (btnEl) {
            const o = btnEl.textContent;
            btnEl.textContent = '✓ Sauvé';
            setTimeout(() => { btnEl.textContent = o; }, 1400);
        }
    };

    window.setV150EntityPreviewTab = function (entityType, tab) {
        entityPreviewTabs[entityType] = tab;
        if (entityType === 'char' && typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (entityType === 'loc' && typeof renderLocationEditor === 'function') renderLocationEditor();
        if (entityType === 'item' && typeof renderItemEditor === 'function') renderItemEditor();
        if (entityType === 'fact' && typeof renderFactEditor === 'function') renderFactEditor();
    };

    function refreshAllPromptPanels() {
        if (typeof renderWsInspector === 'function' && document.getElementById('wsInspectorBody')) renderWsInspector();
        const vc = document.getElementById('viewCharacters');
        if (vc && !vc.classList.contains('hidden')) {
            if (typeof renderCharacterEditor === 'function' && !document.getElementById('bibleCharsMainPane')?.classList.contains('hidden')) renderCharacterEditor();
            if (typeof renderLocationEditor === 'function' && !document.getElementById('bibleLocsMainPane')?.classList.contains('hidden')) renderLocationEditor();
            if (typeof renderItemEditor === 'function' && !document.getElementById('bibleItemsMainPane')?.classList.contains('hidden')) renderItemEditor();
            if (typeof renderFactEditor === 'function' && !document.getElementById('bibleFactsMainPane')?.classList.contains('hidden')) renderFactEditor();
        }
        const hub = document.getElementById('endOfChainPromptsModal');
        if (hub && !hub.classList.contains('hidden')) renderEndOfChainPromptsHub();
    }

    window.setV149PromptEngine = function (eng) {
        if (!V149_ENGINES[eng]) return;
        activeEngine = eng;
        try { localStorage.setItem(ENGINE_KEY, eng); } catch (_) {}
        if (V149_ENGINES[eng].kind === 'video' && activePreviewTab === 'image') activePreviewTab = 'video';
        else if (V149_ENGINES[eng].kind === 'image' && activePreviewTab === 'video') activePreviewTab = 'image';
        try { localStorage.setItem(PREVIEW_TAB_KEY, activePreviewTab); } catch (_) {}
        refreshAllPromptPanels();
    };

    window.setV149PreviewTab = function (tab) {
        if (!['image', 'video', 'negative', 'audio'].includes(tab)) return;
        activePreviewTab = tab;
        try { localStorage.setItem(PREVIEW_TAB_KEY, tab); } catch (_) {}
        if (typeof renderWsInspector === 'function') renderWsInspector();
    };

    window.setV149PromptLang = function (lang) {
        if (typeof setGlobalPromptLang === 'function') setGlobalPromptLang(lang);
        refreshAllPromptPanels();
    };

    // =========================================================================
    // 4. INJECTION DIRECTE DANS CHAQUE FICHE DE LA BIBLE (PERSO / LIEU / OBJET / FAIT)
    // =========================================================================
    function buildBiblePromptCardEl(entityType, entityId, titleLabel, tabLabels) {
        const lang = getLang();
        const p = buildEntityPromptPack(entityType, entityId, { lang, engine: activeEngine });
        if (!p) return null;

        const tab = entityPreviewTabs[entityType] || 'image';
        const previewText = tab === 'video' ? p.videoPrompt
            : tab === 'negative' ? p.negativePrompt
            : tab === 'audio' ? p.audioPrompt
            : p.imagePrompt;
        const scoreCls = p.precisionScore >= 75 ? 'is-high' : (p.precisionScore >= 50 ? 'is-mid' : 'is-low');
        const activeCopyLabel = tab === 'video' ? 'Vidéo' : tab === 'negative' ? 'Négatif' : tab === 'audio' ? (entityType === 'char' ? 'Voix' : 'Audio') : tabLabels.imageShort;

        const wrap = document.createElement('div');
        wrap.className = 'card v150-bible-prompt-card';
        wrap.id = `v150BiblePromptCard_${entityType}`;
        wrap.innerHTML = `
            <div class="v150-bp-head">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <strong style="font-size:0.92rem; color:var(--accent);">✨ Prompts IA Précis — ${esc(titleLabel)}</strong>
                    <span class="ws-qual-pill ${scoreCls}">Précision ${p.precisionScore}%</span>
                </div>
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <select onchange="setV149PromptEngine(this.value)" style="width:auto; font-size:0.76rem; padding:4px 8px;" title="Moteur IA cible">
                        ${Object.values(V149_ENGINES).map(e => `<option value="${e.id}" ${e.id === activeEngine ? 'selected' : ''}>${e.label}</option>`).join('')}
                    </select>
                    <div class="v149-lang-pill" role="group" aria-label="Langue des prompts">
                        <button type="button" class="${lang === 'fr' ? 'active' : ''}" onclick="setV149PromptLang('fr')">FR</button>
                        <button type="button" class="${lang === 'en' ? 'active' : ''}" onclick="setV149PromptLang('en')">EN</button>
                    </div>
                    <button type="button" class="btn-mini" onclick="openEndOfChainPromptsHub('${entityType === 'char' ? 'characters' : entityType === 'loc' ? 'locations' : entityType === 'item' ? 'items' : 'facts'}')" title="Ouvrir le Hub Fin de Chaîne pour exporter tout le projet">🚀 Tout le projet</button>
                </div>
            </div>
            <div class="v150-bp-tabs" role="tablist">
                <button type="button" class="${tab === 'image' ? 'active' : ''}" onclick="setV150EntityPreviewTab('${entityType}', 'image')">${tabLabels.image}</button>
                <button type="button" class="${tab === 'video' ? 'active' : ''}" onclick="setV150EntityPreviewTab('${entityType}', 'video')">🎬 Vidéo</button>
                <button type="button" class="${tab === 'negative' ? 'active' : ''}" onclick="setV150EntityPreviewTab('${entityType}', 'negative')">🚫 Négatif</button>
                ${tabLabels.audio ? `<button type="button" class="${tab === 'audio' ? 'active' : ''}" onclick="setV150EntityPreviewTab('${entityType}', 'audio')">${tabLabels.audio}</button>` : ''}
            </div>
            <div class="v149-prompt-box v150-bp-box" onclick="copyEntityPrecisionPrompt('${entityType}', ${entityId}, '${tab}', this)" title="Cliquer directement sur le prompt pour le copier">${esc(previewText)}</div>
            <div class="v150-bp-actions">
                <button type="button" class="v149-copy-btn is-primary" onclick="copyEntityPrecisionPrompt('${entityType}', ${entityId}, '${tab}', this)">📋 Copier ${activeCopyLabel}</button>
                <button type="button" class="v149-copy-btn" onclick="copyEntityPrecisionPrompt('${entityType}', ${entityId}, 'pack', this)">📦 Pack complet</button>
                <button type="button" class="btn-mini" onclick="applyEntityPrecisionPrompts('${entityType}', ${entityId}, this)">💾 Enregistrer sur la fiche</button>
            </div>
            ${p.missingHints.length > 0 ? `<div class="v149-hint" style="margin-top:6px;">💡 ${esc(p.missingHints[0])}</div>` : `<div class="v149-hint is-ok" style="margin-top:6px;">✅ Fiche visuelle complète — prête pour génération IA cohérente.</div>`}
        `;
        return wrap;
    }

    function injectBibleCharacterCard() {
        const area = document.getElementById('characterEditorArea');
        if (!area || !appState || !appState.selectedCharId) return;
        const old = document.getElementById('v150BiblePromptCard_char');
        if (old) old.remove();
        const card = buildBiblePromptCardEl('char', appState.selectedCharId, 'Personnage', {
            image: '🖼️ Portrait / Cohérence',
            imageShort: 'Portrait',
            audio: '🎙️ Voix ElevenLabs'
        });
        if (card) area.appendChild(card);
    }

    function injectBibleLocationCard() {
        const area = document.getElementById('locationEditorArea');
        if (!area || !appState || !appState.selectedLocId) return;
        const old = document.getElementById('v150BiblePromptCard_loc');
        if (old) old.remove();
        const card = buildBiblePromptCardEl('loc', appState.selectedLocId, 'Lieu / Décor', {
            image: '🖼️ Décor 16:9',
            imageShort: 'Décor',
            audio: '🔊 Ambiance Sonore'
        });
        if (card) area.appendChild(card);
    }

    function injectBibleItemCard() {
        const area = document.getElementById('itemEditorArea');
        if (!area || !appState || !appState.selectedItemId) return;
        const old = document.getElementById('v150BiblePromptCard_item');
        if (old) old.remove();
        const card = buildBiblePromptCardEl('item', appState.selectedItemId, 'Objet / Artefact', {
            image: '🖼️ Macro Objet',
            imageShort: 'Objet',
            audio: ''
        });
        if (card) area.appendChild(card);
    }

    function injectBibleFactCard() {
        const area = document.getElementById('factEditorArea');
        if (!area || !appState || !appState.selectedFactId) return;
        const old = document.getElementById('v150BiblePromptCard_fact');
        if (old) old.remove();
        const card = buildBiblePromptCardEl('fact', appState.selectedFactId, 'Fait / Lore', {
            image: '🖼️ Concept Art',
            imageShort: 'Concept Art',
            audio: ''
        });
        if (card) area.appendChild(card);
    }

    // Injecte une barre Copie 1-Clic sur chaque carte de scène dans le Séquencier (viewStructure)
    function injectSequencierSceneCopyBars() {
        const container = document.getElementById('scenesContainer');
        if (!container || !appState) return;
        const stepScenes = (appState.scenes && appState.scenes[appState.currentStepId]) || [];
        stepScenes.forEach((sc, idx) => {
            const card = document.getElementById(`sceneCard_${idx}`);
            if (!card) return;
            const old = card.querySelector('.v150-scene-copy-strip');
            if (old) old.remove();
            const strip = document.createElement('div');
            strip.className = 'v150-scene-copy-strip';
            strip.innerHTML = `
                <span class="v150-scs-label">✨ Prompts IA précis :</span>
                <button type="button" class="btn-mini" onclick="copyEntityPrecisionPrompt('scene', ${sc.id}, 'image', this)">📋 Image</button>
                <button type="button" class="btn-mini" onclick="copyEntityPrecisionPrompt('scene', ${sc.id}, 'video', this)">🎬 Vidéo</button>
                <button type="button" class="btn-mini" onclick="copyEntityPrecisionPrompt('scene', ${sc.id}, 'negative', this)">🚫 Nég.</button>
                <button type="button" class="btn-mini" onclick="copyEntityPrecisionPrompt('scene', ${sc.id}, 'audio', this)">🔊 Audio</button>
                <button type="button" class="btn-mini" onclick="copyEntityPrecisionPrompt('scene', ${sc.id}, 'pack', this)">📦 Pack</button>
                <button type="button" class="btn-mini" style="margin-left:auto;" onclick="openEndOfChainPromptsHub('scenes')">🚀 Hub IA</button>
            `;
            card.appendChild(strip);
        });
    }

    // =========================================================================
    // 5. HUB « 🚀 PROMPTS IA FIN DE CHAÎNE » (TOUTE LA BIBLE + TOUTES LES SCÈNES)
    // =========================================================================
    function collectHubItems(tab) {
        const lang = getLang();
        const opts = { lang, engine: activeEngine };
        if (tab === 'characters') {
            return (appState.characters || []).map(c => ({
                entityType: 'char', id: c.id, title: c.name || 'Personnage',
                sub: c.archetype || 'Personnage', thumb: c.image || '',
                pack: buildPrecisionPromptsForCharacter(c, opts)
            }));
        }
        if (tab === 'locations') {
            return (appState.locations || []).map(l => ({
                entityType: 'loc', id: l.id, title: `${l.prefix || 'INT.'} ${l.name || 'Lieu'}`,
                sub: l.atmosphere || 'Lieu / Décor', thumb: l.image || '',
                pack: buildPrecisionPromptsForLocation(l, opts)
            }));
        }
        if (tab === 'items') {
            return (appState.items || []).map(it => ({
                entityType: 'item', id: it.id, title: it.name || 'Objet',
                sub: `${it.category || 'Objet'}${it.status ? ' • ' + it.status : ''}`, thumb: it.image || '',
                pack: buildPrecisionPromptsForItem(it, opts)
            }));
        }
        if (tab === 'facts') {
            return (appState.canonFacts || []).map(f => ({
                entityType: 'fact', id: f.id, title: f.title || 'Fait canonique',
                sub: f.category || 'Lore / Univers', thumb: f.image || '',
                pack: buildPrecisionPromptsForFact(f, opts)
            }));
        }
        return getAllScenesOrdered().map(({ step, scene }, idx) => ({
            entityType: 'scene', id: scene.id,
            title: `Scène ${idx + 1} — ${scene.heading || 'Sans titre'}`,
            sub: step.title || `Étape ${step.id}`, thumb: scene.image || '',
            pack: buildPrecisionPromptsForScene(scene, step.id, opts)
        }));
    }

    function getPromptTextByKind(pack, kind) {
        if (!pack) return '';
        if (kind === 'video') return pack.videoPrompt;
        if (kind === 'negative') return pack.negativePrompt;
        if (kind === 'audio') return pack.audioPrompt;
        if (kind === 'pack') return pack.fullPack;
        return pack.imagePrompt;
    }

    function buildFullChainMarkdownExport() {
        const lang = getLang();
        const title = (appState && appState.title) || 'SCÉNARIO';
        const lines = [
            `# 🚀 BIBLE DES PROMPTS IA FIN DE CHAÎNE — ${title}`,
            `Moteur : ${V149_ENGINES[activeEngine].label} • Langue : ${lang.toUpperCase()}`,
            ''
        ];
        const sections = [
            { tab: 'characters', header: '## 🎭 1. PERSONNAGES (Cohérence visuelle & Voix)' },
            { tab: 'locations',  header: '## 📍 2. LIEUX & DÉCORS (Establishing Shots)' },
            { tab: 'items',      header: '## 🎒 3. OBJETS & ARTEFACTS (Hero Props)' },
            { tab: 'facts',      header: '## 📜 4. FAITS CANONIQUES & LORE (Concept Art)' },
            { tab: 'scenes',     header: '## 🎬 5. SCÈNES DU FILM (Plans Image, Vidéo & Audio)' }
        ];
        sections.forEach(sec => {
            const items = collectHubItems(sec.tab);
            if (!items.length) return;
            lines.push(sec.header, '');
            items.forEach(it => {
                lines.push(`### ${it.title} *(Précision ${it.pack.precisionScore}%)*`);
                lines.push(getPromptTextByKind(it.pack, hubState.kind), '');
            });
        });
        return lines.join('\n');
    }

    function renderEndOfChainPromptsHub() {
        const body = document.getElementById('eocHubBody');
        const tabsBar = document.getElementById('eocHubTabs');
        const ctrlBar = document.getElementById('eocHubControls');
        if (!body || !tabsBar || !ctrlBar) return;

        const lang = getLang();
        const counts = {
            characters: (appState.characters || []).length,
            locations:  (appState.locations || []).length,
            items:      (appState.items || []).length,
            facts:      (appState.canonFacts || []).length,
            scenes:     getAllScenesOrdered().length
        };

        const tabDefs = [
            { id: 'characters', label: `🎭 Persos (${counts.characters})` },
            { id: 'locations',  label: `📍 Lieux (${counts.locations})` },
            { id: 'items',      label: `🎒 Objets (${counts.items})` },
            { id: 'facts',      label: `📜 Faits (${counts.facts})` },
            { id: 'scenes',     label: `🎬 Scènes (${counts.scenes})` }
        ];
        tabsBar.innerHTML = tabDefs.map(t => `
            <button type="button" class="theme-tab-btn ${hubState.tab === t.id ? 'active' : ''}" onclick="setEndOfChainTab('${t.id}')">${t.label}</button>
        `).join('');

        ctrlBar.innerHTML = `
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <select onchange="setV149PromptEngine(this.value)" style="width:auto; padding:5px 9px; font-size:0.78rem;">
                    ${Object.values(V149_ENGINES).map(e => `<option value="${e.id}" ${e.id === activeEngine ? 'selected' : ''}>${e.label}</option>`).join('')}
                </select>
                <div class="v149-lang-pill">
                    <button type="button" class="${lang === 'fr' ? 'active' : ''}" onclick="setV149PromptLang('fr')">🇫🇷 FR</button>
                    <button type="button" class="${lang === 'en' ? 'active' : ''}" onclick="setV149PromptLang('en')">🇬🇧 EN</button>
                </div>
            </div>
            <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                ${[
                    ['image', '🖼️ Image'],
                    ['video', '🎬 Vidéo'],
                    ['negative', '🚫 Négatif'],
                    ['audio', '🔊 Audio/Voix'],
                    ['pack', '📦 Complet']
                ].map(([k, lbl]) => `<button type="button" class="ws-read-pill ${hubState.kind === k ? 'active' : ''}" onclick="setEndOfChainKind('${k}')">${lbl}</button>`).join('')}
            </div>
        `;

        const items = collectHubItems(hubState.tab);
        if (items.length === 0) {
            body.innerHTML = `<div style="text-align:center; padding:44px 16px; color:var(--text-muted);">
                Aucun élément créé dans cette catégorie pour le moment.
            </div>`;
            return;
        }

        body.innerHTML = items.map(it => {
            const txt = getPromptTextByKind(it.pack, hubState.kind);
            const sCls = it.pack.precisionScore >= 75 ? 'is-high' : (it.pack.precisionScore >= 50 ? 'is-mid' : 'is-low');
            const thumbHtml = (typeof safeImageSrc === 'function' && safeImageSrc(it.thumb))
                ? `<img src="${safeImageAttr(it.thumb)}" class="v150-hub-thumb" alt="">`
                : `<div class="v150-hub-thumb-empty">${hubState.tab === 'characters' ? '🎭' : hubState.tab === 'locations' ? '📍' : hubState.tab === 'items' ? '🎒' : hubState.tab === 'facts' ? '📜' : '🎬'}</div>`;
            return `
            <div class="v150-hub-item">
                <div class="v150-hub-item-head">
                    <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                        ${thumbHtml}
                        <div style="min-width:0;">
                            <strong style="display:block; font-size:0.86rem; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(it.title)}</strong>
                            <span style="font-size:0.73rem; color:var(--text-muted);">${esc(it.sub)}</span>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                        <span class="ws-qual-pill ${sCls}">${it.pack.precisionScore}%</span>
                        <button type="button" class="v149-copy-btn is-primary" style="padding:5px 10px;" onclick="copyEntityPrecisionPrompt('${it.entityType}', ${it.id}, '${hubState.kind}', this)">📋 Copier</button>
                    </div>
                </div>
                <div class="v149-prompt-box" style="margin-bottom:0; max-height:110px;" onclick="copyEntityPrecisionPrompt('${it.entityType}', ${it.id}, '${hubState.kind}', this)" title="Cliquer pour copier en 1 clic">${esc(txt)}</div>
            </div>`;
        }).join('');
    }

    window.openEndOfChainPromptsHub = function (initialTab = null) {
        if (initialTab) hubState.tab = initialTab;
        const modal = document.getElementById('endOfChainPromptsModal');
        if (!modal) return;
        modal.classList.remove('hidden');
        renderEndOfChainPromptsHub();
    };

    window.closeEndOfChainPromptsHub = function () {
        const modal = document.getElementById('endOfChainPromptsModal');
        if (modal) modal.classList.add('hidden');
    };

    window.setEndOfChainTab = function (tab) {
        hubState.tab = tab;
        renderEndOfChainPromptsHub();
    };

    window.setEndOfChainKind = function (kind) {
        hubState.kind = kind;
        renderEndOfChainPromptsHub();
    };

    window.copyEndOfChainActiveTab = function (btnEl = null) {
        const items = collectHubItems(hubState.tab);
        if (!items.length) { if (typeof showToast === 'function') showToast('Aucun élément à copier dans cet onglet.'); return; }
        const text = items.map(it => `### ${it.title}\n${getPromptTextByKind(it.pack, hubState.kind)}`).join('\n\n');
        if (typeof copyTextToClipboard === 'function') copyTextToClipboard(text, `Prompts (${items.length} éléments)`, btnEl);
    };

    window.copyEndOfChainFullProject = function (btnEl = null) {
        const text = buildFullChainMarkdownExport();
        if (typeof copyTextToClipboard === 'function') copyTextToClipboard(text, 'Toute la chaîne de prompts IA', btnEl);
    };

    window.exportEndOfChainPromptsMarkdown = function () {
        const md = buildFullChainMarkdownExport();
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const slug = ((appState && appState.title) || 'scenario').toLowerCase().replace(/[^a-z0-9]+/g, '_');
        a.download = `${slug}_prompts_ia_fin_de_chaine.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        if (typeof showToast === 'function') showToast('⬇️ Bible complète des prompts IA téléchargée (.md) !');
    };

    window.syncAllProjectPrecisionPrompts = function () {
        const lang = getLang();
        const opts = { lang, engine: activeEngine };
        let count = 0;
        (appState.characters || []).forEach(c => {
            const p = buildPrecisionPromptsForCharacter(c, opts);
            c.imagePrompt = p.imagePrompt; c.videoPrompt = p.videoPrompt; count++;
        });
        (appState.locations || []).forEach(l => {
            const p = buildPrecisionPromptsForLocation(l, opts);
            l.imagePrompt = p.imagePrompt; l.videoPrompt = p.videoPrompt; count++;
        });
        (appState.items || []).forEach(it => {
            const p = buildPrecisionPromptsForItem(it, opts);
            it.imagePrompt = p.imagePrompt; it.videoPrompt = p.videoPrompt; count++;
        });
        (appState.canonFacts || []).forEach(f => {
            const p = buildPrecisionPromptsForFact(f, opts);
            f.imagePrompt = p.imagePrompt; f.videoPrompt = p.videoPrompt; count++;
        });
        getAllScenesOrdered().forEach(({ step, scene }) => {
            const p = buildPrecisionPromptsForScene(scene, step.id, opts);
            scene.imagePrompt = p.imagePrompt; scene.videoPrompt = p.videoPrompt; count++;
        });
        if (typeof saveData === 'function') saveData();
        refreshAllPromptPanels();
        if (typeof showToast === 'function') showToast(`🔄 ${count} fiches (Persos, Lieux, Objets, Faits & Scènes) synchronisées avec des prompts précis !`);
    };

    // =========================================================================
    // 6. INSPECTEUR ÉCRITURE + FIL D'ARIANE (V149) + HOOKS BIBLE & SÉQUENCIER (V150)
    // =========================================================================
    function getActiveSceneContext() {
        const sid = (typeof wsActiveStepId !== 'undefined') ? wsActiveStepId : (appState.currentStepId || 1);
        const scId = (typeof wsActiveSceneId !== 'undefined') ? wsActiveSceneId : null;
        if (scId && typeof wsFindScene === 'function') {
            const sc = wsFindScene(sid, scId);
            if (sc) return { stepId: sid, scene: sc };
        }
        const list = (appState && appState.scenes && appState.scenes[sid]) || [];
        if (list[0]) return { stepId: sid, scene: list[0] };
        return null;
    }

    window.copyActiveScenePrecisionPrompt = function (kind = 'image', btnEl = null) {
        const ctx = getActiveSceneContext();
        if (!ctx) {
            if (typeof showToast === 'function') showToast('Créez ou sélectionnez une scène pour copier son prompt.');
            return;
        }
        window.copyEntityPrecisionPrompt('scene', ctx.scene.id, kind, btnEl);
    };

    window.saveActiveScenePrecisionPrompts = function (btnEl = null) {
        const ctx = getActiveSceneContext();
        if (!ctx) return;
        window.applyEntityPrecisionPrompts('scene', ctx.scene.id, btnEl);
    };

    function injectInspectorPrecisionPromptsCard() {
        const body = document.getElementById('wsInspectorBody');
        if (!body) return;
        const ctx = getActiveSceneContext();
        if (!ctx) return;

        const existing = document.getElementById('v149PrecisionPromptsCard');
        if (existing) existing.remove();

        const lang = getLang();
        const p = buildPrecisionPromptsForScene(ctx.scene, ctx.stepId, { lang, engine: activeEngine });
        const previewText = getPromptTextByKind(p, activePreviewTab);
        const scoreCls = p.precisionScore >= 75 ? 'is-high' : (p.precisionScore >= 50 ? 'is-mid' : 'is-low');

        const card = document.createElement('div');
        card.id = 'v149PrecisionPromptsCard';
        card.className = 'ws-insp-card v149-prompt-card';
        card.dataset.v147Bucket = 'tech';
        card.innerHTML = `
            <div class="ws-insp-title" style="flex-wrap:wrap; gap:6px;">
                <span>✨ Prompts IA Précis</span>
                <span class="ws-qual-pill ${scoreCls}" title="Complétude visuelle (Lieu + Persos + Action + Caméra)">Précision ${p.precisionScore}%</span>
            </div>
            <div class="v149-controls-row">
                <select onchange="setV149PromptEngine(this.value)" title="Calibrer le format selon le moteur IA">
                    ${Object.values(V149_ENGINES).map(e => `<option value="${e.id}" ${e.id === activeEngine ? 'selected' : ''}>${e.label}</option>`).join('')}
                </select>
                <div class="v149-lang-pill" role="group" aria-label="Langue du prompt">
                    <button type="button" class="${lang === 'fr' ? 'active' : ''}" onclick="setV149PromptLang('fr')">FR</button>
                    <button type="button" class="${lang === 'en' ? 'active' : ''}" onclick="setV149PromptLang('en')">EN</button>
                </div>
            </div>
            <div class="v149-preview-tabs" role="tablist">
                <button type="button" class="${activePreviewTab === 'image' ? 'active' : ''}" onclick="setV149PreviewTab('image')">🖼️ Image</button>
                <button type="button" class="${activePreviewTab === 'video' ? 'active' : ''}" onclick="setV149PreviewTab('video')">🎬 Vidéo</button>
                <button type="button" class="${activePreviewTab === 'negative' ? 'active' : ''}" onclick="setV149PreviewTab('negative')">🚫 Nég.</button>
                <button type="button" class="${activePreviewTab === 'audio' ? 'active' : ''}" onclick="setV149PreviewTab('audio')">🔊 Audio</button>
            </div>
            <div class="v149-prompt-box" onclick="copyActiveScenePrecisionPrompt('${activePreviewTab}', this)" title="Cliquer directement sur le texte pour le copier en 1 clic">${esc(previewText)}</div>
            <div class="v149-copy-grid">
                <button type="button" class="v149-copy-btn is-primary" onclick="copyActiveScenePrecisionPrompt('${activePreviewTab}', this)">📋 Copier ${activePreviewTab === 'image' ? 'Image' : activePreviewTab === 'video' ? 'Vidéo' : activePreviewTab === 'negative' ? 'Négatif' : 'Audio'}</button>
                <button type="button" class="v149-copy-btn" onclick="copyActiveScenePrecisionPrompt('pack', this)" title="Copier les 4 prompts (Image + Négatif + Vidéo + Audio)">📦 Pack (4)</button>
            </div>
            <div class="v149-foot-row">
                <button type="button" class="btn-mini" style="flex:1;" onclick="saveActiveScenePrecisionPrompts(this)" title="Enregistrer ces prompts précis dans la scène">💾 Appliquer</button>
                <button type="button" class="btn-mini" onclick="openEndOfChainPromptsHub('scenes')" title="Ouvrir le Hub Fin de Chaîne (Bible + Scènes)">🚀 Hub IA</button>
            </div>
            ${p.missingHints.length > 0 ? `<div class="v149-hint">💡 ${esc(p.missingHints[0])}</div>` : `<div class="v149-hint is-ok">✅ Prompt complet (Lieu, Persos, Action &amp; Caméra verrouillés).</div>`}
        `;

        const activeStoryBtn = body.querySelector('.ws-insp-tab-btn.active');
        const isStoryTabActive = activeStoryBtn && activeStoryBtn.textContent.includes('Histoire');
        if (isStoryTabActive) card.classList.add('v147-insp-hidden');

        const tabBar = body.querySelector('.ws-insp-tabs');
        if (tabBar && tabBar.nextSibling) body.insertBefore(card, tabBar.nextSibling);
        else body.insertBefore(card, body.firstChild);

        const techTabBtn = Array.from(body.querySelectorAll('.ws-insp-tab-btn')).find(b => b.textContent.includes('Tech'));
        if (techTabBtn) {
            const techCards = Array.from(body.children).filter(el => el.dataset && el.dataset.v147Bucket === 'tech').length;
            const badge = techTabBtn.querySelector('.ws-insp-tab-badge');
            if (badge) badge.textContent = `(${techCards})`;
        }
    }

    function injectBreadcrumbCopyPromptButton() {
        const actions = document.querySelector('#wsScriptBreadcrumb .ws-bc-actions');
        if (!actions || document.getElementById('wsBcQuickCopyPromptBtn')) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'wsBcQuickCopyPromptBtn';
        btn.className = 'ws-bc-nav-btn author-hide-pro';
        btn.title = 'Copier en 1 clic le prompt Image précis de cette scène (Alt+Shift+C)';
        btn.textContent = '📋 Prompt';
        btn.onclick = () => window.copyActiveScenePrecisionPrompt('image', btn);
        actions.insertBefore(btn, actions.firstChild);
    }

    // Hook all renderers cleanly
    if (typeof window.renderWsInspector === 'function' && !window.__v149InspPatched) {
        window.__v149InspPatched = true;
        const _orig = window.renderWsInspector;
        window.renderWsInspector = function () { const r = _orig.apply(this, arguments); injectInspectorPrecisionPromptsCard(); return r; };
    }
    if (typeof window.renderWsScriptSheet === 'function' && !window.__v149SheetPatched) {
        window.__v149SheetPatched = true;
        const _orig = window.renderWsScriptSheet;
        window.renderWsScriptSheet = function () { const r = _orig.apply(this, arguments); injectBreadcrumbCopyPromptButton(); return r; };
    }
    if (typeof window.renderCharacterEditor === 'function' && !window.__v150CharEdPatched) {
        window.__v150CharEdPatched = true;
        const _orig = window.renderCharacterEditor;
        window.renderCharacterEditor = function () { const r = _orig.apply(this, arguments); injectBibleCharacterCard(); return r; };
    }
    if (typeof window.renderLocationEditor === 'function' && !window.__v150LocEdPatched) {
        window.__v150LocEdPatched = true;
        const _orig = window.renderLocationEditor;
        window.renderLocationEditor = function () { const r = _orig.apply(this, arguments); injectBibleLocationCard(); return r; };
    }
    if (typeof window.renderItemEditor === 'function' && !window.__v150ItemEdPatched) {
        window.__v150ItemEdPatched = true;
        const _orig = window.renderItemEditor;
        window.renderItemEditor = function () { const r = _orig.apply(this, arguments); injectBibleItemCard(); return r; };
    }
    if (typeof window.renderFactEditor === 'function' && !window.__v150FactEdPatched) {
        window.__v150FactEdPatched = true;
        const _orig = window.renderFactEditor;
        window.renderFactEditor = function () { const r = _orig.apply(this, arguments); injectBibleFactCard(); return r; };
    }
    if (typeof window.renderScenes === 'function' && !window.__v150ScenesPatched) {
        window.__v150ScenesPatched = true;
        const _orig = window.renderScenes;
        window.renderScenes = function () { const r = _orig.apply(this, arguments); injectSequencierSceneCopyBars(); return r; };
    }

    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'c') {
            e.preventDefault();
            window.copyActiveScenePrecisionPrompt('image', document.getElementById('wsBcQuickCopyPromptBtn'));
        } else if (e.key === 'Escape') {
            const hub = document.getElementById('endOfChainPromptsModal');
            if (hub && !hub.classList.contains('hidden')) window.closeEndOfChainPromptsHub();
        }
    });

    if (typeof window.buildCommandPaletteCatalog === 'function' && !window.__v149CmdPatched) {
        window.__v149CmdPatched = true;
        const _origCmd = window.buildCommandPaletteCatalog;
        window.buildCommandPaletteCatalog = function () {
            const list = _origCmd.apply(this, arguments) || [];
            list.push(
                { group: '🚀 Prompts IA Fin de Chaîne', icon: '🚀', title: 'Ouvrir le Hub Prompts IA (Bible + Scènes)', sub: 'Exploiter Persos, Lieux, Objets, Faits & Scènes', run: () => window.openEndOfChainPromptsHub('characters') },
                { group: '🚀 Prompts IA Fin de Chaîne', icon: '🔄', title: 'Synchroniser les prompts précis sur toutes les fiches', sub: 'Met à jour toute la Bible et toutes les scènes', run: () => window.syncAllProjectPrecisionPrompts() },
                { group: '🚀 Prompts IA Fin de Chaîne', icon: '📋', title: 'Copier le Prompt Image précis (Alt+Shift+C)', sub: 'Scène active — calibré sans bruit narratif', run: () => window.copyActiveScenePrecisionPrompt('image') },
                { group: '🚀 Prompts IA Fin de Chaîne', icon: '📦', title: 'Copier TOUTE la chaîne de prompts IA', sub: 'Bible complète + toutes les scènes', run: () => window.copyEndOfChainFullProject() }
            );
            return list;
        };
    }

    setTimeout(() => {
        injectBreadcrumbCopyPromptButton();
        injectInspectorPrecisionPromptsCard();
    }, 450);
})();
