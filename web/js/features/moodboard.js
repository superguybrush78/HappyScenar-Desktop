// HappyScenar — features/moodboard.js : CRUD Moodboard (upload, URL, champs, suppression)
    // --- VUE 3 : MOODBOARD & RÉFÉRENCES CINÉMA ---
    function handleMoodboardUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            if (!appState.moodboard) appState.moodboard = [];
            appState.moodboard.push({ id: createUID(), image: dataUrl, caption: file.name.replace(/\.[^.]+$/, '') || "Référence Film / Décor", tag: "Ambiance & Référence", notes: "", prompt: "", palette: [] });
            saveData(); renderMoodboard();
            showToast("🎨 Image importée dans le Moodboard !");
        });
        event.target.value = '';
    }

    function addMoodboardByUrl() {
        const url = prompt("Collez l'URL d'une image de film de référence (https://...) :");
        if (!url || !url.trim()) return;
        const clean = safeImageSrc(url);
        if (!clean) { showToast("⚠️ URL d'image non autorisée (utilisez http://, https:// ou data:image/)."); return; }
        if (!appState.moodboard) appState.moodboard = [];
        appState.moodboard.push({ id: createUID(), image: clean, caption: "Référence Film", prompt: "", palette: [] });
        saveData(); renderMoodboard();
    }

    function updateMoodField(id, field, val) {
        const item = (appState.moodboard || []).find(m => m.id === id);
        if (item) { item[field] = val; saveData(); }
    }

    function deleteMoodItem(id) {
        const removed = (appState.moodboard || []).find(m => m.id === id);
        if (removed) {
            const urls = [removed.videoSrc, removed.audio && removed.audio.src].filter(u => typeof u === 'string' && u.startsWith('blob:'));
            urls.forEach(u => {
                if (!window.HJStore || typeof HJStore.isManagedBlobUrl !== 'function' || !HJStore.isManagedBlobUrl(u)) {
                    try { URL.revokeObjectURL(u); } catch (e) {}
                }
            });
        }
        appState.moodboard = (appState.moodboard || []).filter(m => m.id !== id);
        saveData(); renderMoodboard();
    }
