// HappyScenar — features/assets.js : presse-papiers, compression d'images, drag & drop, Ctrl+V et bibliothèque projet
    function copyTextToClipboard(text, label = "Prompt", btnEl = null) {
        if (!text || !text.trim()) { showToast("Le champ est vide."); return; }
        const onCopied = () => {
            showToast(`📋 ${label} copié !`);
            if (btnEl) {
                const origHtml = btnEl.dataset.origHtml || btnEl.innerHTML;
                btnEl.dataset.origHtml = origHtml;
                btnEl.classList.add('copied');
                btnEl.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Copié !</span>`;
                clearTimeout(btnEl._copyTimer);
                btnEl._copyTimer = setTimeout(() => {
                    btnEl.classList.remove('copied');
                    btnEl.innerHTML = origHtml;
                }, 1500);
            }
        };
        const fallbackCopy = () => {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed; top:0; left:-9999px; width:1px; height:1px; opacity:0; pointer-events:none;';
            document.body.appendChild(ta);
            ta.focus({ preventScroll: true });
            ta.select();
            try { ta.setSelectionRange(0, text.length); } catch (_) {}
            document.execCommand('copy');
            document.body.removeChild(ta);
            onCopied();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onCopied).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
    }

    function compressImageFile(file, maxWidth, callback) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let width = img.width, height = img.height;
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;
                canvas.getContext('2d').drawImage(img, 0, 0, width, height);
                callback(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    // --- DRAG & DROP, CTRL+V ET BIBLIOTHÈQUE PROJET ---
    function makeDropZone(element, onImageReady) {
        if (!element) return;
        element.addEventListener('dragover', (e) => {
            e.preventDefault();
            element.classList.add('drop-zone-active');
        });
        element.addEventListener('dragleave', () => {
            element.classList.remove('drop-zone-active');
        });
        element.addEventListener('drop', (e) => {
            e.preventDefault();
            element.classList.remove('drop-zone-active');

            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const file = e.dataTransfer.files[0];
                if (file.type.startsWith('image/')) {
                    compressImageFile(file, 640, onImageReady);
                }
                return;
            }

            const htmlData = e.dataTransfer.getData('text/html');
            if (htmlData) {
                const match = htmlData.match(/src=["']([^"']+)["']/);
                if (match && match[1]) {
                    onImageReady(match[1]);
                    return;
                }
            }
            const urlData = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
            if (urlData && urlData.startsWith('http')) {
                onImageReady(urlData.trim());
            }
        });
    }

    document.addEventListener('paste', (e) => {
        if (!e.clipboardData || !e.clipboardData.items) return;
        for (const item of e.clipboardData.items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                compressImageFile(file, 640, (dataUrl) => {
                    if (currentAssetTarget) {
                        applyPickedAsset(dataUrl);
                        closeAssetPicker();
                    } else if (!document.getElementById('viewCharacters').classList.contains('hidden')) {
                        updateCharacterField('image', dataUrl);
                        showToast("📋 Portrait collé depuis le presse-papiers !");
                    } else if (!document.getElementById('viewMoodboard').classList.contains('hidden')) {
                        if (!appState.moodboard) appState.moodboard = [];
                        appState.moodboard.push({ id: createUID(), image: dataUrl, caption: "Image collée", prompt: "", palette: [] });
                        saveData();
                        renderMoodboard();
                        showToast("📋 Image collée dans le Moodboard !");
                    } else if (!document.getElementById('viewStructure').classList.contains('hidden')) {
                        const stepScenes = appState.scenes[appState.currentStepId] || [];
                        if (stepScenes.length > 0) {
                            stepScenes[stepScenes.length - 1].image = dataUrl;
                            saveData();
                            renderScenes();
                            showToast("📋 Image collée dans la dernière scène de l'étape !");
                        } else {
                            showToast("Créez d'abord une scène pour y coller une image.");
                        }
                    }
                });
                break;
            }
        }
    });

    function openAssetPicker(targetType, targetId) {
        currentAssetTarget = { type: targetType, id: targetId };
        const allImages = new Set();

        (appState.moodboard || []).forEach(m => { if (m.image) allImages.add(m.image); });
        (appState.characters || []).forEach(c => { if (c.image) allImages.add(c.image); });
        (appState.locations || []).forEach(l => { if (l.image) allImages.add(l.image); });
        (appState.items || []).forEach(it => { if (it.image) allImages.add(it.image); });
        (appState.canonFacts || []).forEach(f => { if (f.image) allImages.add(f.image); });
        Object.values(appState.scenes || {}).forEach(list => {
            list.forEach(s => { if (s.image) allImages.add(s.image); });
        });

        const grid = document.getElementById('assetPickerGrid');
        if (allImages.size === 0) {
            grid.innerHTML = `<p style="color:var(--text-muted); grid-column:1/-1;">Aucune image dans le projet. Faites un <strong>Ctrl+V</strong> pour coller une capture d'écran !</p>`;
        } else {
            grid.innerHTML = Array.from(allImages).map(src =>
                `<img src="${safeImageAttr(src)}" class="asset-thumb" onclick="applyPickedAsset(this.src); closeAssetPicker();">`
            ).join('');
        }
        document.getElementById('assetPickerModal').classList.remove('hidden');
    }

    function closeAssetPicker() {
        document.getElementById('assetPickerModal').classList.add('hidden');
        currentAssetTarget = null;
    }

    function applyPickedAsset(imageSrc) {
        if (!currentAssetTarget) return;
        if (currentAssetTarget.type === 'character') {
            updateCharacterField('image', imageSrc);
            showToast("🎭 Portrait mis à jour !");
        } else if (currentAssetTarget.type === 'location') {
            updateLocationField('image', imageSrc);
            showToast("📍 Visuel du lieu mis à jour !");
        } else if (currentAssetTarget.type === 'item') {
            updateItemField('image', imageSrc);
            renderItemEditor();
            showToast("🎒 Image de l'objet mise à jour !");
        } else if (currentAssetTarget.type === 'fact') {
            updateCanonFactField('image', imageSrc);
            renderFactEditor();
            showToast("📜 Image du fait canonique mise à jour !");
        } else if (currentAssetTarget.type === 'still_studio') {
            setStillStudioImage(imageSrc);
            showToast("🖼️ Image fixe chargée dans le Studio !");
        } else if (currentAssetTarget.type === 'scene') {
            const scene = (appState.scenes[appState.currentStepId] || []).find(s => s.id === currentAssetTarget.id);
            if (scene) {
                scene.image = imageSrc;
                saveData();
                renderScenes();
                showToast("🎬 Visuel de scène mis à jour !");
            }
        }
    }
