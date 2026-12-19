// HappyScenar — ui/render-characters.js : sidebar et éditeur de personnages (vue 2)
    function renderCharactersSidebar() {
        const container = document.getElementById('charactersSidebarList');
        container.innerHTML = appState.characters.map(c => {
            const avatar = safeImageSrc(c.image) ? `<img src="${safeImageAttr(c.image)}" class="avatar-sm">` : `<div class="avatar-placeholder">👤</div>`;
            return `
            <div class="list-item ${appState.selectedCharId === c.id ? 'active' : ''}" onclick="selectCharacter(${c.id})" style="justify-content:flex-start;">
                ${avatar}
                <div>
                    <span class="char-archetype-tag">${escapeHtml(c.archetype)}</span>
                    <span>${escapeHtml(c.name || 'Sans nom')}</span>
                </div>
            </div>`;
        }).join('');
    }

    function renderCharacterEditor() {
        const area = document.getElementById('characterEditorArea');
        const char = appState.characters.find(c => c.id === appState.selectedCharId);

        if (!char) {
            area.innerHTML = `<p style="color: var(--text-muted);">Cliquez sur "+ Nouveau Personnage" pour commencer.</p>`;
            return;
        }

        const specificQuestions = ARCHETYPE_QUESTIONS[char.archetype] || [];
        const portraitContent = char.image
            ? `<img src="${safeImageAttr(char.image)}" alt="${escapeHtml(char.name)}" onclick="openLightbox(this.src)" title="Cliquer pour agrandir">`
            : `<div onclick="document.getElementById('charPortraitInput').click()" style="padding:10px; line-height:1.4;">📷<br><strong>Glissez une photo</strong><br>ou cliquez / Ctrl+V</div>`;

        area.innerHTML = `
            <div class="section-header" style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                    <h2>Fiche Visuelle, Psychologique & Prompts IA</h2>
                    <p class="meta-info">Glissez un portrait, collez avec Ctrl+V ou utilisez l'avatar de l'archétype.</p>
                </div>
                <button class="btn-danger" onclick="deleteCharacter(${char.id})">Supprimer ce personnage</button>
            </div>

            <div class="card">
                <div class="char-profile-header">
                    <div class="portrait-box">
                        <div class="portrait-preview" id="charPortraitDrop">${portraitContent}</div>
                        <input type="file" id="charPortraitInput" accept="image/*" style="display:none" onchange="uploadCharacterPortrait(event)">
                        <div class="portrait-actions-bar">
                            <details class="portrait-menu">
                                <summary>📷 Portrait ▾</summary>
                                <div class="portrait-menu-popover">
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; document.getElementById('charPortraitInput').click()">📁 Importer une photo</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openAssetPicker('character', ${char.id})">🖼️ Choisir dans le projet</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; setCharacterPortraitUrl()">🔗 Importer depuis une URL</button>
                                    <div class="portrait-menu-sep"></div>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openSpStudioModal(true)">🎨 Créateur SP-Studio</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; openCharStudioModal()">🧙 Studio Personnage (Listes)</button>
                                    <button type="button" class="portrait-menu-item" onclick="this.closest('details').open=false; applyDefaultArchetypeAvatar()">🎭 Avatar archétype par défaut</button>
                                    <button type="button" class="portrait-menu-item pro-only-field" onclick="this.closest('details').open=false; runCharNanoBanana(${char.id})">🍌 Générer via Banana IA</button>
                                </div>
                            </details>
                            ${char.image ? `<button type="button" class="btn-mini portrait-remove-btn" onclick="updateCharacterField('image', '')" title="Retirer le portrait">✕</button>` : ''}
                        </div>
                    </div>

                    <div style="flex:1; width:100%;">
                        <div class="grid-2">
                            <div class="form-group">
                                <label>Nom du personnage</label>
                                <input type="text" value="${escapeHtml(char.name)}" oninput="updateCharacterField('name', this.value)">
                            </div>
                            <div class="form-group">
                                <label>Archétype narratif (Campbell / Vogler)</label>
                                <select onchange="updateCharacterField('archetype', this.value)">
                                    ${Object.keys(ARCHETYPE_QUESTIONS).map(arch => 
                                        `<option value="${arch}" ${char.archetype === arch ? 'selected' : ''}>${arch}</option>`
                                    ).join('')}
                                </select>
                                <div class="archetype-examples-banner" style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                                    <span>🎬 <strong>5 exemples célèbres :</strong> ${ARCHETYPE_FILM_EXAMPLES[char.archetype] || ''}</span>
                                    <button type="button" class="btn-mini" style="border-color:var(--accent); color:var(--accent); white-space:nowrap;" onclick="openArchetypeExamplesModal(${jsArg(char.archetype)})">📖 Consulter les 5 fiches</button>
                                </div>
                            </div>
                        </div>
                        <div class="form-group" style="margin-bottom:0;">
                            <label>Apparence, Posture & Signes Distinctifs (Visuel)</label>
                            <span class="question-hint">Comment sa silhouette, ses vêtements ou son langage corporel traduisent-ils immédiatement son état intérieur à l'écran ?</span>
                            <textarea onchange="updateCharacterField('appearance', this.value)">${escapeHtml(char.appearance || '')}</textarea>
                        </div>
                        <div class="pro-only-field">${renderCharacterElevenLabsHTML(char)}</div>
                    </div>
                </div>

                <div class="pro-only-field" style="display:flex; justify-content:space-between; align-items:center; margin-top:14px;">
                    <span style="font-size:0.82rem; color:var(--text-muted);">Générez des prompts cohérents pour vos portraits et tests d'animation :</span>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button class="btn-ai" onclick="autoGenerateCharPrompts()">✨ Auto-générer Prompts Portrait & Vidéo</button>
                        <button type="button" class="btn-ai" style="border-color:var(--accent); color:#fde68a;" onclick="openPromptStudioModal('character', '${char.id}')" title="Ouvrir le Studio Prompts IA Pro pré-rempli avec ce personnage">🎬 Studio Prompts</button>
                    </div>
                </div>

                <div class="ai-prompts-panel" style="margin-top:8px;">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Portrait / Character Sheet</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('character', ${char.id}, 'imagePrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('character', ${char.id}, 'imagePrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('charImgPrompt').value, 'Prompt Portrait', this)" title="Copier le prompt Portrait"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="charImgPrompt" onchange="updateCharacterField('imagePrompt', this.value)">${escapeHtml(char.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Screen Test / Attitude)</span>
                            <div class="prompt-actions-group">
                                <div class="lang-pill-group" title="Basculer ce prompt en Français ou en Anglais">
                                    <button type="button" class="btn-lang-icon sync-lang-fr" onclick="switchFieldPromptLang('character', ${char.id}, 'videoPrompt', 'fr')" title="Basculer en Français">🇫🇷</button>
                                    <button type="button" class="btn-lang-icon sync-lang-en" onclick="switchFieldPromptLang('character', ${char.id}, 'videoPrompt', 'en')" title="Basculer en Anglais">🇬🇧</button>
                                </div>
                                <button class="btn-copy-icon" onclick="copyTextToClipboard(document.getElementById('charVidPrompt').value, 'Prompt Vidéo', this)" title="Copier le prompt Vidéo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea id="charVidPrompt" onchange="updateCharacterField('videoPrompt', this.value)">${escapeHtml(char.videoPrompt || '')}</textarea>
                    </div>
                </div>
            </div>

            <div class="guide-box" style="background-color: rgba(212, 175, 55, 0.08); border: 1px solid rgba(212, 175, 55, 0.3); padding: 16px; border-radius: 8px; margin-bottom: 20px;">
                <h4 style="color:var(--accent);">🎭 Questions clés liées à son rôle de « ${escapeHtml(char.archetype)} »</h4>
                ${specificQuestions.map(q => `
                    <div class="form-group" style="margin-top:12px;">
                        <label>${q.label}</label>
                        <span class="question-hint">${q.hint}</span>
                        <textarea onchange="updateCharacterField('${q.key}', this.value)">${escapeHtml(char[q.key] || '')}</textarea>
                    </div>
                `).join('')}
            </div>

            <div class="card">
                <h3 style="margin-bottom:15px; color:var(--text-main);">🧠 Psychologie & Moteurs de l'action</h3>
                <div class="grid-2">
                    <div class="form-group">
                        <label>1. La Blessure Fondatrice (Le Passé)</label>
                        <span class="question-hint">Quel traumatisme, abandon ou échec passé a façonné sa vision du monde ?</span>
                        <textarea onchange="updateCharacterField('wound', this.value)">${escapeHtml(char.wound || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>2. Le Mensonge auquel il croit (La Faille)</label>
                        <span class="question-hint">Quelle fausse croyance sur lui-même ou sur les autres le protège mais l'empêche d'avancer ?</span>
                        <textarea onchange="updateCharacterField('lie', this.value)">${escapeHtml(char.lie || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>3. Le Désir Conscient (Objectif Externe)</label>
                        <span class="question-hint">Que croit-il vouloir obtenir concrètement à la fin de l'histoire ?</span>
                        <textarea onchange="updateCharacterField('want', this.value)">${escapeHtml(char.want || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>4. Le Besoin Inconscient (Vérité Interne)</label>
                        <span class="question-hint">De quoi a-t-il réellement besoin pour guérir de sa blessure, même s'il l'ignore au départ ?</span>
                        <textarea onchange="updateCharacterField('need', this.value)">${escapeHtml(char.need || '')}</textarea>
                    </div>

                    <div class="psych-sub-divider">🔍 Critères Psychologiques Approfondis</div>

                    <div class="form-group">
                        <label>5. Peur Profonde / Phobie</label>
                        <span class="question-hint">Qu'est-ce qui le paralyse ou qu'il cherche à éviter à tout prix (abandon, humiliation, perte de contrôle, vide) ?</span>
                        <textarea onchange="updateCharacterField('fear', this.value)">${escapeHtml(char.fear || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>6. Mécanisme de Défense</label>
                        <span class="question-hint">Comment réagit-il automatiquement sous stress (ironie, colère, fuite, sur-contrôle, rationalisation, déni) ?</span>
                        <textarea onchange="updateCharacterField('defenseMechanism', this.value)">${escapeHtml(char.defenseMechanism || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>7. Valeurs Morales & Ligne Rouge</label>
                        <span class="question-hint">Quel principe guide ses choix et quelle limite morale jure-t-il de ne jamais franchir ?</span>
                        <textarea onchange="updateCharacterField('moralCode', this.value)">${escapeHtml(char.moralCode || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>8. Secret Enfoui / Zone d'Ombre</label>
                        <span class="question-hint">Quel secret, honte ou désir inavoué cache-t-il aux autres (ou à lui-même) ?</span>
                        <textarea onchange="updateCharacterField('secret', this.value)">${escapeHtml(char.secret || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>9. Rapport aux Autres & Style d'Attachement</label>
                        <span class="question-hint">Comment crée-t-il du lien (fusionnel, évitant, méfiant, hyper-protecteur, dépendant du regard d'autrui) ?</span>
                        <textarea onchange="updateCharacterField('attachmentStyle', this.value)">${escapeHtml(char.attachmentStyle || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>10. Profil Psychologique (Ennéagramme / Tempérament)</label>
                        <span class="question-hint">Ex. : Type 1 Perfectionniste, Type 4 Individualiste, Type 5 Observateur, Type 8 Challenger, Introverti analytique...</span>
                        <textarea onchange="updateCharacterField('psychProfile', this.value)">${escapeHtml(char.psychProfile || '')}</textarea>
                    </div>
                </div>
            </div>

            <div class="card">
                <h3 style="margin-bottom:15px; color:var(--text-main);">📈 Évolution (Arc Transformationnel)</h3>
                <div class="grid-2">
                    <div class="form-group">
                        <label>État initial (Acte I - Monde Ordinaire)</label>
                        <span class="question-hint">Comment se comporte-t-il face à sa faille au tout début du récit ?</span>
                        <textarea onchange="updateCharacterField('arcStart', this.value)">${escapeHtml(char.arcStart || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>État final (Acte III - Retour avec l'Élixir)</label>
                        <span class="question-hint">En quoi ses actions finales prouvent-elles qu'il a dépassé son mensonge ?</span>
                        <textarea onchange="updateCharacterField('arcEnd', this.value)">${escapeHtml(char.arcEnd || '')}</textarea>
                    </div>
                </div>
            </div>
        `;

        updatePromptLangButtonsUI();
        makeDropZone(document.getElementById('charPortraitDrop'), (src) => {
            updateCharacterField('image', src);
            showToast("🎭 Portrait mis à jour par glisser-déposer !");
        });
    }
