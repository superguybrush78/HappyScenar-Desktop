// HappyScenar — dialogues/voice-casting.js : lecture de table audio, casting vocal distinct & score qualité naturelle V143 (ex-05 §4b)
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

