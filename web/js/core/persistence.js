// HappyScenar — core/persistence.js : écriture différée IndexedDB (repli localStorage), sauvegarde d'urgence & nettoyage legacy
    // =========================================================================
    // PERSISTANCE : IndexedDB (repli localStorage), écriture différée
    // =========================================================================
    let persistTimer = null, persistDirty = false, persistErrorShown = false, lsCleanupPending = !!(window.__HJ_BOOT_STATE__ === null || window.__HJ_BOOT_STATE__ === undefined) && HJStore.ok;
    function schedulePersist(delay = 400) {
        persistDirty = true;
        clearTimeout(persistTimer);
        persistTimer = setTimeout(flushPersist, delay);
    }
    function legacyLocalSave() {
        try {
            localStorage.setItem('herosJourneyDataV29', JSON.stringify(appState));
        } catch (e) {
            try {
                const liteState = JSON.parse(JSON.stringify(appState));
                const strip = o => { if (!o) return; if (typeof o.image === 'string' && o.image.startsWith('data:image/') && o.image.length > 1500) o.image = ''; if (typeof o.videoClip === 'string' && o.videoClip.startsWith('data:video/')) o.videoClip = ''; if (typeof o.voiceAudio === 'string' && o.voiceAudio.startsWith('data:audio/')) o.voiceAudio = ''; if (o.music && typeof o.music.src === 'string' && o.music.src.startsWith('data:audio/')) o.music.src = ''; };
                (liteState.characters || []).forEach(strip);
                Object.values(liteState.scenes || {}).forEach(list => list.forEach(strip));
                (liteState.moodboard || []).forEach(strip);
                localStorage.setItem('herosJourneyDataV29', JSON.stringify(liteState));
                showToast("⚠️ Stockage navigateur plein : texte sauvé, exportez en .json pour garder les images !", 7000);
            } catch (e2) {
                showToast("⚠️ Mémoire locale pleine : exportez votre projet en .json pour ne rien perdre.", 8000);
            }
        }
    }
    function flushPersist() {
        clearTimeout(persistTimer); persistTimer = null;
        if (!persistDirty) return Promise.resolve();
        persistDirty = false;
        if (!HJStore.ok) { legacyLocalSave(); return Promise.resolve(); }
        return HJStore.saveState(appState).then(() => {
            persistErrorShown = false;
            if (lsCleanupPending) { lsCleanupPending = false; cleanupLegacyStorage(); }
        }).catch(err => {
            console.warn('Sauvegarde IndexedDB échouée :', err);
            persistDirty = true;
            legacyLocalSave();
            if (!persistErrorShown) { persistErrorShown = true; showToast("⚠️ Sauvegarde locale impossible : exportez votre projet en .json.", 7000); }
        });
    }
    // Après migration réussie : libère le quota localStorage (copie lourde + .md + anciennes sauvegardes)
    async function cleanupLegacyStorage() {
        try {
            const raw = localStorage.getItem('hj_backups_v16');
            if (raw) {
                const old = JSON.parse(raw) || [];
                const existing = await HJStore.getBackups();
                if (existing.length === 0) { for (const b of old.slice().reverse()) await HJStore.addBackup(b); }
                localStorage.removeItem('hj_backups_v16');
            }
            localStorage.removeItem('herosJourneyCurrentMdV26');
            const lite = JSON.parse(JSON.stringify(appState));
            const strip = o => { if (!o) return; if (typeof o.image === 'string' && o.image.startsWith('data:image/') && o.image.length > 1500) o.image = ''; if (typeof o.videoClip === 'string' && o.videoClip.startsWith('data:video/')) o.videoClip = ''; if (typeof o.voiceAudio === 'string' && o.voiceAudio.startsWith('data:audio/')) o.voiceAudio = ''; if (o.music && typeof o.music.src === 'string' && o.music.src.startsWith('data:audio/')) o.music.src = ''; };
            (lite.characters || []).forEach(strip);
            Object.values(lite.scenes || {}).forEach(l => l.forEach(strip));
            (lite.moodboard || []).forEach(strip);
            localStorage.setItem('herosJourneyDataV29', JSON.stringify(lite));
        } catch (e) { console.warn('Nettoyage localStorage ignoré :', e); }
    }
    // Ne rien perdre quand l'onglet part en arrière-plan ou se ferme
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { if (persistDirty) { if (HJStore.ok) HJStore.emergencySave(appState); } flushPersist(); } });
    window.addEventListener('pagehide', () => { if (persistDirty && HJStore.ok) HJStore.emergencySave(appState); flushPersist(); });
    // Premier lancement après migration : écrit tout de suite dans IndexedDB
    if (HJStore.ok) schedulePersist(50);
