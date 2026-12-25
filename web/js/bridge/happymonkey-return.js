// HappyScenar — bridge/happymonkey-return.js : pont retour HappyMonkey → HappyScenar
// Détecte et importe un projet/payload exporté depuis HappyMonkey (Studio Point & Click),
// en le convertissant en format HappyScenar puis en fusionnant de façon NON destructive
// (les 12 étapes, arcs profonds des personnages, images et prompts existants sont préservés).
// Source : version v149 (dossier Drive HappyScenar-Desktop), portée à l'identique.

    function isHappyMonkeyReturnPayload(obj) {
        if (!obj || typeof obj !== 'object') return false;
        if (obj._exportedFrom === 'HappyMonkey') return true;
        return Boolean(obj.meta && Array.isArray(obj.scenes) && (obj.hero || Array.isArray(obj.dialogues)));
    }

    function normalizeNativeHappyMonkeyToHs(raw) {
        if (!raw || typeof raw !== 'object') return raw;
        if (raw._exportedFrom === 'HappyMonkey' || (Array.isArray(raw.characters) && raw.scenes && !Array.isArray(raw.scenes))) {
            return raw;
        }
        // Convertit un projet HappyMonkey natif (.happymonkey.json / .happy) en format HappyScenar
        const src = raw.happySource || {};
        const heroId = raw.hero?.happyCharId || 201;
        const characters = [{
            id: heroId,
            name: raw.hero?.name || 'Héros',
            archetype: 'Héros',
            avatarSource: 'custom_sp',
            appearance: '',
            want: raw.meta?.introLine || '',
            image: raw.hero?.portraitUrl || '',
            imagePrompt: raw.hero?.imagePrompt || '',
            videoPrompt: raw.hero?.videoPrompt || '',
            videoUrl: raw.hero?.videoUrl || '',
            voiceSample: raw.hero?.voiceSample || '',
            voiceSampleName: raw.hero?.voiceSampleName || '',
            voiceEngine: raw.hero?.voiceEngine || '',
            ttsVoice: raw.hero?.ttsVoice || undefined,
            elevenVoiceId: raw.hero?.elevenVoiceId || '',
            styleLock: raw.hero?.styleLock || ''
        }];
        const npcIdsByName = new Map();
        const usedCids = new Set([heroId]);
        let nextCid = 202;
        const allocCid = (pref) => {
            if (pref != null && pref !== heroId && !usedCids.has(pref)) { usedCids.add(pref); return pref; }
            while (usedCids.has(nextCid)) nextCid++;
            usedCids.add(nextCid);
            return nextCid++;
        };
        const coveredDlgs = new Set();
        (raw.scenes || []).forEach(sc => {
            (sc.hotspots || []).filter(h => h.type === 'npc').forEach(npc => {
                const dlg = (raw.dialogues || []).find(d => d.id === npc.dialogueId);
                if (dlg) coveredDlgs.add(dlg.id);
                if (!npcIdsByName.has(npc.name)) {
                    const cid = allocCid(npc.happyCharId);
                    npcIdsByName.set(npc.name, cid);
                    characters.push({
                        id: cid,
                        name: npc.name,
                        archetype: npc.happyArchetype || 'Allié',
                        avatarSource: 'custom_sp',
                        want: npc.happyGoal || dlg?.nodes?.[0]?.npcText || '',
                        image: dlg?.portraitUrl || npc.happyPortraitUrl || npc.spriteDataUrl || '',
                        imagePrompt: npc.imagePrompt || dlg?.imagePrompt || '',
                        videoPrompt: npc.videoPrompt || dlg?.videoPrompt || '',
                        videoUrl: dlg?.videoUrl || npc.videoUrl || '',
                        voiceSample: npc.voiceSample || dlg?.voiceSample || '',
                        voiceSampleName: npc.voiceSampleName || dlg?.voiceSampleName || '',
                        voiceEngine: npc.voiceEngine || dlg?.voiceEngine || '',
                        ttsVoice: npc.ttsVoice || dlg?.ttsVoice || undefined,
                        elevenVoiceId: npc.elevenVoiceId || dlg?.elevenVoiceId || '',
                        styleLock: npc.styleLock || dlg?.styleLock || ''
                    });
                }
            });
        });
        (raw.dialogues || []).forEach(dlg => {
            if (coveredDlgs.has(dlg.id)) return;
            const dName = dlg.speakerName || dlg.name;
            if (!dName || npcIdsByName.has(dName)) return;
            const cid = allocCid(null);
            npcIdsByName.set(dName, cid);
            characters.push({
                id: cid,
                name: dName,
                archetype: 'Allié',
                image: dlg.portraitUrl || '',
                imagePrompt: dlg.imagePrompt || '',
                videoPrompt: dlg.videoPrompt || '',
                videoUrl: dlg.videoUrl || '',
                voiceSample: dlg.voiceSample || '',
                voiceSampleName: dlg.voiceSampleName || '',
                voiceEngine: dlg.voiceEngine || '',
                ttsVoice: dlg.ttsVoice || undefined,
                elevenVoiceId: dlg.elevenVoiceId || '',
                styleLock: dlg.styleLock || ''
            });
        });

        const locations = [];
        const hsScenes = {};
        for (let st = 0; st <= 12; st++) hsScenes[String(st)] = [];
        const usedLids = new Set();
        let nextLid = 301;
        const allocLid = (pref) => {
            if (pref != null && !usedLids.has(pref)) { usedLids.add(pref); return pref; }
            while (usedLids.has(nextLid)) nextLid++;
            usedLids.add(nextLid);
            return nextLid++;
        };
        const heroUpper = (raw.hero?.name || 'HÉROS').toUpperCase();
        (raw.scenes || []).forEach((sc, idx) => {
            const lid = allocLid(sc.happyLocId);
            const effVid = sc.introCutsceneUrl || sc.videoUrl || '';
            locations.push({
                id: lid,
                name: sc.name || `Lieu ${idx + 1}`,
                prefix: sc.bgPreset === 'tavern' ? 'INT.' : 'EXT.',
                description: sc.happyDescription || '',
                props: (sc.hotspots || []).filter(h => h.type === 'object').map(h => h.name).join(', '),
                image: sc.bgDataUrl || '',
                imagePrompt: sc.imagePrompt || '',
                videoPrompt: sc.videoPrompt || '',
                videoUrl: effVid,
                cutsceneUrl: effVid,
                styleLock: sc.styleLock || ''
            });
            const dlgBlocks = [];
            const charIds = [heroId];
            (sc.hotspots || []).forEach(h => {
                if (h.type === 'npc') {
                    const cid = npcIdsByName.get(h.name);
                    if (cid && !charIds.includes(cid)) charIds.push(cid);
                    const dlg = (raw.dialogues || []).find(d => d.id === h.dialogueId);
                    if (dlg && Array.isArray(dlg.nodes)) {
                        const spk = (dlg.speakerName || h.name).toUpperCase();
                        dlg.nodes.forEach(n => {
                            if (n.npcText) dlgBlocks.push(`${spk}\n${n.npcText}`);
                            (n.choices || []).forEach(ch => {
                                if (ch.text) dlgBlocks.push(`${heroUpper}\n${ch.text}`);
                                if (ch.npcReply) dlgBlocks.push(`${spk}\n${ch.npcReply}`);
                            });
                        });
                    }
                }
                (h.interactions || []).forEach(r => {
                    (r.actions || []).forEach(a => {
                        if (a.type === 'say_hero' && a.text) dlgBlocks.push(`${heroUpper}\n${a.text}`);
                        else if (a.type === 'say_npc' && a.text) dlgBlocks.push(`${h.name.toUpperCase()}\n${a.text}`);
                    });
                });
            });
            const stepNum = (sc.happyStep >= 1 && sc.happyStep <= 12)
                ? sc.happyStep
                : Math.min(12, Math.max(1, Math.round(((idx + 1) / Math.max(1, (raw.scenes || []).length)) * 12)));
            hsScenes[String(stepNum)].push({
                id: sc.happySceneId || (601 + idx),
                heading: `${sc.bgPreset === 'tavern' ? 'INT.' : 'EXT.'} ${(sc.name || 'SCÈNE').toUpperCase()} - NUIT`,
                synopsis: sc.happyDescription || '',
                dialogue: dlgBlocks.join('\n\n'),
                locationId: lid,
                characterIds: charIds,
                image: sc.bgDataUrl || '',
                imagePrompt: sc.sceneImagePrompt || sc.imagePrompt || '',
                videoPrompt: sc.sceneVideoPrompt || sc.videoPrompt || '',
                videoUrl: effVid
            });
        });

        const items = (raw.items || []).map((it, idx) => ({
            id: it.happyItemId || (401 + idx),
            name: it.name || `Objet ${idx + 1}`,
            category: it.happyCategory || 'Objet d\'énigme',
            ownerCharId: it.startOwned ? heroId : null,
            description: it.description || '',
            significance: it.description || '',
            image: it.customIcon || '',
            imagePrompt: it.imagePrompt || '',
            videoPrompt: it.videoPrompt || '',
            styleLock: it.styleLock || ''
        }));

        const canonFacts = Array.isArray(src.canonFacts) ? src.canonFacts.map(f => ({ ...f })) : [];
        return {
            title: raw.meta?.title || 'Aventure HappyMonkey',
            genre: src.genre || 'fantasy',
            logline: raw.meta?.introLine || src.logline || '',
            theme: src.theme || '',
            aiStyle: src.aiStyle || '',
            stepAnswers: src.stepAnswers || {},
            freeDraft: src.freeDraft || '',
            characters,
            locations,
            items,
            canonFacts,
            scenes: hsScenes,
            moodboard: src.moodboard || [],
            _exportedFrom: 'HappyMonkey'
        };
    }

    function mergeDialogueBlocksNonDestructive(existingRaw, incomingRaw) {
        const splitBlocks = (raw) => {
            const text = String(raw || '').trim();
            if (!text) return [];
            return text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
        };
        const normKey = (blk) => blk
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const existingBlocks = splitBlocks(existingRaw);
        const seen = new Set(existingBlocks.map(normKey));
        const out = existingBlocks.slice();
        let addedCount = 0;
        splitBlocks(incomingRaw).forEach(blk => {
            const k = normKey(blk);
            if (k && !seen.has(k)) {
                seen.add(k);
                out.push(blk);
                addedCount++;
            }
        });
        return { text: out.join('\n\n'), addedCount };
    }

    function mergeHappyMonkeyIntoState(rawImported, opts = {}) {
        const incoming = normalizeNativeHappyMonkeyToHs(rawImported);
        if (!incoming || typeof incoming !== 'object') return null;

        const norm = (s) => String(s || '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .trim().toLowerCase();
        const isGenericHmText = (s) => /^(Héros de |Personnage (HappyMonkey|interactif|dialogue)|Protagoniste jouable exporté|Scène Point & Click «|Exploration de |Ambiance aventure Point & Click|Synthétiseur rétro Caraïbes)/i.test(String(s || '').trim());
        const isValidImg = (u) => typeof u === 'string' && u.trim().length > 0 && !u.startsWith('data:image/svg+xml');
        const nextNumericId = (arr, floor) => {
            let mx = floor;
            (arr || []).forEach(x => { const n = Number(x && x.id); if (Number.isFinite(n) && n >= mx) mx = n + 1; });
            return mx;
        };

        if (!appState.characters) appState.characters = [];
        if (!appState.locations) appState.locations = [];
        if (!appState.items) appState.items = [];
        if (!appState.canonFacts) appState.canonFacts = [];
        if (!appState.scenes || typeof appState.scenes !== 'object') appState.scenes = {};
        for (let st = 0; st <= 12; st++) {
            if (!Array.isArray(appState.scenes[String(st)])) appState.scenes[String(st)] = [];
        }

        const stats = {
            merged: true,
            updatedChars: 0, addedChars: 0,
            updatedLocs: 0, addedLocs: 0,
            updatedItems: 0, addedItems: 0,
            updatedFacts: 0, addedFacts: 0,
            enrichedDialogues: 0, addedScenes: 0,
            preservedSteps: Object.keys(appState.scenes).filter(k => Array.isArray(appState.scenes[k]) && appState.scenes[k].length > 0).length
        };

        // 1. Fusion des personnages (préserve arcs profonds HappyScenar, styleLock & voiceSample; ajoute les nouveaux)
        const charIdMap = new Map();
        let nextCid = nextNumericId(appState.characters, 201);
        (incoming.characters || []).forEach((inc) => {
            if (!inc || !inc.name) return;
            const match = appState.characters.find(c =>
                (inc.id != null && c.id === inc.id) || (norm(c.name) && norm(c.name) === norm(inc.name))
            );
            if (match) {
                if (inc.id != null) charIdMap.set(inc.id, match.id);
                if (inc.archetype && !match.archetype) match.archetype = inc.archetype;
                if (inc.appearance && !isGenericHmText(inc.appearance) && !match.appearance) match.appearance = inc.appearance;
                if (inc.want && !match.want) match.want = inc.want;
                if (inc.secret && !match.secret) match.secret = inc.secret;
                if (inc.styleLock) match.styleLock = inc.styleLock;
                if (inc.imagePrompt) match.imagePrompt = inc.imagePrompt;
                if (inc.videoPrompt) match.videoPrompt = inc.videoPrompt;
                if (inc.videoUrl) match.videoUrl = inc.videoUrl;
                if (inc.voiceSample) match.voiceSample = inc.voiceSample;
                if (inc.voiceSampleName) match.voiceSampleName = inc.voiceSampleName;
                if (inc.voiceEngine) match.voiceEngine = inc.voiceEngine;
                if (inc.ttsVoice && typeof inc.ttsVoice === 'object') match.ttsVoice = JSON.parse(JSON.stringify(inc.ttsVoice));
                if (inc.elevenVoiceId) match.elevenVoiceId = inc.elevenVoiceId;
                if (isValidImg(inc.image) && !isValidImg(match.image)) match.image = inc.image;
                if (inc.spStudioConfig && !match.spStudioConfig) match.spStudioConfig = JSON.parse(JSON.stringify(inc.spStudioConfig));
                stats.updatedChars++;
            } else {
                const cid = nextCid++;
                if (inc.id != null) charIdMap.set(inc.id, cid);
                const newChar = {
                    id: cid,
                    name: inc.name,
                    archetype: inc.archetype || 'Allié',
                    avatarSource: inc.avatarSource || (inc.spStudioConfig ? 'custom_sp' : 'archetype'),
                    spStudioConfig: inc.spStudioConfig ? JSON.parse(JSON.stringify(inc.spStudioConfig)) : (typeof getArchetypeSpConfig === 'function' ? getArchetypeSpConfig(inc.archetype || 'Allié') : undefined),
                    image: inc.image || '',
                    appearance: inc.appearance || '',
                    styleLock: inc.styleLock || '',
                    imagePrompt: inc.imagePrompt || '',
                    videoPrompt: inc.videoPrompt || '',
                    videoUrl: inc.videoUrl || '',
                    voiceSample: inc.voiceSample || '',
                    voiceSampleName: inc.voiceSampleName || '',
                    voiceEngine: inc.voiceEngine || 'auto',
                    ttsVoice: inc.ttsVoice ? JSON.parse(JSON.stringify(inc.ttsVoice)) : undefined,
                    elevenVoiceId: inc.elevenVoiceId || '',
                    wound: inc.wound || '', lie: inc.lie || '', want: inc.want || '',
                    need: inc.need || '', fear: inc.fear || '', secret: inc.secret || '',
                    psychProfile: inc.psychProfile || '',
                    arcStart: inc.arcStart || '', arcEnd: inc.arcEnd || '',
                    q_arch_1: '', q_arch_2: ''
                };
                appState.characters.push(newChar);
                stats.addedChars++;
            }
        });

        // 2. Fusion des lieux (préserve descriptions/styleLock riches; ajoute les nouveaux)
        const locIdMap = new Map();
        let nextLid = nextNumericId(appState.locations, 301);
        (incoming.locations || []).forEach((inc) => {
            if (!inc || !inc.name) return;
            const match = appState.locations.find(l =>
                (inc.id != null && l.id === inc.id) || (norm(l.name) && norm(l.name) === norm(inc.name))
            );
            if (match) {
                if (inc.id != null) locIdMap.set(inc.id, match.id);
                if (inc.description && !isGenericHmText(inc.description) && !match.description) match.description = inc.description;
                if (inc.props) {
                    const prevProps = String(match.props || '').split(/[,;]+/).map(s => s.trim()).filter(Boolean);
                    const prevSet = new Set(prevProps.map(norm));
                    String(inc.props).split(/[,;]+/).map(s => s.trim()).filter(Boolean).forEach(p => {
                        if (!prevSet.has(norm(p))) { prevSet.add(norm(p)); prevProps.push(p); }
                    });
                    match.props = prevProps.join(', ');
                }
                if (inc.styleLock) match.styleLock = inc.styleLock;
                if (inc.imagePrompt) match.imagePrompt = inc.imagePrompt;
                if (inc.videoPrompt) match.videoPrompt = inc.videoPrompt;
                if (inc.videoUrl || inc.cutsceneUrl) {
                    match.videoUrl = inc.videoUrl || inc.cutsceneUrl;
                    match.cutsceneUrl = inc.cutsceneUrl || inc.videoUrl;
                }
                if (isValidImg(inc.image) && !isValidImg(match.image)) match.image = inc.image;
                stats.updatedLocs++;
            } else {
                const lid = nextLid++;
                if (inc.id != null) locIdMap.set(inc.id, lid);
                appState.locations.push({
                    id: lid,
                    name: inc.name,
                    prefix: inc.prefix || 'EXT.',
                    narrativeRole: inc.narrativeRole || 'Exploration',
                    description: inc.description || '',
                    atmosphere: inc.atmosphere || '',
                    soundAmbience: inc.soundAmbience || '',
                    props: inc.props || '',
                    styleLock: inc.styleLock || '',
                    image: inc.image || '',
                    imagePrompt: inc.imagePrompt || '',
                    videoPrompt: inc.videoPrompt || '',
                    videoUrl: inc.videoUrl || inc.cutsceneUrl || '',
                    cutsceneUrl: inc.cutsceneUrl || inc.videoUrl || '',
                    s3dPreset: inc.s3dPreset || 'dock'
                });
                stats.addedLocs++;
            }
        });

        // 3. Fusion des objets
        let nextItemId = nextNumericId(appState.items, 401);
        (incoming.items || []).forEach((inc) => {
            if (!inc || !inc.name) return;
            const mappedOwner = inc.ownerCharId != null ? (charIdMap.get(inc.ownerCharId) ?? inc.ownerCharId) : null;
            const mappedOrigin = inc.originLocId != null ? (locIdMap.get(inc.originLocId) ?? inc.originLocId) : null;
            const match = appState.items.find(it =>
                (inc.id != null && it.id === inc.id) || (norm(it.name) && norm(it.name) === norm(inc.name))
            );
            if (match) {
                if (inc.description && !match.description) match.description = inc.description;
                if (inc.styleLock) match.styleLock = inc.styleLock;
                if (inc.imagePrompt) match.imagePrompt = inc.imagePrompt;
                if (inc.videoPrompt) match.videoPrompt = inc.videoPrompt;
                if (isValidImg(inc.image) && !isValidImg(match.image)) match.image = inc.image;
                stats.updatedItems++;
            } else {
                appState.items.push({
                    id: nextItemId++,
                    name: inc.name,
                    category: inc.category || 'Objet d\'énigme',
                    status: inc.status || 'Intact',
                    ownerCharId: mappedOwner,
                    originLocId: mappedOrigin,
                    significance: inc.significance || inc.description || '',
                    description: inc.description || '',
                    styleLock: inc.styleLock || '',
                    image: inc.image || '',
                    imagePrompt: inc.imagePrompt || '',
                    videoPrompt: inc.videoPrompt || ''
                });
                stats.addedItems++;
            }
        });

        // 4. Fusion des faits canoniques (préserve intégralement image, imageCleared, imagePrompt, videoPrompt)
        let nextFactId = nextNumericId(appState.canonFacts, 501);
        (incoming.canonFacts || []).forEach((inc) => {
            if (!inc || !inc.title) return;
            const match = appState.canonFacts.find(f =>
                (inc.id != null && f.id === inc.id) || (norm(f.title) && norm(f.title) === norm(inc.title))
            );
            if (match) {
                if (inc.category) match.category = inc.category;
                if (inc.certainty) match.certainty = inc.certainty;
                if (inc.timeframe) match.timeframe = inc.timeframe;
                if (inc.details || inc.description) match.details = inc.details || inc.description;
                if (inc.imageCleared) {
                    match.image = '';
                    match.imageCleared = true;
                } else if (inc.image) {
                    match.image = inc.image;
                    match.imageCleared = false;
                }
                if (inc.imagePrompt) match.imagePrompt = inc.imagePrompt;
                if (inc.videoPrompt) match.videoPrompt = inc.videoPrompt;
                stats.updatedFacts++;
            } else {
                const newFact = {
                    id: nextFactId++,
                    title: inc.title,
                    category: inc.category || "Règle de l'univers",
                    certainty: inc.certainty || 'Canon établi',
                    timeframe: inc.timeframe || '',
                    details: inc.details || inc.description || '',
                    image: inc.image || '',
                    imagePrompt: inc.imagePrompt || '',
                    videoPrompt: inc.videoPrompt || ''
                };
                if (inc.imageCleared) newFact.imageCleared = true;
                appState.canonFacts.push(newFact);
                stats.addedFacts++;
            }
        });

        // 5. Fusion des scènes & dialogues de playtest SANS écraser la structure en 12 étapes
        const allExistingScenes = [];
        for (let st = 0; st <= 12; st++) {
            (appState.scenes[String(st)] || []).forEach(s => allExistingScenes.push(s));
        }
        let nextSceneId = nextNumericId(allExistingScenes, 601);

        if (incoming.scenes && typeof incoming.scenes === 'object' && !Array.isArray(incoming.scenes)) {
            Object.keys(incoming.scenes).sort((a, b) => Number(a) - Number(b)).forEach(stepKey => {
                const arr = incoming.scenes[stepKey];
                if (!Array.isArray(arr)) return;
                arr.forEach(incSc => {
                    if (!incSc || typeof incSc !== 'object') return;
                    const mappedLocId = incSc.locationId != null ? (locIdMap.get(incSc.locationId) ?? incSc.locationId) : null;
                    const mappedCharIds = Array.from(new Set(
                        (incSc.characterIds || []).map(cid => charIdMap.get(cid) ?? cid).filter(Boolean)
                    ));
                    const incLocObj = appState.locations.find(l => l.id === mappedLocId);
                    const incLocNorm = norm(incLocObj?.name || '');

                    let match = allExistingScenes.find(s => incSc.id != null && s.id === incSc.id);
                    if (!match && mappedLocId != null) {
                        match = allExistingScenes.find(s => s.locationId === mappedLocId);
                    }
                    if (!match && incSc.heading) {
                        match = allExistingScenes.find(s => norm(s.heading) === norm(incSc.heading));
                    }
                    if (!match && incLocNorm) {
                        match = allExistingScenes.find(s => norm(s.heading).includes(incLocNorm));
                    }

                    if (match) {
                        if (incSc.dialogue && String(incSc.dialogue).trim()) {
                            const mergedDlg = mergeDialogueBlocksNonDestructive(match.dialogue || '', incSc.dialogue);
                            match.dialogue = mergedDlg.text;
                            if (mergedDlg.addedCount > 0) stats.enrichedDialogues += mergedDlg.addedCount;
                        }
                        if (!Array.isArray(match.characterIds)) match.characterIds = [];
                        mappedCharIds.forEach(cid => { if (!match.characterIds.includes(cid)) match.characterIds.push(cid); });
                        if (incSc.videoUrl) match.videoUrl = incSc.videoUrl;
                        if (isValidImg(incSc.image) && !isValidImg(match.image)) match.image = incSc.image;
                        if (incSc.imagePrompt && !match.imagePrompt) match.imagePrompt = incSc.imagePrompt;
                        if (incSc.videoPrompt && !match.videoPrompt) match.videoPrompt = incSc.videoPrompt;
                    } else {
                        const targetStep = String(Math.min(12, Math.max(1, Number(stepKey) || 1)));
                        const created = {
                            id: nextSceneId++,
                            heading: incSc.heading || `EXT. ${(incLocObj?.name || 'NOUVEAU LIEU').toUpperCase()} - JOUR`,
                            synopsis: incSc.synopsis || '',
                            dialogue: incSc.dialogue || '',
                            conflict: incSc.conflict || '',
                            beatType: incSc.beatType || 'progression',
                            locationId: mappedLocId,
                            characterIds: mappedCharIds,
                            image: incSc.image || '',
                            imagePrompt: incSc.imagePrompt || '',
                            videoPrompt: incSc.videoPrompt || '',
                            videoUrl: incSc.videoUrl || ''
                        };
                        appState.scenes[targetStep].push(created);
                        allExistingScenes.push(created);
                        stats.addedScenes++;
                    }
                });
            });
        }

        appState = migrateState(appState);
        if (typeof ensureSpStudioBaselineForAllCharacters === 'function') {
            ensureSpStudioBaselineForAllCharacters(appState, false);
        }
        saveData();
        selectStep(appState.currentStepId || 1);
        renderCharactersSidebar();
        if (typeof openZenWriteView === 'function') {
            const vw = document.getElementById('viewWrite');
            if (vw && !vw.classList.contains('hidden')) openZenWriteView();
        }
        if (!document.getElementById('viewCharacters')?.classList.contains('hidden') && typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (!document.getElementById('viewLocations')?.classList.contains('hidden') && typeof renderLocationEditor === 'function') renderLocationEditor();
        if (!document.getElementById('viewItems')?.classList.contains('hidden') && typeof renderItemEditor === 'function') renderItemEditor();
        if (!document.getElementById('viewFacts')?.classList.contains('hidden') && typeof renderFactEditor === 'function') renderFactEditor();
        return stats;
    }

    window.isHappyMonkeyReturnPayload = isHappyMonkeyReturnPayload;
    window.mergeHappyMonkeyIntoState = mergeHappyMonkeyIntoState;

    // --- ALLER : HappyScenar → HappyMonkey ---
    function exportForHappyMonkey() {
        if (!appState || !appState.title) { showToast("Aucun projet à envoyer.", 5000); return; }
        const data = JSON.parse(JSON.stringify(appState));
        data._exportedFrom = 'HappyScenar';
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_pour_happymonkey.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast("🐒 Fichier HappyMonkey prêt ! Dans HappyMonkey : modale Suite Happy → « Nouveau depuis .json » (ou « Synchroniser .json » si le jeu existe déjà).", 9000);
    }
    window.exportForHappyMonkey = exportForHappyMonkey;
