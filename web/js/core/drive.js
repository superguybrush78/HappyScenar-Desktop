// HappyScenar — core/drive.js : intégration Google Drive (connexion OAuth, sauvegarde/ouverture de fichiers .md)
    // =========================================================================
    // INTÉGRATION GOOGLE DRIVE (SAUVEGARDER & OUVRIR UN FICHIER .MD)
    // =========================================================================
    let googleAccessToken = null;
    let googleTokenClient = null;
    let activeDriveFileId = localStorage.getItem('hj_active_drive_file_id') || null;
    let activeDriveFileName = localStorage.getItem('hj_active_drive_file_name') || null;

    function updateDriveStatusUI() {
        const dot = document.getElementById('driveDot');
        const statusEl = document.getElementById('driveAuthStatus');
        const actionsSec = document.getElementById('driveActionsSection');
        const fileLabel = document.getElementById('currentDriveFileLabel');

        if (googleAccessToken) {
            if (dot) dot.classList.add('connected');
            if (statusEl) {
                statusEl.textContent = "Statut : ✅ Connecté à Google Drive";
                statusEl.style.color = "#34d399";
            }
            if (actionsSec) actionsSec.classList.remove('hidden');
        } else {
            if (dot) dot.classList.remove('connected');
            if (statusEl) {
                statusEl.textContent = "Statut : Non connecté";
                statusEl.style.color = "var(--text-muted)";
            }
            if (actionsSec) actionsSec.classList.add('hidden');
        }

        if (fileLabel) {
            fileLabel.textContent = activeDriveFileId
                ? `Fichier lié : ${activeDriveFileName || 'document.md'} (sera mis à jour)`
                : "Aucun fichier Drive lié : un nouveau fichier .md sera créé";
        }
    }

    function openDriveModal() {
        const savedClientId = localStorage.getItem('hj_google_client_id') || '';
        document.getElementById('googleClientIdInput').value = savedClientId;
        updateDriveStatusUI();
        document.getElementById('driveModal').classList.remove('hidden');
        loadGoogleIdentityScript();   // préchargé ici pour que le clic « Connecter » reste un geste utilisateur direct
        if (googleAccessToken) listDriveMarkdownFiles();
    }

    function closeDriveModal() {
        document.getElementById('driveModal').classList.add('hidden');
    }

    function toggleDriveHelp() {
        document.getElementById('driveHelpBox').classList.toggle('hidden');
    }

    let gsiPromise = null;
    function loadGoogleIdentityScript() {
        if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve(true);
        if (gsiPromise) return gsiPromise;
        gsiPromise = new Promise(resolve => {
            const el = document.createElement('script');
            el.src = 'https://accounts.google.com/gsi/client';
            el.async = true;
            el.onload = () => resolve(true);
            el.onerror = () => { gsiPromise = null; resolve(false); };
            document.head.appendChild(el);
        });
        return gsiPromise;
    }

    function connectGoogleDrive() {
        const clientId = document.getElementById('googleClientIdInput').value.trim();
        if (!clientId) {
            showToast("⚠️ Renseignez votre Client ID OAuth 2.0 Google.");
            return;
        }
        localStorage.setItem('hj_google_client_id', clientId);

        if (typeof google === 'undefined' || !google.accounts || !google.accounts.oauth2) {
            showToast("Le script Google Identity Services n'a pas encore fini de charger ou vous êtes hors-ligne. Vérifiez votre connexion Internet.", 6500);
            return;
        }

        googleTokenClient = google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'https://www.googleapis.com/auth/drive.file',
            callback: (tokenResponse) => {
                if (tokenResponse && tokenResponse.access_token) {
                    googleAccessToken = tokenResponse.access_token;
                    updateDriveStatusUI();
                    showToast("✅ Connecté à Google Drive !");
                    listDriveMarkdownFiles();
                }
            }
        });
        googleTokenClient.requestAccessToken({ prompt: 'consent' });
    }

    async function saveMarkdownToDrive(forceNewCopy = false) {
        if (!googleAccessToken) {
            showToast("Connectez d'abord Google Drive.");
            return;
        }

        const mdContent = buildMarkdownContent();
        const fileName = `${appState.title.toLowerCase().replace(/\s+/g, '_')}_bible_et_prompts.md`;
        const isUpdate = Boolean(activeDriveFileId && !forceNewCopy);

        showToast(isUpdate ? "☁️ Mise à jour du .md sur Drive..." : "☁️ Création du .md sur Drive...");

        try {
            const metadata = {
                name: fileName,
                mimeType: 'text/markdown'
            };

            const boundary = '-------314159265358979323846';
            const delimiter = "\r\n--" + boundary + "\r\n";
            const closeDelim = "\r\n--" + boundary + "--";

            const multipartBody =
                delimiter +
                'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
                JSON.stringify(metadata) +
                delimiter +
                'Content-Type: text/markdown; charset=UTF-8\r\n\r\n' +
                mdContent +
                closeDelim;

            const endpoint = isUpdate
                ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(activeDriveFileId)}?uploadType=multipart`
                : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

            const res = await fetch(endpoint, {
                method: isUpdate ? 'PATCH' : 'POST',
                headers: {
                    'Authorization': `Bearer ${googleAccessToken}`,
                    'Content-Type': `multipart/related; boundary="${boundary}"`
                },
                body: multipartBody
            });

            if (!res.ok) throw new Error("Erreur API Google Drive");
            const data = await res.json();

            activeDriveFileId = data.id;
            activeDriveFileName = data.name || fileName;
            localStorage.setItem('hj_active_drive_file_id', activeDriveFileId);
            localStorage.setItem('hj_active_drive_file_name', activeDriveFileName);
            updateDriveStatusUI();
            listDriveMarkdownFiles();
            showToast(`✅ Sauvegardé sur Drive : ${activeDriveFileName}`);
        } catch (err) {
            console.error(err);
            showToast("Erreur lors de la sauvegarde sur Google Drive. Le jeton a peut-être expiré : reconnectez Drive.", 6500);
        }
    }

    async function listDriveMarkdownFiles() {
        if (!googleAccessToken) return;
        const listDiv = document.getElementById('driveFilesList');
        listDiv.innerHTML = `<p style="color:var(--text-muted); font-size:0.84rem;">Chargement des fichiers .md...</p>`;

        try {
            const q = encodeURIComponent("trashed = false and (mimeType = 'text/markdown' or name contains '.md')");
            const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=25`, {
                headers: { 'Authorization': `Bearer ${googleAccessToken}` }
            });
            if (!res.ok) throw new Error("Erreur liste Drive");
            const data = await res.json();
            const files = data.files || [];

            if (files.length === 0) {
                listDiv.innerHTML = `<p style="color:var(--text-muted); font-size:0.84rem;">Aucun fichier .md créé par l'application sur Drive pour le moment.</p>`;
                return;
            }

            listDiv.innerHTML = files.map(f => {
                const isLinked = f.id === activeDriveFileId;
                const dateStr = new Date(f.modifiedTime).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
                return `
                <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-dark); border:1px solid ${isLinked ? '#34d399' : 'var(--border)'}; padding:8px 12px; border-radius:6px; margin-bottom:6px;">
                    <div>
                        <strong style="font-size:0.88rem; color:var(--text-main);">📝 ${escapeHtml(f.name)}</strong>
                        <div style="font-size:0.74rem; color:var(--text-muted);">Modifié le ${dateStr} ${isLinked ? '• (Lié)' : ''}</div>
                    </div>
                    <button class="btn-mini" style="border-color:#34d399; color:#34d399;" onclick="openMarkdownFromDrive(${jsArg(f.id)}, ${jsArg(f.name)})">⬇️ Ouvrir</button>
                </div>`;
            }).join('');
        } catch (err) {
            listDiv.innerHTML = `<p style="color:var(--danger); font-size:0.84rem;">Impossible de lister les fichiers Drive.</p>`;
        }
    }

    async function openMarkdownFromDrive(fileId, fileName) {
        if (!googleAccessToken) return;
        showToast("⬇️ Téléchargement depuis Google Drive...");
        try {
            const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`, {
                headers: { 'Authorization': `Bearer ${googleAccessToken}` }
            });
            if (!res.ok) throw new Error("Erreur téléchargement Drive");
            const mdText = await res.text();
            const parsedState = parseMarkdownToState(mdText, fileName);

            activeDriveFileId = fileId;
            activeDriveFileName = fileName;
            localStorage.setItem('hj_active_drive_file_id', activeDriveFileId);
            localStorage.setItem('hj_active_drive_file_name', activeDriveFileName);

            applyImportedState(parsedState);
            updateDriveStatusUI();
            closeDriveModal();
            showToast(`📝 Ouvert depuis Drive : ${fileName}`);
        } catch (err) {
            console.error(err);
            showToast("Impossible d'ouvrir ce fichier depuis Google Drive.", 6500);
        }
    }

