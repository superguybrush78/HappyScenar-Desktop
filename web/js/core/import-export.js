// HappyScenar — core/import-export.js : export JSON (.happyscenar/.json), export/import Markdown, import de fichier projet
    function exportProjectJSON() {
        const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_v29.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    function applyImportedState(newState) {
        appState = migrateState(newState);
        if (!appState.characters || appState.characters.length === 0) {
            appState.characters = [{
                id: 101, name: "Protagoniste Principal", archetype: "Héros",
                avatarSource: "archetype",
                spStudioConfig: getArchetypeSpConfig("Héros"),
                image: getArchetypeAvatarSVG("Héros"), appearance: "", imagePrompt: "", videoPrompt: "",
                wound: "", lie: "", want: "", need: "", arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
            }];
        }
        // V146 : SP-Studio comme base systématique sur tous les personnages importés (JSON, MD, ZIP, Drive)
        if (typeof ensureSpStudioBaselineForAllCharacters === 'function') {
            ensureSpStudioBaselineForAllCharacters(appState, false);
        }
        appState.selectedCharId = appState.characters[0].id;
        document.getElementById('projectTitle').value = appState.title;
        adjustProjectTitleWidth();
        document.getElementById('projectGenre').value = appState.genre;
        const p = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        document.getElementById('genreIcon').textContent = p.icon;

        saveData();
        selectStep(appState.currentStepId || 1);
        renderCharactersSidebar();
        if (typeof openZenWriteView === 'function') {
            wsActiveSceneId = null;
            const vw = document.getElementById('viewWrite');
            if (vw && !vw.classList.contains('hidden')) openZenWriteView();
        }
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) renderCharacterEditor();
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();
    }

    function importProjectFile(event) {
        const file = event.target.files[0];
        if (!file) return;
        saveBackupSnapshot('avant import fichier');
        if (file.name.toLowerCase().endsWith('.zip')) {
            importProjectZIP(file).finally(() => { event.target.value = ''; });
            return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            if (file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.markdown') || file.name.toLowerCase().endsWith('.txt')) {
                try {
                    const parsedState = parseMarkdownToState(content, file.name);
                    applyImportedState(parsedState);
                    showToast("📝 Scénario Markdown (.md) importé !");
                } catch (err) {
                    showToast("Erreur lors de la lecture du fichier Markdown.", 6500);
                }
            } else {
                try {
                    const imported = JSON.parse(content);
                    const hasExistingProject = Boolean(
                        appState && appState.scenes &&
                        Object.keys(appState.scenes).some(k => Array.isArray(appState.scenes[k]) && appState.scenes[k].length > 0)
                    );
                    if (isHappyMonkeyReturnPayload(imported)) {
                        if (hasExistingProject) {
                            const st = mergeHappyMonkeyIntoState(imported);
                            showToast(`🔄 Retour HappyMonkey fusionné (12 étapes préservées) : +${st.addedChars} perso(s), +${st.addedLocs} lieu(x), +${st.addedScenes} scène(s), ${st.enrichedDialogues} réplique(s) ajoutée(s) !`, 6000);
                        } else {
                            applyImportedState(normalizeNativeHappyMonkeyToHs(imported));
                            showToast("🕹️ Projet HappyMonkey importé dans HappyScenar !");
                        }
                    } else if (imported.characters && imported.scenes) {
                        applyImportedState(imported);
                        showToast("📂 Projet JSON chargé avec succès !");
                    } else {
                        showToast("Structure JSON non reconnue.", 6500);
                    }
                } catch (err) {
                    showToast("Fichier invalide.", 6500);
                }
            }
            event.target.value = '';
        };
        reader.readAsText(file);
    }

    // --- GÉNÉRATION & PARSING MARKDOWN (.MD) ---
    function buildMarkdownContent() {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        let md = `# ${appState.title}\n`;
        md += `<!-- genre:${appState.genre} -->\n\n`;
        md += `**Genre :** ${genreProfile.label}\n\n`;
        if (appState.logline) md += `> **Logline :** ${appState.logline}\n\n`;
        if (appState.theme) md += `**Thème & Direction Artistique :** ${appState.theme}\n\n`;
        if (appState.aiStyle) md += `**Suffixe de Style IA :** \`${appState.aiStyle}\`\n\n`;
        if (appState.freeDraft && appState.freeDraft.trim()) {
            md += `## 0. Feuille Blanche (Brouillon Intuitif)\n\n${appState.freeDraft.trim()}\n\n---\n\n`;
        }

        md += `## 1. Bible des Personnages & Prompts IA\n`;
        appState.characters.forEach(c => {
            md += `\n### ${c.name} — Archétype : ${c.archetype}\n`;
            if (c.appearance) md += `- **Apparence & Posture :** ${c.appearance}\n`;
            if (c.wound) md += `- **Blessure fondatrice :** ${c.wound}\n`;
            if (c.lie) md += `- **Mensonge / Faille :** ${c.lie}\n`;
            if (c.want) md += `- **Désir conscient :** ${c.want}\n`;
            if (c.need) md += `- **Besoin inconscient :** ${c.need}\n`;
            if (c.fear) md += `- **Peur profonde :** ${c.fear}\n`;
            if (c.defenseMechanism) md += `- **Mécanisme de défense :** ${c.defenseMechanism}\n`;
            if (c.moralCode) md += `- **Valeurs & Ligne rouge :** ${c.moralCode}\n`;
            if (c.secret) md += `- **Secret / Zone d'ombre :** ${c.secret}\n`;
            if (c.attachmentStyle) md += `- **Style d'attachement :** ${c.attachmentStyle}\n`;
            if (c.psychProfile) md += `- **Profil psychologique :** ${c.psychProfile}\n`;
            if (c.arcStart || c.arcEnd) md += `- **Arc :** De *« ${c.arcStart || ''} »* vers *« ${c.arcEnd || ''} »*\n`;
            if (c.imagePrompt) md += `- **🎨 Prompt Portrait :** \`${c.imagePrompt}\`\n`;
            if (c.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${c.videoPrompt}\`\n`;
            if (c.image && c.image.startsWith('data:image/')) md += `<!-- char_img:${encodeURIComponent(c.image)} -->\n`;

            (ARCHETYPE_QUESTIONS[c.archetype] || []).forEach(q => {
                if (c[q.key]) md += `- **${q.label} :** ${c[q.key]}\n`;
            });
        });

        if ((appState.locations || []).length > 0) {
            md += `\n---\n\n## 1b. Bible des Lieux & Décors\n`;
            appState.locations.forEach(l => {
                md += `\n### ${l.prefix || 'INT.'} ${l.name}${l.narrativeRole ? ` — ${l.narrativeRole}` : ''}\n`;
                if (l.description) md += `- **Architecture & Détails :** ${l.description}\n`;
                if (l.atmosphere) md += `- **Atmosphère & Lumière :** ${l.atmosphere}\n`;
                if (l.soundAmbience) md += `- **Ambiance sonore :** ${l.soundAmbience}\n`;
                if (l.props) md += `- **Accessoires clés :** ${l.props}\n`;
                if (l.imagePrompt) md += `- **🎨 Prompt Décor :** \`${l.imagePrompt}\`\n`;
                if (l.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${l.videoPrompt}\`\n`;
                if (l.image && l.image.startsWith('data:image/')) md += `<!-- loc_img:${encodeURIComponent(l.image)} -->\n`;
            });
        }

        if ((appState.items || []).length > 0) {
            md += `\n---\n\n## 1c. Objets & Artefacts Clés\n`;
            appState.items.forEach(it => {
                const owner = it.ownerCharId ? (appState.characters || []).find(c => c.id === it.ownerCharId) : null;
                const orig = it.originLocId ? (appState.locations || []).find(l => l.id === it.originLocId) : null;
                md += `\n### 🎒 ${it.name} (${it.category || 'Objet'} — ${it.status || 'Intact'})\n`;
                if (owner) md += `- **Porteur actuel :** ${owner.name}\n`;
                if (orig) md += `- **Lieu d'origine :** ${orig.name}\n`;
                if (it.significance) md += `- **Rôle dramaturgique :** ${it.significance}\n`;
                if (it.description) md += `- **Description :** ${it.description}\n`;
                if (it.imagePrompt) md += `- **🎨 Prompt Objet :** \`${it.imagePrompt}\`\n`;
                if (it.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${it.videoPrompt}\`\n`;
                if (it.image && it.image.startsWith('data:image/')) md += `<!-- item_img:${encodeURIComponent(it.image)} -->\n`;
            });
        }

        if ((appState.canonFacts || []).length > 0) {
            md += `\n---\n\n## 1d. Faits Canoniques & Règles du Monde\n`;
            appState.canonFacts.forEach(f => {
                md += `\n### 📜 ${f.title} [${f.category || 'Règle'} • ${f.certainty || 'Canon établi'}]\n`;
                if (f.timeframe) md += `- **Époque / Étape :** ${f.timeframe}\n`;
                if (f.details) md += `${f.details}\n`;
                if (f.imagePrompt) md += `- **🎨 Prompt Illustration :** \`${f.imagePrompt}\`\n`;
                if (f.videoPrompt) md += `- **🎬 Prompt Vidéo :** \`${f.videoPrompt}\`\n`;
                if (f.image && f.image.startsWith('data:image/')) md += `<!-- fact_img:${encodeURIComponent(f.image)} -->\n`;
            });
        }

        md += `\n---\n\n## 2. Structure Narrative, Storyboard & Prompts Vidéo\n`;
        const unclassifiedScenes = appState.scenes[0] || [];
        if (unclassifiedScenes.length > 0) {
            md += `\n### 📥 Scènes non classées (Brouillon)\n`;
            unclassifiedScenes.forEach(s => {
                md += `\n**${s.heading}**\n`;
                if (s.conflict) md += `*Enjeu : ${s.conflict}*\n`;
                if (s.synopsis) md += `${s.synopsis}\n`;
                if (s.dialogue) md += `> 💬 **Dialogue / Voix-Off :** ${s.dialogue.replace(/\n/g, ' / ')}\n`;
            });
        }
        HERO_STEPS.forEach(step => {
            md += `\n### ${step.title} (${step.target})\n`;
            const scenes = appState.scenes[step.id] || [];
            if (scenes.length === 0) md += `*Aucune scène rédigée*\n`;
            scenes.forEach(s => {
                const names = (s.characterIds || [])
                    .map(id => appState.characters.find(c => c.id === id))
                    .filter(Boolean)
                    .map(c => c.name);
                md += `\n**${s.heading}**\n`;
                if (names.length) md += `*Personnages : ${names.join(', ')}*\n`;
                const itemNames = (s.itemIds || []).map(id => (appState.items || []).find(it => it.id === id)).filter(Boolean).map(it => it.name);
                if (itemNames.length) md += `*Objets clés : ${itemNames.join(', ')}*\n`;
                const factTitles = (s.factIds || []).map(id => (appState.canonFacts || []).find(f => f.id === id)).filter(Boolean).map(f => f.title);
                if (factTitles.length) md += `*Faits canoniques : ${factTitles.join(', ')}*\n`;
                if (s.conflict) md += `*Enjeu : ${s.conflict}*\n`;
                if (s.synopsis) md += `${s.synopsis}\n`;
                if (s.dialogue) md += `> 💬 **Dialogue / Voix-Off :** ${s.dialogue.replace(/\n/g, ' / ')}\n`;
                if (s.music && s.music.sourceType && s.music.sourceType !== 'none') {
                    const mSum = getSceneMusicSummary(s.music);
                    if (mSum) md += `> 🎵 **Musique :** ${mSum}\n`;
                    if (s.music.aiPrompt) md += `> 🎼 **Prompt Musique IA :** \`${s.music.aiPrompt}\`\n`;
                    const mMeta = { title: s.music.title || '', sourceType: s.music.sourceType, preset: s.music.preset || '', url: (s.music.src && /^https?:\/\//i.test(s.music.src)) ? s.music.src : '', volume: typeof s.music.volume === 'number' ? s.music.volume : 0.6, loop: s.music.loop !== false, fade: s.music.fade !== false, aiPrompt: s.music.aiPrompt || '' };
                    md += `<!-- scene_music:${encodeURIComponent(JSON.stringify(mMeta))} -->\n`;
                }
                if (s.imagePrompt) md += `> 🎨 **Prompt Image :** \`${s.imagePrompt}\`\n`;
                if (s.videoPrompt) md += `> 🎬 **Prompt Vidéo :** \`${s.videoPrompt}\`\n`;
                if (s.image && s.image.startsWith('data:image/')) md += `<!-- scene_img:${encodeURIComponent(s.image)} -->\n`;
            });
        });

        return md;
    }

    function parseMarkdownToState(mdText, fallbackFilename = "SCÉNARIO IMPORTÉ") {
        const lines = mdText.split(/\r?\n/);
        let title = fallbackFilename.replace(/\.(md|markdown|txt)$/i, '').replace(/_/g, ' ').toUpperCase();
        let genre = "sf";
        let logline = "";
        let theme = "";
        let aiStyle = GENRE_PROFILES["sf"].aiStyle;

        const characters = [];
        const scenes = {};
        let section = "header";
        let currentChar = null;
        let currentStepId = null;
        let currentScene = null;

        const genreCommentMatch = mdText.match(/<!--\s*genre:([a-z]+)\s*-->/i);
        if (genreCommentMatch && GENRE_PROFILES[genreCommentMatch[1]]) {
            genre = genreCommentMatch[1];
            aiStyle = GENRE_PROFILES[genre].aiStyle;
        }

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line || line === "---") continue;
            if (line.startsWith("<!--")) {
                const cImgMatch = line.match(/^<!--\s*char_img:(.+?)\s*-->$/);
                if (cImgMatch && currentChar) {
                    try { currentChar.image = decodeURIComponent(cImgMatch[1]); } catch (err) {}
                }
                const sImgMatch = line.match(/^<!--\s*scene_img:(.+?)\s*-->$/);
                if (sImgMatch && currentScene) {
                    try { currentScene.image = decodeURIComponent(sImgMatch[1]); } catch (err) {}
                }
                continue;
            }

            if (line.startsWith("# ") && section === "header") {
                title = line.substring(2).replace(/\s*\([^)]+\)$/, '').trim();
                continue;
            }
            if (line.startsWith("## 1.")) {
                section = "characters";
                continue;
            }
            if (line.startsWith("## 2.")) {
                section = "structure";
                currentChar = null;
                continue;
            }

            if (section === "header") {
                if (line.startsWith("> **Logline :**")) {
                    logline = line.replace("> **Logline :**", "").trim();
                } else if (line.startsWith("**Thème & Direction Artistique :**")) {
                    theme = line.replace("**Thème & Direction Artistique :**", "").trim();
                } else if (line.startsWith("**Suffixe de Style IA :**")) {
                    const m = line.match(/`([^`]+)`/);
                    aiStyle = m ? m[1] : line.replace("**Suffixe de Style IA :**", "").trim();
                } else if (line.startsWith("**Genre :**")) {
                    const gLabel = line.replace("**Genre :**", "").trim().toLowerCase();
                    for (const [k, v] of Object.entries(GENRE_PROFILES)) {
                        if (v.label.toLowerCase().includes(gLabel) || gLabel.includes(k)) genre = k;
                    }
                }
            } else if (section === "characters") {
                if (line.startsWith("### ")) {
                    const headerPart = line.substring(4);
                    const parts = headerPart.split("— Archétype :");
                    const cName = parts[0].trim();
                    const cArch = parts[1] ? parts[1].trim() : "Allié";
                    const validArch = ARCHETYPE_QUESTIONS[cArch] ? cArch : "Allié";
                    currentChar = {
                        id: createUID(),
                        name: cName,
                        archetype: validArch,
                        avatarSource: "archetype",
                        spStudioConfig: getArchetypeSpConfig(validArch),
                        image: getArchetypeAvatarSVG(validArch),
                        appearance: "", imagePrompt: "", videoPrompt: "",
                        wound: "", lie: "", want: "", need: "",
                        arcStart: "", arcEnd: "", q_arch_1: "", q_arch_2: ""
                    };
                    characters.push(currentChar);
                } else if (currentChar && line.startsWith("- **")) {
                    if (line.startsWith("- **Apparence & Posture :**")) currentChar.appearance = line.replace("- **Apparence & Posture :**", "").trim();
                    else if (line.startsWith("- **Blessure fondatrice :**")) currentChar.wound = line.replace("- **Blessure fondatrice :**", "").trim();
                    else if (line.startsWith("- **Mensonge / Faille :**")) currentChar.lie = line.replace("- **Mensonge / Faille :**", "").trim();
                    else if (line.startsWith("- **Désir conscient :**")) currentChar.want = line.replace("- **Désir conscient :**", "").trim();
                    else if (line.startsWith("- **Besoin inconscient :**")) currentChar.need = line.replace("- **Besoin inconscient :**", "").trim();
                    else if (line.startsWith("- **Peur profonde :**")) currentChar.fear = line.replace("- **Peur profonde :**", "").trim();
                    else if (line.startsWith("- **Mécanisme de défense :**")) currentChar.defenseMechanism = line.replace("- **Mécanisme de défense :**", "").trim();
                    else if (line.startsWith("- **Valeurs & Ligne rouge :**")) currentChar.moralCode = line.replace("- **Valeurs & Ligne rouge :**", "").trim();
                    else if (line.startsWith("- **Secret / Zone d'ombre :**")) currentChar.secret = line.replace("- **Secret / Zone d'ombre :**", "").trim();
                    else if (line.startsWith("- **Style d'attachement :**")) currentChar.attachmentStyle = line.replace("- **Style d'attachement :**", "").trim();
                    else if (line.startsWith("- **Profil psychologique :**")) currentChar.psychProfile = line.replace("- **Profil psychologique :**", "").trim();
                    else if (line.startsWith("- **Arc :**")) {
                        const arcMatch = line.match(/De \*« (.*?) »\* vers \*« (.*?) »\*/);
                        if (arcMatch) { currentChar.arcStart = arcMatch[1]; currentChar.arcEnd = arcMatch[2]; }
                    } else if (line.startsWith("- **🎨 Prompt Portrait :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentChar.imagePrompt = m[1];
                    } else if (line.startsWith("- **🎬 Prompt Vidéo :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentChar.videoPrompt = m[1];
                    }
                }
            } else if (section === "structure") {
                if (line.startsWith("### ")) {
                    const stepMatch = line.match(/^###\s*(\d+)\./);
                    currentStepId = stepMatch ? parseInt(stepMatch[1], 10) : null;
                    if (currentStepId && !scenes[currentStepId]) scenes[currentStepId] = [];
                    currentScene = null;
                } else if (currentStepId && line.startsWith("**") && line.endsWith("**") && !line.startsWith("**Genre")) {
                    currentScene = {
                        id: createUID(),
                        heading: line.slice(2, -2).trim(),
                        synopsis: "",
                        dialogue: "",
                        conflict: "",
                        image: "",
                        imagePrompt: "",
                        videoPrompt: "",
                        characterIds: []
                    };
                    scenes[currentStepId].push(currentScene);
                } else if (currentScene) {
                    if (line.startsWith("*Personnages :") && line.endsWith("*")) {
                        const namesStr = line.slice("*Personnages :".length, -1).trim();
                        const namesList = namesStr.split(",").map(n => n.trim());
                        currentScene.characterIds = namesList.map(n => {
                            const found = characters.find(c => normName(c.name) === n.toLowerCase());
                            return found ? found.id : null;
                        }).filter(Boolean);
                    } else if (line.startsWith("*Enjeu :") && line.endsWith("*")) {
                        currentScene.conflict = line.slice("*Enjeu :".length, -1).trim();
                    } else if (line.startsWith("> 💬 **Dialogue / Voix-Off :**")) {
                        currentScene.dialogue = line.replace("> 💬 **Dialogue / Voix-Off :**", "").trim().replace(/ \/ /g, "\n");
                    } else if (line.startsWith("> 🎵 **Musique :**")) {
                        if (!currentScene.music) currentScene.music = createDefaultSceneMusic();
                        if (!currentScene.music.title) currentScene.music.title = line.replace("> 🎵 **Musique :**", "").trim();
                    } else if (line.startsWith("> 🎼 **Prompt Musique IA :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) {
                            if (!currentScene.music) currentScene.music = createDefaultSceneMusic();
                            currentScene.music.aiPrompt = m[1];
                        }
                    } else if (line.startsWith("<!-- scene_music:")) {
                        const mm = line.match(/<!--\s*scene_music:([^\s]+)\s*-->/);
                        if (mm) {
                            try {
                                const parsedM = JSON.parse(decodeURIComponent(mm[1]));
                                currentScene.music = {
                                    ...createDefaultSceneMusic(),
                                    title: parsedM.title || '',
                                    sourceType: parsedM.sourceType || 'none',
                                    preset: parsedM.preset || '',
                                    src: parsedM.url || '',
                                    volume: typeof parsedM.volume === 'number' ? parsedM.volume : 0.6,
                                    loop: parsedM.loop !== false,
                                    fade: parsedM.fade !== false,
                                    aiPrompt: parsedM.aiPrompt || ''
                                };
                            } catch (e) {}
                        }
                    } else if (line.startsWith("> 🎨 **Prompt Image :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentScene.imagePrompt = m[1];
                    } else if (line.startsWith("> 🎬 **Prompt Vidéo :**")) {
                        const m = line.match(/`([^`]+)`/);
                        if (m) currentScene.videoPrompt = m[1];
                    } else if (line !== "*Aucune scène rédigée*") {
                        currentScene.synopsis = currentScene.synopsis
                            ? currentScene.synopsis + "\n" + line
                            : line;
                    }
                }
            }
        }

        return {
            title,
            genre,
            logline,
            theme,
            aiStyle,
            currentStepId: 1,
            selectedCharId: characters.length ? characters[0].id : 101,
            stepAnswers: {},
            scenes,
            moodboard: [],
            characters
        };
    }

    function exportMarkdown() {
        const md = buildMarkdownContent();
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_bible_et_prompts.md`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
