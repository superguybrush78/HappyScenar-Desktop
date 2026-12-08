// HappyScenar Desktop — Pont natif Tauri v2 (Windows, macOS, Linux)
// Ajoute l'ouverture / sauvegarde directe sur disque (Ctrl+O / Ctrl+S / Ctrl+Shift+S),
// l'association de fichiers .happyscenar et la synchronisation du titre de fenêtre,
// tout en restant 100 % transparent lorsque l'app tourne dans un navigateur Web.
(function () {
    const hasTauri = () => !!(window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === "function");

    const HJPlatform = {
        get isDesktop() {
            return hasTauri();
        },
        currentFilePath: null,

        async invoke(cmd, args) {
            if (!hasTauri()) throw new Error("API Tauri indisponible dans le navigateur.");
            return window.__TAURI__.core.invoke(cmd, args || {});
        },

        basename(filePath) {
            if (!filePath) return "";
            return String(filePath).split(/[\\/]/).pop() || filePath;
        },

        async updateWindowTitle() {
            if (!hasTauri()) return;
            try {
                const projTitle = (typeof appState !== "undefined" && appState && appState.title)
                    ? appState.title.trim()
                    : "HappyScenar";
                const fileSuffix = this.currentFilePath ? ` [${this.basename(this.currentFilePath)}]` : "";
                await this.invoke("set_window_title", { title: `${projTitle}${fileSuffix} — HappyScenar` });
            } catch (e) {
                console.warn("Mise à jour titre fenêtre Tauri impossible :", e);
            }
        },

        async loadFromPath(filePath) {
            if (!filePath || !hasTauri()) return false;
            const content = await this.invoke("read_text_file", { path: filePath });
            const lower = filePath.toLowerCase();
            if (lower.endsWith(".md") || lower.endsWith(".markdown") || lower.endsWith(".txt")) {
                if (typeof parseMarkdownToState === "function" && typeof applyImportedState === "function") {
                    const parsed = parseMarkdownToState(content, this.basename(filePath));
                    applyImportedState(parsed);
                }
            } else {
                const parsed = JSON.parse(content);
                if (parsed && parsed.characters && parsed.scenes && typeof applyImportedState === "function") {
                    applyImportedState(parsed);
                } else {
                    throw new Error("Structure JSON HappyScenar non reconnue.");
                }
            }
            this.currentFilePath = filePath;
            await this.updateWindowTitle();
            if (typeof showToast === "function") {
                showToast(`📂 Projet ouvert : ${this.basename(filePath)}`);
            }
            return true;
        },

        async openProjectNative() {
            if (!hasTauri() || !window.__TAURI__.dialog) {
                const inp = document.getElementById("importFile");
                if (inp) inp.click();
                return false;
            }
            try {
                const selected = await window.__TAURI__.dialog.open({
                    title: "Ouvrir un projet HappyScenar",
                    multiple: false,
                    filters: [
                        { name: "Projet HappyScenar", extensions: ["happyscenar", "json"] },
                        { name: "Scénario Markdown", extensions: ["md", "markdown", "txt"] }
                    ]
                });
                if (!selected || Array.isArray(selected)) return false;
                return await this.loadFromPath(selected);
            } catch (err) {
                console.error("Erreur ouverture native :", err);
                if (typeof showToast === "function") showToast("⚠️ Impossible d'ouvrir le fichier : " + err.message, 5000);
                return false;
            }
        },

        async saveProjectNative(forceSaveAs = false) {
            if (!hasTauri() || !window.__TAURI__.dialog) {
                if (typeof window.__origExportProjectJSON === "function") {
                    window.__origExportProjectJSON();
                }
                return false;
            }
            if (typeof appState === "undefined" || !appState) return false;
            try {
                let targetPath = (!forceSaveAs && this.currentFilePath) ? this.currentFilePath : null;
                if (!targetPath) {
                    const slug = (appState.title || "mon_scenario")
                        .toLowerCase()
                        .replace(/[^a-z0-9àâäéèêëîïôöùûüç_-]+/gi, "_")
                        .replace(/^_+|_+$/g, "") || "mon_scenario";
                    targetPath = await window.__TAURI__.dialog.save({
                        title: forceSaveAs ? "Enregistrer le projet sous…" : "Enregistrer le projet HappyScenar",
                        defaultPath: `${slug}.happyscenar`,
                        filters: [
                            { name: "Projet HappyScenar", extensions: ["happyscenar", "json"] }
                        ]
                    });
                }
                if (!targetPath) return false;
                const payload = JSON.stringify(appState, null, 2);
                await this.invoke("write_text_file", { path: targetPath, content: payload });
                this.currentFilePath = targetPath;
                if (typeof saveData === "function") saveData();
                await this.updateWindowTitle();
                if (typeof showToast === "function") {
                    showToast(`💾 Enregistré sur disque : ${this.basename(targetPath)}`);
                }
                return true;
            } catch (err) {
                console.error("Erreur sauvegarde native :", err);
                if (typeof showToast === "function") showToast("⚠️ Erreur de sauvegarde : " + err.message, 5000);
                return false;
            }
        },

        async exportTextNative(defaultFilename, content, filters) {
            if (!hasTauri() || !window.__TAURI__.dialog) return false;
            const targetPath = await window.__TAURI__.dialog.save({
                title: "Exporter depuis HappyScenar",
                defaultPath: defaultFilename,
                filters: filters || [{ name: "Texte / Markdown", extensions: ["md", "txt"] }]
            });
            if (!targetPath) return false;
            await this.invoke("write_text_file", { path: targetPath, content: String(content || "") });
            if (typeof showToast === "function") {
                showToast(`📤 Exporté : ${this.basename(targetPath)}`);
            }
            return true;
        }
    };

    window.HJPlatform = HJPlatform;

    function wireDesktopIntegration() {
        if (!hasTauri()) return;
        document.body.classList.add("platform-tauri");

        // Raccourcis clavier natifs Desktop : Ctrl/Cmd+S, Ctrl/Cmd+Shift+S, Ctrl/Cmd+O
        document.addEventListener("keydown", (e) => {
            const mod = e.metaKey || e.ctrlKey;
            if (!mod) return;
            const key = (e.key || "").toLowerCase();
            if (key === "s") {
                e.preventDefault();
                HJPlatform.saveProjectNative(e.shiftKey);
            } else if (key === "o") {
                e.preventDefault();
                HJPlatform.openProjectNative();
            }
        });

        // Surcharge douce d'exportProjectJSON pour ouvrir le dialogue OS natif
        const patchHooks = () => {
            if (typeof window.exportProjectJSON === "function" && !window.__hjTauriExportPatched) {
                window.__hjTauriExportPatched = true;
                window.__origExportProjectJSON = window.exportProjectJSON;
                window.exportProjectJSON = function () {
                    HJPlatform.saveProjectNative(true);
                };
            }
            if (typeof window.saveData === "function" && !window.__hjTauriTitlePatched) {
                window.__hjTauriTitlePatched = true;
                const origSave = window.saveData;
                window.saveData = function () {
                    const r = origSave.apply(this, arguments);
                    HJPlatform.updateWindowTitle();
                    return r;
                };
            }
        };

        // Ouvrir automatiquement un fichier .happyscenar passé par double-clic OS
        const checkStartupFile = async () => {
            patchHooks();
            await HJPlatform.updateWindowTitle();
            try {
                const startPath = await HJPlatform.invoke("get_startup_file");
                if (startPath) {
                    await HJPlatform.loadFromPath(startPath);
                }
            } catch (e) {
                console.warn("Lecture fichier de démarrage Tauri ignorée :", e);
            }
        };

        // Attendre la fin du chargement asynchrone de js/boot.js
        const waitBoot = setInterval(() => {
            if (typeof window.applyImportedState === "function" && typeof window.exportProjectJSON === "function") {
                clearInterval(waitBoot);
                checkStartupFile();
            }
        }, 150);
        setTimeout(() => clearInterval(waitBoot), 12000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", wireDesktopIntegration);
    } else {
        wireDesktopIntegration();
    }
})();
