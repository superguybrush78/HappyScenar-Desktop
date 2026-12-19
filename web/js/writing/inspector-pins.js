// HappyScenar — writing/inspector-pins.js : inspecteur Scrivener, character peek & épingles PureRef (ex-07 §7)
    // ---------- VOLET DROIT : INSPECTEUR SCRIVENER + ÉPINGLE PUREREF ----------
    function renderWsInspector() {
        const body = document.getElementById('wsInspectorBody');
        if (!body) return;
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        const inspEl = document.getElementById('wsInspector');
        if (inspEl) inspEl.classList.toggle('is-empty', !sc);   // v91 : replié tant qu'aucune scène n'est choisie
        if (!sc) {
            body.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:10px 4px;">Sélectionnez ou créez une scène pour éditer ses détails (Enjeu, Son, Musique, Durée, Visuel PureRef).</div>`;
            return;
        }
        const mTitle = (sc.music && sc.music.title) ? sc.music.title : '';
        body.innerHTML = `
            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>🖼️ Visuel & PureRef</span>
                    <button type="button" class="btn-mini" style="border-color:var(--ai-cyan); color:#a5f3fc;" onclick="openPureRefPin()" title="Épingler une image de référence flottante pendant l'écriture">📌 Épingler</button>
                </div>
                <div class="ws-insp-thumb-box" onclick="appState.currentStepId=${wsActiveStepId}; openAssetPicker('scene', ${sc.id})" title="Cliquer pour choisir une image du projet">
                    ${((typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image) ? `<img src="${safeImageAttr(typeof getSceneEffectiveImage === 'function' ? getSceneEffectiveImage(sc) : sc.image)}" alt="">` : `<span style="font-size:0.75rem; color:var(--text-muted); text-align:center; padding:8px;">Cliquer pour lier une image<br>(ou épingler le Moodboard)</span>`)}
                </div>
                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" class="btn-mini" style="flex:1;" onclick="appState.currentStepId=${wsActiveStepId}; openShot3DStudio(${sc.id})">🎥 Studio 3D</button>
                    <button type="button" class="btn-mini" style="flex:1; border-color:var(--accent); color:#fde68a;" onclick="regenerateSceneAutoVisual(${sc.id}, ${wsActiveStepId})" title="Composer automatiquement le plan 16:9 (Décor + Personnages)">🎬 Auto-Plan</button>
                    <button type="button" class="btn-mini" style="flex:1;" onclick="appState.currentStepId=${wsActiveStepId}; openDialogueStudio(${sc.id})">💬 Dialogues</button>
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🎯 Dramaturgie &amp; Classement</span></div>
                <div>
                    <label>📌 Étape du Voyage du Héros</label>
                    <select onchange="wsMoveActiveSceneToStep(parseInt(this.value, 10))">
                        <option value="0" ${wsActiveStepId === 0 ? 'selected' : ''}>📥 Non classé (Brouillon)</option>
                        ${HERO_STEPS.map(s => `<option value="${s.id}" ${wsActiveStepId === s.id ? 'selected' : ''}>${s.id}. ${s.title.replace(/^\d+\.\s*/, '')}</option>`).join('')}
                    </select>
                </div>
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:3px;">
                        <label style="margin:0;">📍 Lieu (Bible)</label>
                        <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:var(--ai-cyan); color:#a5f3fc;" onclick="wsSaveCurrentHeadingAsLocation()" title="Cataloguer l'intitulé de cette scène comme un lieu réutilisable">+ Cataloguer</button>
                    </div>
                    <select onchange="wsLinkSceneLocation(this.value ? parseInt(this.value, 10) : null)">
                        <option value="">— Lieu libre (non catalogué) —</option>
                        ${(appState.locations || []).map(l => `<option value="${l.id}" ${sc.locationId === l.id ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('')}
                    </select>
                    ${(() => {
                        if (!sc.locationId) return `<div style="font-size:0.71rem; color:var(--text-muted); margin-top:4px;">Aucune fiche Lieu liée — utilisez <strong>+ Cataloguer</strong> ou choisissez un lieu ci-dessus.</div>`;
                        const linkedLoc = (appState.locations || []).find(l => l.id === sc.locationId);
                        if (!linkedLoc) return '';
                        const countOther = (typeof getScenesForLocation === 'function') ? Math.max(0, getScenesForLocation(linkedLoc.id).length - 1) : 0;
                        return `<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:5px; padding:5px 7px; border-radius:6px; background:rgba(6,182,212,0.09); border:1px solid rgba(6,182,212,0.35); font-size:0.72rem; color:#a5f3fc;">
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">📍 <strong>${escapeHtml(linkedLoc.name)}</strong>${countOther > 0 ? ` • +${countOther} autre${countOther > 1 ? 's' : ''} scène${countOther > 1 ? 's' : ''}` : ''}</span>
                            <button type="button" class="btn-mini" style="padding:2px 6px; font-size:0.68rem; border-color:var(--ai-cyan); color:#a5f3fc; flex-shrink:0;" onclick="appState.selectedLocId=${linkedLoc.id}; switchView('characters'); if(typeof setBibleSection==='function') setBibleSection('locations');" title="Ouvrir la fiche de ce lieu dans la Bible">Fiche ↗</button>
                        </div>`;
                    })()}
                </div>
                <div>
                    <label>Enjeu / Conflit de la scène</label>
                    <textarea rows="2" placeholder="Que risque le héros dans cette scène ?" oninput="wsUpdateInspField('conflict', this.value)">${escapeHtml(sc.conflict || '')}</textarea>
                </div>
                <div>
                    <label>🔗 Lien vers la scène suivante (DONC / MAIS)</label>
                    <select onchange="wsUpdateInspField('linkType', this.value)">
                        <option value="" ${!sc.linkType ? 'selected' : ''}>— Non défini —</option>
                        <option value="donc" ${sc.linkType === 'donc' ? 'selected' : ''}>🔗 DONC (conséquence directe)</option>
                        <option value="mais" ${sc.linkType === 'mais' ? 'selected' : ''}>⚡ MAIS (obstacle / retournement)</option>
                        <option value="etpuis" ${sc.linkType === 'etpuis' ? 'selected' : ''}>⚠️ ET PUIS (lien faible à renforcer)</option>
                    </select>
                </div>
                <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <label style="margin:0;">⏱️ Durée estimée (sec)</label>
                    <input type="number" min="0" max="600" value="${sc.durationSec || 0}" style="width:74px !important; text-align:right;" oninput="wsUpdateInspField('durationSec', parseInt(this.value,10) || 0)">
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🔊 Son & Musique</span></div>
                <div>
                    <label>Ambiance sonore / Foley</label>
                    <textarea rows="2" placeholder="Pluie, pas dans les graviers, rumeur..." oninput="wsUpdateInspField('soundAmbience', this.value)">${escapeHtml(sc.soundAmbience || '')}</textarea>
                </div>
                <div>
                    <label>🎵 Note / Thème musical</label>
                    <input type="text" placeholder="Ex : Piano mélancolique, cordes tendues..." value="${escapeHtml(mTitle)}" oninput="wsUpdateInspMusicTitle(this.value)">
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title"><span>🎭 Personnages (Obsidian)</span></div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${appState.characters.map(c => {
                        const sel = (sc.characterIds || []).includes(c.id);
                        return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem;" onclick="wsToggleInspChar(${c.id})">
                            ${c.image ? `<img src="${c.image}" class="avatar-xs" style="border-radius:50%;">` : ''}
                            ${escapeHtml(c.name.split(' ')[0])}
                            <span onclick="event.stopPropagation(); openWsCharPeek(${c.id});" title="Ouvrir la fiche rapide" style="margin-left:2px; opacity:0.8;">👁️</span>
                        </span>`;
                    }).join('')}
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>🎒 Objets / Artefacts</span>
                    <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:#f59e0b; color:#fde68a;" onclick="openItemStudioModal()" title="Créer un nouvel objet/artefact">+ Objet</button>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(appState.items || []).length === 0
                        ? `<span style="font-size:0.74rem; color:var(--text-muted); font-style:italic;">Aucun objet dans la Bible.</span>`
                        : (appState.items || []).map(it => {
                            const sel = (sc.itemIds || []).includes(it.id);
                            const thumb = it.image || (typeof buildItemStudioCardSVG === 'function' ? buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b') : '');
                            return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem; ${sel ? 'border-color:#f59e0b; background:rgba(245,158,11,0.2); color:#fde68a;' : ''}" onclick="wsToggleInspItem(${it.id})" title="${escapeHtml(it.name)} (${escapeHtml(it.category || 'Objet')})">
                                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '🎒'}
                                ${escapeHtml(it.name.split('(')[0].trim().slice(0, 20))}
                                <span onclick="event.stopPropagation(); jumpToBibleItem(${it.id});" title="Ouvrir la fiche Objet" style="margin-left:2px; opacity:0.8;">👁️</span>
                            </span>`;
                        }).join('')
                    }
                </div>
            </div>

            <div class="ws-insp-card">
                <div class="ws-insp-title">
                    <span>📜 Faits Canoniques</span>
                    <button type="button" class="btn-mini" style="padding:1px 6px; font-size:0.68rem; border-color:#a855f7; color:#e9d5ff;" onclick="openFactStudioModal()" title="Créer un nouveau fait canonique">+ Fait</button>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                    ${(appState.canonFacts || []).length === 0
                        ? `<span style="font-size:0.74rem; color:var(--text-muted); font-style:italic;">Aucun fait canonique dans la Bible.</span>`
                        : (appState.canonFacts || []).map(f => {
                            const sel = (sc.factIds || []).includes(f.id);
                            const thumb = f.image || (typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi') : '');
                            return `<span class="char-pill ${sel ? 'selected' : ''}" style="padding:3px 7px; font-size:0.74rem; ${sel ? 'border-color:#a855f7; background:rgba(168,85,247,0.22); color:#e9d5ff;' : ''}" onclick="wsToggleInspFact(${f.id})" title="${escapeHtml(f.title)} (${escapeHtml(f.category || 'Règle')} • ${escapeHtml(f.certainty || 'Canon établi')})">
                                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '📜'}
                                ${escapeHtml(f.title.split('&')[0].trim().slice(0, 22))}
                                <span onclick="event.stopPropagation(); jumpToBibleFact(${f.id});" title="Ouvrir la fiche Fait Canonique" style="margin-left:2px; opacity:0.8;">👁️</span>
                            </span>`;
                        }).join('')
                    }
                </div>
            </div>

            <div style="display:flex; justify-content:flex-end;">
                <button type="button" class="btn-danger" style="font-size:0.76rem;" onclick="wsDeleteActiveScene()">🗑️ Supprimer cette scène</button>
            </div>
        `;
    }

    function wsUpdateInspField(field, value) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        sc[field] = value;
        saveData();
        if (wsSubView === 'corkboard') renderWsCorkboard();
    }

    function wsUpdateInspMusicTitle(val) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!sc.music) sc.music = { mode: 'synth', preset: 'melancholy_piano', title: '', volume: 0.35, loop: true };
        sc.music.title = val;
        saveData();
    }

    function wsToggleInspChar(charId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!sc.characterIds) sc.characterIds = [];
        const i = sc.characterIds.indexOf(charId);
        if (i >= 0) sc.characterIds.splice(i, 1);
        else sc.characterIds.push(charId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (wsSubView === 'timeline') renderWsTimeline();
    }

    function wsDeleteActiveScene() {
        const list = appState.scenes[wsActiveStepId] || [];
        const idx = list.findIndex(s => s.id === wsActiveSceneId);
        if (idx === -1) return;
        if (!confirm("Supprimer cette scène ?")) return;
        list.splice(idx, 1);
        wsActiveSceneId = null;
        wsEnsureValidSelection();
        saveData();
        openZenWriteView();
        showToast("🗑️ Scène supprimée.");
    }

    // ---------- OBSIDIAN-STYLE CHARACTER PEEK ----------
    function openWsCharPeek(charId) {
        const ch = appState.characters.find(c => c.id === charId);
        const box = document.getElementById('wsCharPeekCard');
        if (!ch || !box) return;
        box.innerHTML = `
            <div style="display:flex; gap:12px; align-items:flex-start;">
                ${ch.image ? `<img src="${ch.image}" class="avatar-sm" style="width:56px; height:56px; border-radius:10px;">` : `<div class="avatar-placeholder" style="width:56px; height:56px; border-radius:10px;">👤</div>`}
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <strong style="color:var(--accent); font-size:0.95rem;">${escapeHtml(ch.name)}</strong>
                        <button type="button" class="btn-mini" onclick="document.getElementById('wsCharPeekCard').classList.add('hidden')">✕</button>
                    </div>
                    <div style="font-size:0.74rem; color:#67e8f9; margin-bottom:6px;">🎭 ${escapeHtml(ch.archetype || 'Personnage')}</div>
                    ${ch.wound ? `<div style="font-size:0.78rem; margin-bottom:4px;"><strong style="color:#fde68a;">💔 Blessure :</strong> ${escapeHtml(ch.wound)}</div>` : ''}
                    ${ch.want ? `<div style="font-size:0.78rem; margin-bottom:4px;"><strong style="color:#fde68a;">🎯 Objectif :</strong> ${escapeHtml(ch.want)}</div>` : ''}
                    ${ch.lie ? `<div style="font-size:0.78rem; margin-bottom:6px;"><strong style="color:#fde68a;">🪞 Mensonge :</strong> ${escapeHtml(ch.lie)}</div>` : ''}
                    <div style="display:flex; gap:6px; justify-content:flex-end; margin-top:6px;">
                        <button type="button" class="btn-mini" onclick="wsInsertCharacterBlock('${escapeHtml(ch.name).replace(/'/g, "\\'")}'); document.getElementById('wsCharPeekCard').classList.add('hidden');">+ Insérer réplique</button>
                        <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="appState.selectedCharId=${ch.id}; document.getElementById('wsCharPeekCard').classList.add('hidden'); switchView('characters');">Ouvrir fiche complète</button>
                    </div>
                </div>
            </div>
        `;
        box.classList.remove('hidden');
    }

    // ---------- PUREREF FLOATING REFERENCE PIN ----------
    function openPureRefPin() {
        pureRefImages = [];
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (sc && sc.image) pureRefImages.push({ src: sc.image, label: sc.heading || 'Scène active' });
        (appState.moodboard || []).forEach((m, i) => {
            if (m && m.image) pureRefImages.push({ src: m.image, label: m.title || `Moodboard #${i + 1}` });
        });
        (appState.characters || []).forEach(c => {
            if (c && c.image) pureRefImages.push({ src: c.image, label: c.name });
        });
        if (pureRefImages.length === 0) {
            showToast("Ajoutez d'abord une image à la scène, au Moodboard ou un avatar pour utiliser l'épingle PureRef !");
            return;
        }
        pureRefIndex = 0;
        pureRefZoom = 1;
        renderPureRefImage();
        document.getElementById('pureRefFloat').classList.remove('hidden');
    }

    function closePureRefPin() {
        const el = document.getElementById('pureRefFloat');
        if (el) el.classList.add('hidden');
    }

    function cyclePureRefImage(delta) {
        if (pureRefImages.length === 0) return;
        pureRefIndex = (pureRefIndex + delta + pureRefImages.length) % pureRefImages.length;
        pureRefZoom = 1;
        renderPureRefImage();
    }

    function zoomPureRef(delta) {
        pureRefZoom = Math.max(0.6, Math.min(2.5, pureRefZoom + delta));
        const img = document.getElementById('pureRefImg');
        if (img) img.style.transform = `scale(${pureRefZoom})`;
    }

    function renderPureRefImage() {
        const item = pureRefImages[pureRefIndex];
        if (!item) return;
        const img = document.getElementById('pureRefImg');
        const cap = document.getElementById('pureRefCaption');
        if (img) { img.src = item.src; img.style.transform = `scale(${pureRefZoom})`; }
        if (cap) cap.textContent = `${pureRefIndex + 1}/${pureRefImages.length} • ${item.label}`;
    }

    // Make PureRef window draggable
    (function initPureRefDrag() {
        const win = document.getElementById('pureRefFloat');
        const handle = document.getElementById('pureRefDragHandle');
        if (!win || !handle) return;
        let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
        handle.addEventListener('mousedown', (e) => {
            if (e.target.tagName === 'BUTTON') return;
            dragging = true;
            const r = win.getBoundingClientRect();
            origLeft = r.left; origTop = r.top;
            startX = e.clientX; startY = e.clientY;
            win.style.right = 'auto'; win.style.bottom = 'auto';
            win.style.left = origLeft + 'px'; win.style.top = origTop + 'px';
        });
        window.addEventListener('mousemove', (e) => {
            if (!dragging) return;
            win.style.left = Math.max(4, Math.min(window.innerWidth - 120, origLeft + (e.clientX - startX))) + 'px';
            win.style.top = Math.max(4, Math.min(window.innerHeight - 60, origTop + (e.clientY - startY))) + 'px';
        });
        window.addEventListener('mouseup', () => { dragging = false; });
    })();

    // Close char peek on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const pk = document.getElementById('wsCharPeekCard');
            if (pk && !pk.classList.contains('hidden')) pk.classList.add('hidden');
            wsCloseAcMenu();
            hideFwSelectionBar();
        }
    });

