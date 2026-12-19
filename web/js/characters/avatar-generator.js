// HappyScenar — characters/avatar-generator.js : studio personnage enrichi & générateur d'avatar, bibliothèques (ex-04 §2)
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


