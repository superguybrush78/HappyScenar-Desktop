// HappyScenar — features/characters.js : CRUD personnages (vue 2 Atelier Personnages)
    // --- VUE 2 : ATELIER PERSONNAGES ---
    function createNewCharacter() {
        const vIdx = (appState.characters || []).length;
        const newChar = {
            id: createUID(),
            name: "Nouveau Personnage",
            archetype: "Allié",
            image: getArchetypeAvatarSVG("Allié", vIdx),
            spStudioConfig: getArchetypeSpConfig("Allié", vIdx),
            appearance: "",
            imagePrompt: "",
            videoPrompt: "",
            wound: "", lie: "", want: "", need: "",
            arcStart: "", arcEnd: "",
            q_arch_1: "", q_arch_2: ""
        };
        appState.characters.push(newChar);
        appState.selectedCharId = newChar.id;
        saveData();
        renderCharacterEditor();
    }

    function selectCharacter(charId) {
        appState.selectedCharId = charId;
        renderCharactersSidebar();
        renderCharacterEditor();
        if (charSubView === 'map') renderCharacterRelationMap();
    }

    function updateCharacterField(field, value) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (char) {
            char[field] = value;
            if (char.charStudioConfig) {
                const map = {
                    name: 'name', archetype: 'csArchetype', wound: 'csWound', want: 'csMotivation',
                    fear: 'csFear', defenseMechanism: 'csDefense', moralCode: 'csMoral',
                    secret: 'csSecret', attachmentStyle: 'csAttachment', psychProfile: 'csPsychProfile'
                };
                if (map[field]) char.charStudioConfig[map[field]] = value;
            }
            saveData();
            if (field === 'archetype' || field === 'image') renderCharacterEditor();
        }
    }

    function applyDefaultArchetypeAvatar() {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) return;
        const arch = char.archetype || 'Allié';
        char.spStudioConfig = getArchetypeSpConfig(arch);
        char.avatarSource = 'archetype';
        updateCharacterField('image', getArchetypeAvatarSVG(arch));
        showToast(`🎨 Avatar SP-Studio « ${arch} » appliqué !`);
    }

    function autoGenerateCharPrompts(langOverride = null) {
        const char = appState.characters.find(c => c.id === appState.selectedCharId);
        if (!char) return;
        const lang = langOverride || getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr' ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr') : (appState.aiStyle || genreProfile.aiStyle);

        if (lang === 'fr') {
            const desc = char.appearance || `${char.name}, archétype ${char.archetype}`;
            char.imagePrompt = `[${genreProfile.label}] Portrait cinématographique de personnage, ${desc}. Regard expressif reflétant son conflit intérieur (${char.lie || 'mystère profond'}). Éclairage volumétrique. ${styleSuffix}`;
            char.videoPrompt = `[${genreProfile.label}] Portrait vidéo avec respiration subtile et micro-expressions de ${char.name} (${desc}). Travelling avant lent, battement de paupières, léger mouvement de tête vers la lumière, grain cinéma 24 ips.`;
        } else {
            const desc = char.appearance || `${char.name}, archetype ${char.archetype}`;
            char.imagePrompt = `[${genreProfile.label}] Character portrait, ${desc}. Expressive eyes reflecting inner conflict (${char.lie || 'deep mystery'}). Volumetric lighting. ${styleSuffix}`;
            char.videoPrompt = `[${genreProfile.label}] Subtle breathing and micro-expression portrait of ${char.name} (${desc}). Slow camera push-in, eye blink, slight head turn toward light, 24fps film grain.`;
        }

        saveData();
        renderCharacterEditor();
        showToast(`✨ Prompts Personnage ${lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'} générés !`);
    }

    function uploadCharacterPortrait(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 400, (dataUrl) => updateCharacterField('image', dataUrl));
    }

    function setCharacterPortraitUrl() {
        const url = prompt("Collez l'URL du portrait du personnage (https://...) :");
        if (url !== null) {
            const trimmed = url.trim();
            const clean = trimmed ? safeImageSrc(trimmed) : '';
            if (trimmed && !clean) { showToast("⚠️ URL d'image non autorisée (utilisez http://, https:// ou data:image/)."); return; }
            updateCharacterField('image', clean);
        }
    }

    function deleteCharacter(charId) {
        appState.characters = appState.characters.filter(c => c.id !== charId);
        appState.selectedCharId = appState.characters.length > 0 ? appState.characters[0].id : null;
        saveData();
        renderCharacterEditor();
    }
