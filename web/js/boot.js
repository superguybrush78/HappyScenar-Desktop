// HappyScenar — Chargeur asynchrone IndexedDB -> chargement ordonné des modules JS
// Compatible aussi bien en serveur local (http://) qu'en ouverture directe (file://).
(async function () {
    const MODULES = [
        "js/01-data-knowledge.js",
        "js/core/persistence.js",
        "js/core/import-export.js",
        "js/bridge/happymonkey-return.js",
        "js/core/drive.js",
        "js/features/assets.js",
        "js/features/image-analysis.js",
        "js/features/scenes.js",
        "js/features/characters.js",
        "js/features/moodboard.js",
        "js/ui/navigation.js",
        "js/ui/render-scenes.js",
        "js/ui/render-characters.js",
        "js/ui/render-moodboard.js",
        "js/ui/view-analytics.js",
        "js/ui/project-creation.js",
        "js/03-animatic-exports.js",
        "js/characters/prompt-studio.js",
        "js/characters/avatar-generator.js",
        "js/characters/spstudio-catalog.js",
        "js/characters/spstudio-creator.js",
        "js/characters/spstudio-guard.js",
        "js/characters/bilingual-prompts.js",
        "js/characters/examples-library.js",
        "js/audio/music-engine.js",
        "js/audio/mobile-behaviors.js",
        "js/studio/shot-3d-studio.js",
        "js/studio/canvas3d-engine.js",
        "js/dialogues/dialogue-studio.js",
        "js/dialogues/voice-casting.js",
        "js/dialogues/voice-playback.js",
        "js/06-ai-bridges-onboarding.js",
        "js/writing/radical-mode.js",
        "js/writing/editor-tools.js",
        "js/writing/coach-drawer.js",
        "js/writing/studio-mode.js",
        "js/writing/script-sheet.js",
        "js/writing/corkboard-timeline.js",
        "js/writing/inspector-pins.js",
        "js/writing/free-write.js",
        "js/writing/free-write-modal.js",
        "js/bible/locations.js",
        "js/bible/loc-studio-3d.js",
        "js/bible/feuille-blanche.js",
        "js/bible/classify-accents.js",
        "js/bible/story-doctor.js",
        "js/bible/bible-central.js",
        "js/bible/offline-analysis.js",
        "js/theater/scene3d-choice.js",
        "js/theater/decors-3d.js",
        "js/theater/theater-25d.js",
        "js/theater/touch-fixes.js",
        "js/bible/list-generators.js",
        "js/bible/auto-link-images.js",
        "js/bible/auto-render-169.js",
        "js/bible/objects-images.js",
        "js/bible/nano-banana-gen.js",
        "js/bible/objects-scenes-links.js",
        "js/bible/facts-scenes-links.js",
        "js/09-factsboard-ergo.js",
        "js/10-moodboard-wall.js",
        "js/11-access-camera-prompts.js",
        "js/production/dossier-pdf.js",
        "js/production/decoupage-plans.js",
        "js/production/avatars.js",
        "js/production/themes.js",
        "js/production/theme-hooks.js",
        "js/production/scene-badges.js",
        "js/production/scene-consolidation.js",
        "js/production/hover-preview.js",
        "js/production/spstudio-genres.js",
        "js/13-scene-studio.js",
        "js/14-director-copilot.js",
        "js/15-author-readability.js",
        "js/16-precision-prompts.js"
    ];

    try {
        if (window.HJStore && typeof window.HJStore.init === "function") {
            await window.HJStore.init();
            window.__HJ_BOOT_STATE__ = await window.HJStore.loadState();
        }
    } catch (e) {
        console.warn("Lecture IndexedDB impossible, repli localStorage :", e);
        if (window.HJStore && typeof window.HJStore.disable === "function") window.HJStore.disable();
    }

    const CACHE_VER = (typeof location !== "undefined" && /^https?:$/i.test(location.protocol)) ? "?v=158" : "";

    function loadScriptSequential(src) {
        return new Promise((resolve, reject) => {
            const el = document.createElement("script");
            el.src = src + CACHE_VER;
            el.async = false;
            el.onload = () => resolve();
            el.onerror = () => reject(new Error("Impossible de charger le module : " + src));
            document.body.appendChild(el);
        });
    }

    for (const src of MODULES) {
        await loadScriptSequential(src);
    }

    if (typeof window.__hjInitialAppRender === "function") {
        window.__hjInitialAppRender();
    }
})().catch((err) => {
    console.error("Erreur au démarrage de HappyScenar :", err);
});
