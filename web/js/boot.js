// HappyScenar — Chargeur asynchrone IndexedDB -> chargement ordonné des modules JS
// Compatible aussi bien en serveur local (http://) qu'en ouverture directe (file://).
(async function () {
    const MODULES = [
        "js/01-data-knowledge.js",
        "js/core/persistence.js",
        "js/core/import-export.js",
        "js/core/drive.js",
        "js/02-state-core.js",
        "js/03-animatic-exports.js",
        "js/04-characters-spstudio.js",
        "js/05-audio-3d-dialogues.js",
        "js/06-ai-bridges-onboarding.js",
        "js/07-writing-studio.js",
        "js/08a-bible-locations-3d.js",
        "js/08b-3d-theater-lore.js",
        "js/09-factsboard-ergo.js",
        "js/10-moodboard-wall.js",
        "js/11-access-camera-prompts.js",
        "js/12-production-themes.js",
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
