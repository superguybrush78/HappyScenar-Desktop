// HappyScenar — ui/project-creation.js : modale de choix, création de projet vierge ou guidé
    // --- GESTION DE PROJET ---
    function closeNewProjectChoiceModal() {
        const modal = document.getElementById('newProjectChoiceModal');
        if (modal) modal.classList.add('hidden');
    }

    function createNewProject() {
        const modal = document.getElementById('newProjectChoiceModal');
        if (modal) {
            modal.classList.remove('hidden');
            return;
        }
        const confirmReset = confirm(
            "Voulez-vous démarrer un nouveau scénario vierge ?\n\nPensez à cliquer sur « 💾 Sauver » avant si vous souhaitez conserver votre projet actuel."
        );
        if (!confirmReset) return;
        confirmCreateNewProject('blank');
    }

    function confirmCreateNewProject(mode = 'blank') {
        closeNewProjectChoiceModal();
        saveBackupSnapshot('avant Nouveau scénario');

        const currentGenre = document.getElementById('projectGenre').value || "sf";
        const profile = GENRE_PROFILES[currentGenre] || GENRE_PROFILES["sf"];

        appState = {
            title: "NOUVEAU SCÉNARIO",
            genre: currentGenre,
            logline: "",
            theme: "",
            aiStyle: profile.aiStyle,
            currentStepId: 1,
            selectedCharId: 101,
            selectedLocId: null,
            selectedItemId: null,
            selectedFactId: null,
            stepAnswers: {},
            freeDraft: "",
            freeDraftExtracts: [],
            locations: [],
            items: [],
            canonFacts: [],
            scenes: {},
            moodboard: [],
            characters: [
                {
                    id: 101,
                    name: "Protagoniste Principal",
                    archetype: "Héros",
                    avatarSource: "archetype",
                    spStudioConfig: getArchetypeSpConfig("Héros"),
                    image: getArchetypeAvatarSVG("Héros"),
                    appearance: "",
                    imagePrompt: "",
                    videoPrompt: "",
                    wound: "", lie: "", want: "", need: "",
                    arcStart: "", arcEnd: "",
                    q_arch_1: "", q_arch_2: ""
                }
            ]
        };

        activeDriveFileId = null; activeDriveFileName = null; localStorage.removeItem('hj_active_drive_file_id'); localStorage.removeItem('hj_active_drive_file_name'); updateDriveStatusUI();
        const titleEl = document.getElementById('projectTitle');
        if (titleEl) titleEl.value = appState.title;
        adjustProjectTitleWidth();
        const fwTa = document.getElementById('freeDraftTextarea');
        if (fwTa) fwTa.value = "";
        saveData();
        selectStep(1);
        renderCharactersSidebar();
        if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
        if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        if (typeof renderWsBinder === 'function') renderWsBinder();
        if (typeof renderWsFactsBoard === 'function') renderWsFactsBoard();
        if (typeof renderFwExtractedRibbon === 'function') renderFwExtractedRibbon();
        if (typeof updateFwHighlightBackdrop === 'function') updateFwHighlightBackdrop();
        if (typeof updateWsLiveStats === 'function') updateWsLiveStats();
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) renderCharacterEditor();
        if (!document.getElementById('viewMoodboard').classList.contains('hidden')) renderMoodboard();
        if (!document.getElementById('viewAnalytics').classList.contains('hidden')) renderAnalytics();

        if (mode === 'guided' && typeof openOnboardingModal === 'function') {
            openOnboardingModal();
            showToast("✨ Nouveau scénario prêt — suivez les 3 étapes guidées !");
        } else {
            showToast("📄 Nouveau scénario vierge prêt !");
        }
    }


