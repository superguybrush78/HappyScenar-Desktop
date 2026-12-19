// HappyScenar — production/avatars.js : avatars importés prioritaires, remplacement par lot, synchro archétype & avatars par défaut (ex-12 §3-5)
    // =========================================================================
    // V93 — MODULE 3 : AVATARS IMPORTÉS PRIORITAIRES + REMPLACEMENT PAR LOT
    // =========================================================================
    (function () {
        function notify(msg) {
            if (typeof showToast === "function") showToast(msg);
        }

        function normalizeName(str) {
            return String(str || "")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "");
        }

        function hasValidImage(img) {
            return typeof img === "string" && img.trim().length > 20;
        }

        function loadAndResizeImage(file, maxSide = 512) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = (e) => {
                    const rawUrl = e.target.result;
                    if (file.type === "image/svg+xml") {
                        resolve(rawUrl);
                        return;
                    }
                    const img = new Image();
                    img.onerror = () => resolve(rawUrl);
                    img.onload = () => {
                        try {
                            let w = img.naturalWidth || img.width;
                            let h = img.naturalHeight || img.height;
                            if (w > maxSide || h > maxSide) {
                                const ratio = Math.min(maxSide / w, maxSide / h);
                                w = Math.round(w * ratio);
                                h = Math.round(h * ratio);
                            }
                            const canvas = document.createElement("canvas");
                            canvas.width = w;
                            canvas.height = h;
                            const ctx = canvas.getContext("2d");
                            ctx.drawImage(img, 0, 0, w, h);
                            const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
                            resolve(canvas.toDataURL(outMime, 0.88));
                        } catch (_) {
                            resolve(rawUrl);
                        }
                    };
                    img.src = rawUrl;
                };
                reader.readAsDataURL(file);
            });
        }

        function buildSpConfigFromAppearance(c, idx) {
            const base = (typeof inferSpStateFromCharacter === "function")
                ? inferSpStateFromCharacter(c)
                : (typeof getArchetypeSpConfig === "function"
                    ? { ...getArchetypeSpConfig(c.archetype || "Allié", idx) }
                    : {});

            const txt = `${c.name || ""} ${c.appearance || ""} ${c.imagePrompt || ""}`
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "");

            if (/platine|blanc argente|cheveux blancs|argente/.test(txt)) base.hairColor = "#e5e7eb";
            else if (/blond|dore/.test(txt)) base.hairColor = "#eab308";
            else if (/roux|rousse|cuivre/.test(txt)) base.hairColor = "#c2410c";
            else if (/grisonnant|poivre et sel|gris/.test(txt)) base.hairColor = "#6b7280";
            else if (/cheveux noirs|brun|boucles sombres/.test(txt)) base.hairColor = "#1f2937";

            if (/longs cheveux|tresse|reine|jeune femme|femme/.test(txt)) base.hair = "long";
            else if (/boucle/.test(txt)) base.hair = "curly";

            if (/barbe epaisse|barbe/.test(txt)) base.facial = "beard";
            else if (/barbichette|bouc/.test(txt)) base.facial = "goatee";
            else if (/jeune femme|reine|femme/.test(txt)) base.facial = "none";

            if (/couronne/.test(txt)) { base.hat = "crown"; base.hatColor = "#eab308"; }

            if (/robe/.test(txt)) base.outfit = "robe";
            else if (/fourrure|manteau|cape/.test(txt)) base.outfit = "cloak";
            else if (/cuir|armure|pourpoint|veste/.test(txt)) base.outfit = "jacket";

            if (/cramoisi|rouge|carmin/.test(txt)) {
                base.outfitColor = "#991b1b";
                base.outfitAccent = "#f59e0b";
            } else if (/cape noire|manteau noir|garde de nuit/.test(txt)) {
                base.outfitColor = "#111827";
                base.outfitAccent = "#475569";
            } else if (/fourrure sombre|cuir use|sombre/.test(txt)) {
                base.outfitColor = "#27272a";
                base.outfitAccent = "#78716c";
            } else if (/or|dore/.test(txt)) {
                base.outfitColor = "#78350f";
                base.outfitAccent = "#facc15";
            }

            if (/sourire glace|calculateur|ruse|ironie/.test(txt)) base.mouth = "smirk";
            else if (/grave|serieux|fatigue|determine/.test(txt)) base.mouth = "serious";

            return base;
        }

        function refreshAllViews() {
            if (typeof saveData === "function") saveData();
            if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
            if (typeof renderCharacterEditor === "function") renderCharacterEditor();
            if (typeof renderLocationsSidebar === "function") renderLocationsSidebar();
            if (typeof renderScenes === "function") renderScenes();
            if (typeof renderWsBinder === "function") renderWsBinder();
        }

        // Une photo importée (PNG/JPG/WebP/URL) ou un vrai avatar SP-Studio (320x320) est conservé ;
        // en revanche, un champ vide ou un ancien médaillon SVG générique (120x120) est remplacé par SP-Studio.
        window.isPlaceholderSvgImage = function (img) {
            if (!hasValidImage(img)) return true;
            const s = String(img).trim();
            if (!s.startsWith("data:image/svg+xml")) return false;
            if (s.includes("320%20320") || s.includes("320 320")) return false;
            return true;
        };

        if (typeof window.applyImportedState === "function" && !window.__v93ImportPatched) {
            window.__v93ImportPatched = true;
            const origApply = window.applyImportedState;

            window.applyImportedState = function (importedData) {
                const preservedChars = new Map();
                const preservedLocs = new Map();
                const preservedScenes = new Map();

                if (importedData && typeof importedData === "object") {
                    (importedData.characters || []).forEach(c => {
                        // V146 : ne préserver que les vraies photos/illustrations (PNG/JPG/WebP/URL),
                        // les SVG génériques ou absents passent systématiquement en base SP-Studio Pro
                        const isRealPhoto = c && hasValidImage(c.image) && !String(c.image).trim().startsWith("data:image/svg+xml");
                        if (isRealPhoto && c.id !== undefined) {
                            preservedChars.set(String(c.id), c.image);
                        }
                    });
                    (importedData.locations || []).forEach(l => {
                        if (l && hasValidImage(l.image) && l.id !== undefined) {
                            preservedLocs.set(String(l.id), l.image);
                        }
                    });
                    if (importedData.scenes && typeof importedData.scenes === "object") {
                        Object.values(importedData.scenes).forEach(list => {
                            if (!Array.isArray(list)) return;
                            list.forEach(sc => {
                                if (sc && hasValidImage(sc.image) && sc.id !== undefined) {
                                    preservedScenes.set(String(sc.id), sc.image);
                                }
                            });
                        });
                    }
                }

                const res = origApply.apply(this, arguments);

                if (typeof appState !== "undefined" && appState) {
                    let restoredCount = 0;
                    let smartCount = 0;

                    if (typeof ensureSpStudioBaselineForAllCharacters === "function") {
                        smartCount = ensureSpStudioBaselineForAllCharacters(appState, false);
                    }

                    (appState.characters || []).forEach((c) => {
                        const img = preservedChars.get(String(c.id));
                        if (img) {
                            c.image = img;
                            c.avatarSource = "upload";
                            restoredCount++;
                        }
                    });

                    (appState.locations || []).forEach(l => {
                        const img = preservedLocs.get(String(l.id));
                        if (img) l.image = img;
                    });

                    if (appState.scenes && typeof appState.scenes === "object") {
                        Object.values(appState.scenes).forEach(list => {
                            if (!Array.isArray(list)) return;
                            list.forEach(sc => {
                                const img = preservedScenes.get(String(sc.id));
                                if (img) sc.image = img;
                            });
                        });
                    }

                    refreshAllViews();
                    if (typeof saveData === "function") saveData();
                    if (restoredCount > 0 && smartCount > 0) {
                        notify(`🎨 ${smartCount} avatar(s) SP-Studio Pro créés + ${restoredCount} photo(s) conservée(s) !`);
                    } else if (restoredCount > 0) {
                        notify(`🖼️ ${restoredCount} photo(s) importée(s) conservée(s) (base SP-Studio prête en secours) !`);
                    } else if (smartCount > 0) {
                        notify(`🎨 ${smartCount} personnage(s) équipés en SP-Studio Pro !`);
                    }
                }
                return res;
            };
        }

        // Bouton d'importation par lot dans Bible -> Personnages
        async function handleBatchAvatarImport(event) {
            const files = Array.from((event.target && event.target.files) || []);
            event.target.value = "";
            if (!files.length) return;
            if (typeof appState === "undefined" || !Array.isArray(appState.characters) || !appState.characters.length) {
                notify("Créez d'abord au moins un personnage dans la Bible.");
                return;
            }
            const chars = appState.characters;
            const usedIds = new Set();
            const unmatched = [];
            let updated = 0;

            for (const file of files) {
                const base = normalizeName(file.name.replace(/\.[^.]+$/, ""));
                const match = chars.find(c => {
                    if (usedIds.has(c.id)) return false;
                    const cn = normalizeName(c.name);
                    return cn && (base === cn || base.includes(cn) || cn.includes(base));
                });
                if (match) {
                    match.image = await loadAndResizeImage(file);
                    usedIds.add(match.id);
                    updated++;
                } else {
                    unmatched.push(file);
                }
            }

            const remaining = chars.filter(c => !usedIds.has(c.id));
            for (let i = 0; i < unmatched.length && i < remaining.length; i++) {
                remaining[i].image = await loadAndResizeImage(unmatched[i]);
                usedIds.add(remaining[i].id);
                updated++;
            }

            if (updated > 0) {
                refreshAllViews();
                notify(`🖼️ ${updated} portrait(s) remplacé(s) par vos images !`);
            }
        }

        function injectBatchButton() {
            const container = document.getElementById("bibleCharsSidebarControls");
            if (!container || document.getElementById("btnV93BatchImportAvatars")) return;

            const input = document.createElement("input");
            input.type = "file";
            input.id = "v93BatchAvatarInput";
            input.accept = "image/*";
            input.multiple = true;
            input.style.display = "none";
            input.onchange = handleBatchAvatarImport;
            document.body.appendChild(input);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "btnV93BatchImportAvatars";
            btn.className = "btn btn-secondary";
            btn.style.width = "100%";
            btn.style.marginBottom = "10px";
            btn.style.borderColor = "#10b981";
            btn.style.color = "#6ee7b7";
            btn.textContent = "📁 Remplacer avatars (lot)";
            btn.onclick = () => input.click();

            const listEl = document.getElementById("charactersSidebarList");
            container.insertBefore(btn, listEl || null);
        }

        injectBatchButton();
    })();


    // =========================================================================
    // V94 : SYNCHRO AUTO DE L'AVATAR AU CHANGEMENT D'ARCHÉTYPE
    // =========================================================================
    (function () {
        if (typeof window.createNewCharacter === "function" && !window.__v94CreatePatched) {
            window.__v94CreatePatched = true;
            const origCreate = window.createNewCharacter;
            window.createNewCharacter = function () {
                const res = origCreate.apply(this, arguments);
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;
                if (char) {
                    char.avatarSource = "archetype";
                    char.spStudioConfig = getArchetypeSpConfig(char.archetype || "Allié");
                    char.image = getArchetypeAvatarSVG(char.archetype || "Allié");
                    if (typeof saveData === "function") saveData();
                    if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                    if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                }
                return res;
            };
        }

        if (typeof window.updateCharacterField === "function" && !window.__v94UpdatePatched) {
            window.__v94UpdatePatched = true;
            const origUpdate = window.updateCharacterField;
            window.updateCharacterField = function (field, value) {
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;

                if (char && field === "image") {
                    const s = String(value || "").trim();
                    if (s && !s.startsWith("data:image/svg+xml")) {
                        char.avatarSource = "photo";
                    }
                }

                const res = origUpdate.apply(this, arguments);

                if (char && field === "archetype") {
                    const isCustomPhoto = char.avatarSource === "photo"
                        || (typeof char.image === "string" && char.image.trim().length > 20 && !char.image.trim().startsWith("data:image/svg+xml"));
                    const isManualSp = char.avatarSource === "custom_sp";

                    if (!isCustomPhoto && !isManualSp) {
                        const cfg = getArchetypeSpConfig(value);
                        char.spStudioConfig = cfg;
                        char.image = getArchetypeAvatarSVG(value);
                        char.avatarSource = "archetype";
                        if (typeof saveData === "function") saveData();
                        if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                        if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                        if (typeof renderScenes === "function") renderScenes();
                    }
                }
                return res;
            };
        }

        // Marquer les modifications manuelles dans SP-Studio pour ne pas les écraser ensuite
        if (typeof window.applySpStudioToCurrent === "function" && !window.__v94SpPatched) {
            window.__v94SpPatched = true;
            const origSpApply = window.applySpStudioToCurrent;
            window.applySpStudioToCurrent = function () {
                const res = origSpApply.apply(this, arguments);
                const char = (appState && appState.characters)
                    ? appState.characters.find(c => c.id === appState.selectedCharId)
                    : null;
                if (char) {
                    char.avatarSource = "custom_sp";
                    if (typeof saveData === "function") saveData();
                }
                return res;
            };
        }
    })();


    // =========================================================================
    // V95 : AVATARS SP-STUDIO PAR DÉFAUT SUR TOUS LES PERSONNAGES (DÉMARRAGE & CRÉATION)
    // =========================================================================
    (function () {
        function isSpStudioAvatar(src) {
            if (typeof src !== "string") return false;
            const s = src.trim();
            return s.startsWith("data:image/svg+xml") && (s.includes("320%20320") || s.includes("320 320"));
        }

        function isCustomNonSvgImage(src) {
            if (typeof src !== "string") return false;
            const s = src.trim();
            return s.length > 20 && !s.startsWith("data:image/svg+xml");
        }

        function ensureAllCharactersHaveSpStudio(state) {
            if (!state || !Array.isArray(state.characters)) return false;
            let changed = false;
            state.characters.forEach((c, idx) => {
                if (!c || typeof c !== "object") return;
                // Conserver intactes les vraies photos/illustrations importées (PNG, JPG, WebP, URL)
                if (isCustomNonSvgImage(c.image)) return;

                const arch = c.archetype || (idx === 0 ? "Héros" : "Allié");
                // Si l'image est vide ou est un ancien médaillon générique (non SP-Studio 320x320), générer SP-Studio
                if (!isSpStudioAvatar(c.image)) {
                    const cfg = c.spStudioConfig
                        ? Object.assign({}, SP_DEFAULT_STATE, c.spStudioConfig)
                        : (typeof inferSpStateFromCharacter === "function" && (c.appearance || c.charStudioConfig)
                            ? inferSpStateFromCharacter(c)
                            : getArchetypeSpConfig(arch));
                    c.spStudioConfig = cfg;
                    if (typeof buildSpStudioSVG === "function") {
                        c.image = buildSpStudioSVG(cfg);
                        if (!c.avatarSource) c.avatarSource = "archetype";
                        changed = true;
                    }
                } else if (!c.spStudioConfig && typeof getArchetypeSpConfig === "function") {
                    c.spStudioConfig = getArchetypeSpConfig(arch);
                    changed = true;
                }
            });
            return changed;
        }

        // Exécuter immédiatement au démarrage (y compris sur un projet déjà présent en mémoire)
        if (typeof appState === "object" && appState) {
            const changedV146 = (typeof ensureSpStudioBaselineForAllCharacters === "function")
                ? ensureSpStudioBaselineForAllCharacters(appState, false) > 0
                : ensureAllCharactersHaveSpStudio(appState);
            if (changedV146) {
                if (typeof saveData === "function") saveData();
                if (typeof renderCharactersSidebar === "function") renderCharactersSidebar();
                if (typeof renderCharacterEditor === "function") renderCharacterEditor();
                if (typeof renderScenes === "function") renderScenes();
                if (typeof renderWsBinder === "function") renderWsBinder();
            }
        }
    })();


