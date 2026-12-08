// HappyScenar — 08b-3d-theater-lore.js : Décors 3D Pro, Théâtre 2.5D, Studios Objets/Faits, Auto-rendu 16:9 & Liaisons Scènes

    // =========================================================================
    // V72.1 : CHOIX EXCLUSIF SCÈNE 3D OU IMAGE FIXE + SUPPRESSION FIGURANTS + DÉCORS PRO
    // =========================================================================
    let visualStudioMode = '3d'; // '3d' ou 'still' — strictement exclusifs !
    const stillState = { src: '', imgEl: null };
    s3d.weatherGroup = null;

    function setVisualStudioMode(mode) {
        visualStudioMode = mode === 'still' ? 'still' : '3d';
        const is3D = visualStudioMode === '3d';

        document.getElementById('s3dModeBtn_3d')?.classList.toggle('active', is3D);
        document.getElementById('s3dModeBtn_still')?.classList.toggle('active', !is3D);
        document.getElementById('s3dStage3DWrap')?.classList.toggle('hidden', !is3D);
        document.getElementById('s3dControls3DCol')?.classList.toggle('hidden', !is3D);
        document.getElementById('s3dStageStillWrap')?.classList.toggle('hidden', is3D);
        document.getElementById('s3dControlsStillCol')?.classList.toggle('hidden', is3D);
        document.getElementById('s3dResetCamBtn')?.classList.toggle('hidden', !is3D);
        document.getElementById('shot3dSyncPromptLabel')?.classList.toggle('hidden', !is3D);

        const capBtn = document.getElementById('shot3dCaptureBtn');
        if (capBtn) {
            capBtn.textContent = is3D ? '📸 Capturer la scène 3D' : '🖼️ Appliquer l\'image fixe';
            capBtn.style.background = is3D ? 'var(--ai-cyan)' : 'var(--accent)';
        }

        if (is3D) {
            resizeShot3DRenderer();
            startShot3DLoop();
        } else {
            if (s3d.rafId) { cancelAnimationFrame(s3d.rafId); s3d.rafId = null; }
            renderStillStudioCanvas();
        }
    }

    function syncVisualStudioGrid(show) {
        const g1 = document.getElementById('shot3dHudGrid');
        const g2 = document.getElementById('s3dStillHudGrid');
        const c1 = document.getElementById('shot3dGridToggle');
        const c2 = document.getElementById('stillGridToggle');
        if (g1) g1.classList.toggle('hidden', !show);
        if (g2) g2.classList.toggle('hidden', !show);
        if (c1) c1.checked = !!show;
        if (c2) c2.checked = !!show;
    }

    // ---------- MODE IMAGE FIXE (100 % SÉPARÉ DE LA 3D) ----------
    function setStillStudioImage(src) {
        stillState.src = src || '';
        const emptyHint = document.getElementById('s3dStillEmptyHint');
        if (!stillState.src) {
            stillState.imgEl = null;
            if (emptyHint) emptyHint.classList.remove('hidden');
            renderStillStudioCanvas();
            return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            stillState.imgEl = img;
            if (emptyHint) emptyHint.classList.add('hidden');
            renderStillStudioCanvas();
        };
        img.src = stillState.src;
    }

    function clearStillStudioImage() {
        setStillStudioImage('');
        showToast("🖼️ Image fixe retirée.");
    }

    function handleStillFileUpload(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            setStillStudioImage(e.target.result);
            showToast("📁 Image fixe importée !");
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    }

    function loadBibleLocationImageIntoStill(locIdStr) {
        if (!locIdStr) return;
        const loc = (appState.locations || []).find(l => String(l.id) === String(locIdStr));
        if (!loc || !loc.image) { showToast("⚠️ Ce lieu n'a pas encore de visuel."); return; }
        setStillStudioImage(loc.image);
        showToast(`📍 Image du lieu « ${loc.name} » chargée.`);
    }

    function resetStillStudioAdjustments() {
        const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        setV('stillZoom', '1'); setV('stillPanX', '0'); setV('stillPanY', '0');
        setV('stillFilter', 'none'); setV('stillBright', '100'); setV('stillContrast', '100');
        renderStillStudioCanvas();
    }

    function getStillFilterString() {
        const f = document.getElementById('stillFilter')?.value || 'none';
        const br = parseInt(document.getElementById('stillBright')?.value || '100', 10);
        const ct = parseInt(document.getElementById('stillContrast')?.value || '100', 10);
        const presetMap = {
            cinema35: 'sepia(0.14) saturate(1.18) contrast(1.08)',
            neonoir: 'saturate(0.68) contrast(1.25) brightness(0.92)',
            tealorange: 'saturate(1.28) contrast(1.15) hue-rotate(-6deg)',
            coldmist: 'saturate(0.76) contrast(1.04) hue-rotate(12deg)',
            bw1942: 'grayscale(100%) contrast(1.24)',
            none: ''
        };
        return `brightness(${br}%) contrast(${ct}%) ${presetMap[f] || ''}`.trim();
    }

    function renderStillToCanvas(canvas) {
        if (!canvas) return false;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#07090d';
        ctx.fillRect(0, 0, W, H);
        if (!stillState.imgEl) return false;

        const zoom = parseFloat(document.getElementById('stillZoom')?.value || '1') || 1;
        const panX = parseFloat(document.getElementById('stillPanX')?.value || '0') || 0;
        const panY = parseFloat(document.getElementById('stillPanY')?.value || '0') || 0;

        const zVal = document.getElementById('stillZoomVal'); if (zVal) zVal.textContent = `${zoom.toFixed(1)}×`;
        const xVal = document.getElementById('stillPanXVal'); if (xVal) xVal.textContent = `${panX}%`;
        const yVal = document.getElementById('stillPanYVal'); if (yVal) yVal.textContent = `${panY}%`;
        const bVal = document.getElementById('stillBrightVal'); if (bVal) bVal.textContent = `${document.getElementById('stillBright')?.value || 100}%`;
        const cVal = document.getElementById('stillContrastVal'); if (cVal) cVal.textContent = `${document.getElementById('stillContrast')?.value || 100}%`;

        const img = stillState.imgEl;
        const iw = img.naturalWidth || W, ih = img.naturalHeight || H;
        const baseScale = Math.max(W / iw, H / ih) * zoom;
        const dw = iw * baseScale, dh = ih * baseScale;
        const maxOffX = Math.max(0, (dw - W) / 2);
        const maxOffY = Math.max(0, (dh - H) / 2);
        const dx = (W - dw) / 2 + (panX / 100) * maxOffX;
        const dy = (H - dh) / 2 + (panY / 100) * maxOffY;

        ctx.save();
        ctx.filter = getStillFilterString();
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
        return true;
    }

    function renderStillStudioCanvas() {
        const c = document.getElementById('s3dStillCanvas');
        renderStillToCanvas(c);
    }

    function renderStillExportDataURL(mime = 'image/jpeg', quality = 0.90) {
        if (!stillState.imgEl) return null;
        const off = document.createElement('canvas');
        off.width = 1280; off.height = 720;
        if (!renderStillToCanvas(off)) return null;
        return off.toDataURL(mime, quality);
    }

    // ---------- OVERRIDE CAPTURE & DOWNLOAD POUR RESPECTER LE MODE ACTIF ----------
    const _v71_captureShot3DToScene = captureShot3DToScene;
    captureShot3DToScene = function() {
        if (visualStudioMode === '3d') {
            _v71_captureShot3DToScene();
            return;
        }
        const dataUrl = renderStillExportDataURL('image/jpeg', 0.90);
        if (!dataUrl) { showToast("⚠️ Choisissez d'abord une image fixe."); return; }
        if (s3d.targetLocationId) {
            const loc = (appState.locations || []).find(l => l.id === s3d.targetLocationId);
            if (!loc) return;
            loc.image = dataUrl;
            s3d.targetLocationId = null;
            saveData();
            renderLocationsSidebar();
            renderLocationEditor();
            closeShot3DStudio();
            showToast("🖼️ Image fixe enregistrée dans la fiche Lieu !");
            return;
        }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === s3d.sceneId);
        if (!scene) return;
        scene.image = dataUrl;
        saveData();
        renderScenes();
        if (typeof renderWsInspector === 'function') renderWsInspector();
        closeShot3DStudio();
        showToast("🖼️ Image fixe 16:9 appliquée à la scène !");
    };

    const _v71_downloadShot3DPNG = downloadShot3DPNG;
    downloadShot3DPNG = function() {
        if (visualStudioMode === '3d') {
            _v71_downloadShot3DPNG();
            return;
        }
        const dataUrl = renderStillExportDataURL('image/png');
        if (!dataUrl) { showToast("⚠️ Choisissez d'abord une image fixe."); return; }
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `image_fixe_${Date.now()}.png`;
        a.click();
        showToast("⬇️ Image fixe 16:9 PNG téléchargée !");
    };

    // ---------- MODE 3D PUR : LIEUX BIBLE, SUPPRESSION ACTEURS, ÉCHELLE, 4 NOUVEAUX DÉCORS, 4 ACCESSOIRES, MÉTÉO ----------
    function populateVisualStudioBibleSelects(selectedLocId = null) {
        const locs = appState.locations || [];
        const optsHtml = `<option value="">— Choisir un lieu de la Bible (${locs.length}) —</option>` +
            locs.map(l => `<option value="${l.id}" ${selectedLocId && l.id === selectedLocId ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('');
        const s1 = document.getElementById('s3dBibleLocSelect'); if (s1) s1.innerHTML = optsHtml;
        const s2 = document.getElementById('stillBibleLocSelect'); if (s2) s2.innerHTML = optsHtml;
    }

    function loadBibleLocationPresetInto3D(locIdStr) {
        if (!locIdStr) return;
        const loc = (appState.locations || []).find(l => String(l.id) === String(locIdStr));
        if (!loc) return;
        const p = loc.s3dPreset || {};
        if (p.env && document.getElementById('s3dEnv')) document.getElementById('s3dEnv').value = p.env;
        if (p.light && document.getElementById('s3dLight')) document.getElementById('s3dLight').value = p.light;
        if (p.prop && document.getElementById('s3dProp')) document.getElementById('s3dProp').value = p.prop;
        if (p.focal && document.getElementById('s3dFocal')) document.getElementById('s3dFocal').value = String(p.focal);
        if (p.weather && document.getElementById('s3dWeather')) document.getElementById('s3dWeather').value = p.weather;
        rebuildShot3DEnvironment();
        rebuildShot3DProps();
        applyShot3DLighting();
        rebuildShot3DWeather();
        updateShot3DFocal();
        showToast(`📍 Préréglage 3D du lieu « ${loc.name} » chargé !`);
    }

    function removeShot3DActor(idx) {
        if (idx < 0 || idx >= s3d.actors.length) return;
        const removed = s3d.actors[idx];
        if (removed && removed.mesh && s3d.scene) {
            s3d.scene.remove(removed.mesh);
        }
        s3d.actors.splice(idx, 1);
        if (s3d.selectedActorIdx >= s3d.actors.length) {
            s3d.selectedActorIdx = Math.max(0, s3d.actors.length - 1);
        }
        renderShot3DActorControls();
        showToast(`🗑️ « ${removed ? removed.name : 'Acteur'} » retiré de la scène 3D.`);
    }

    function addBibleCharToShot3D() {
        const chars = appState.characters || [];
        if (chars.length === 0) { showToast("⚠️ Aucun personnage dans la Bible."); return; }
        const existingNames = new Set(s3d.actors.map(a => (a.name || '').toLowerCase()));
        const candidate = chars.find(c => !existingNames.has((c.name || '').toLowerCase())) || chars[0];
        const sp = candidate.spStudioConfig || {};
        const cs = candidate.charStudioConfig || {};
        const opts = {
            outfit: sp.outfitColor || '#2563eb', accent: sp.outfitAccent || '#cbd5e1',
            skin: sp.skinColor || '#e5b896', hair: sp.hairColor || '#1f2937',
            hairStyle: sp.hair || 'short', eyeColor: sp.eyeColor || '#2563eb',
            hat: sp.hat || 'none', hatColor: sp.hatColor || '#1e293b',
            glasses: sp.glasses || 'none', body: sp.body || 'standard',
            gender: cs.csGender || 'man'
        };
        const idx = s3d.actors.length;
        const x = (idx % 2 === 0 ? 1 : -1) * (1.1 + idx * 0.35);
        const z = -0.6;
        let mesh = null;
        if (s3d.mode === 'webgl' && s3d.scene) {
            mesh = createShot3DMannequin(candidate.name, opts);
            mesh.position.set(x, 0, z);
            s3d.scene.add(mesh);
        }
        const actorObj = { name: candidate.name, mesh, opts, x, z, rotDeg: 0, pose: 'stand', scale: 1.0 };
        applyMannequinPose(actorObj);
        s3d.actors.push(actorObj);
        s3d.selectedActorIdx = s3d.actors.length - 1;
        renderShot3DActorControls();
        showToast(`👤 « ${candidate.name} » ajouté dans le plan 3D !`);
    }

    const _v71_addExtraShot3DActor = addExtraShot3DActor;
    addExtraShot3DActor = function() {
        _v71_addExtraShot3DActor();
        const last = s3d.actors[s3d.actors.length - 1];
        if (last) last.scale = 1.0;
        renderShot3DActorControls();
    };

    renderShot3DActorControls = function() {
        const pills = document.getElementById('s3dActorsPills');
        const ctrlBox = document.getElementById('s3dActorControls');
        if (pills) {
            if (s3d.actors.length === 0) {
                pills.innerHTML = `<span style="font-size:0.74rem; color:var(--text-muted); font-style:italic;">Aucun acteur (décor seul). Cliquez sur « + Perso » ou « + Figurant ».</span>`;
            } else {
                pills.innerHTML = s3d.actors.map((a, i) =>
                    `<span class="shot3d-actor-pill ${i === s3d.selectedActorIdx ? 'active' : ''}" onclick="selectShot3DActor(${i})">
                        👤 ${escapeHtml(a.name)}
                        <span class="s3d-pill-del" onclick="event.stopPropagation(); removeShot3DActor(${i});" title="Retirer ${escapeHtml(a.name)}">×</span>
                    </span>`
                ).join('');
            }
        }
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (ctrlBox) ctrlBox.classList.toggle('hidden', !cur);
        if (!cur) return;
        document.getElementById('s3dActX').value = (cur.x || 0).toFixed(1);
        document.getElementById('s3dActXVal').textContent = (cur.x || 0).toFixed(1);
        document.getElementById('s3dActZ').value = (cur.z || 0).toFixed(1);
        document.getElementById('s3dActZVal').textContent = (cur.z || 0).toFixed(1);
        document.getElementById('s3dActRot').value = cur.rotDeg || 0;
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg || 0}°`;
        const scEl = document.getElementById('s3dActScale');
        const scVal = document.getElementById('s3dActScaleVal');
        if (scEl) scEl.value = (cur.scale || 1.0).toFixed(2);
        if (scVal) scVal.textContent = `${(cur.scale || 1.0).toFixed(1)}×`;
        document.getElementById('s3dActPose').value = cur.pose || 'stand';
    };

    updateSelectedShot3DActor = function() {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.x = parseFloat(document.getElementById('s3dActX').value) || 0;
        cur.z = parseFloat(document.getElementById('s3dActZ').value) || 0;
        cur.rotDeg = parseInt(document.getElementById('s3dActRot').value, 10) || 0;
        cur.scale = parseFloat(document.getElementById('s3dActScale')?.value || '1') || 1.0;
        cur.pose = document.getElementById('s3dActPose').value;
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        const scVal = document.getElementById('s3dActScaleVal');
        if (scVal) scVal.textContent = `${cur.scale.toFixed(1)}×`;
        if (cur.mesh) {
            cur.mesh.position.x = cur.x;
            cur.mesh.position.z = cur.z;
            cur.mesh.rotation.y = cur.rotDeg * Math.PI / 180;
            cur.mesh.scale.setScalar(cur.scale);
            applyMannequinPose(cur);
        }
    };

    // 4 nouveaux décors 3D (Bar, Port, Cathédrale, Gare)
    const _v70_rebuildShot3DEnvironment = rebuildShot3DEnvironment;
    rebuildShot3DEnvironment = function() {
        const env = document.getElementById('s3dEnv')?.value || 'street';
        if (!['bar', 'harbor', 'cathedral', 'train'].includes(env)) {
            _v70_rebuildShot3DEnvironment();
            return;
        }
        if (s3d.mode !== 'webgl' || !s3d.envGroup || !window.THREE) return;
        clearThreeGroup(s3d.envGroup);

        if (env === 'bar') {
            const floor = new THREE.Mesh(
                new THREE.PlaneGeometry(40, 40),
                new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('wood_floor', 10, 10), roughness: 0.45 })
            );
            floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
            const wallMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('brick_wall', 4, 2), roughness: 0.85 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat);
            backWall.position.set(0, 3, -5.5); backWall.receiveShadow = true;
            const counter = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 0.9), new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.45, metalness: 0.1 }));
            counter.position.set(0, 0.575, -3.2); counter.castShadow = true; counter.receiveShadow = true;
            const neonSign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.1), new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 1.8 }));
            neonSign.position.set(0, 3.6, -5.3);
            s3d.envGroup.add(floor, backWall, counter, neonSign);
            [-2.4, -0.8, 0.8, 2.4].forEach(sx => {
                const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.78, 12), new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.5 }));
                stool.position.set(sx, 0.39, -2.1); stool.castShadow = true;
                s3d.envGroup.add(stool);
            });
        } else if (env === 'harbor') {
            const quay = new THREE.Mesh(
                new THREE.PlaneGeometry(60, 26),
                new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('wet_asphalt', 12, 6), roughness: 0.32, metalness: 0.22 })
            );
            quay.rotation.x = -Math.PI / 2; quay.position.z = 7; quay.receiveShadow = true;
            const water = new THREE.Mesh(
                new THREE.PlaneGeometry(80, 40),
                new THREE.MeshStandardMaterial({ color: '#081b2e', roughness: 0.12, metalness: 0.72 })
            );
            water.rotation.x = -Math.PI / 2; water.position.set(0, -0.35, -24);
            s3d.envGroup.add(quay, water);
            const contColors = ['#991b1b', '#1e3a8a', '#065f46', '#92400e'];
            [[-8, -3, 0], [-8, -3, 1], [8.5, -4, 2], [4.5, -5.2, 3]].forEach(([x, z, ci], idx) => {
                const c = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.5, 6.2), new THREE.MeshStandardMaterial({ color: contColors[ci], roughness: 0.7, metalness: 0.35 }));
                c.position.set(x, idx === 1 ? 3.75 : 1.25, z); c.castShadow = true; c.receiveShadow = true;
                s3d.envGroup.add(c);
            });
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 8, 12), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.8 }));
            tower.position.set(0, 3.6, -22);
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 12), new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 2.2 }));
            beacon.position.set(0, 7.9, -22);
            s3d.envGroup.add(tower, beacon);
        } else if (env === 'cathedral') {
            const floor = new THREE.Mesh(
                new THREE.PlaneGeometry(50, 50),
                new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('plaster_wall', 14, 14), color: '#475569', roughness: 0.65 })
            );
            floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
            const stoneMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('plaster_wall', 2, 4), color: '#64748b', roughness: 0.9 });
            s3d.envGroup.add(floor);
            for (let z = -12; z <= 4; z += 4) {
                [-5.2, 5.2].forEach(x => {
                    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10, 12), stoneMat);
                    col.position.set(x, 5, z); col.castShadow = true; col.receiveShadow = true;
                    s3d.envGroup.add(col);
                });
                const beam = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.7, 0.7), stoneMat);
                beam.position.set(0, 9.8, z);
                s3d.envGroup.add(beam);
            }
            const rose = new THREE.Mesh(new THREE.CircleGeometry(2.8, 24), new THREE.MeshBasicMaterial({ color: '#60a5fa' }));
            rose.position.set(0, 5.5, -14);
            s3d.envGroup.add(rose);
        } else if (env === 'train') {
            const plat = new THREE.Mesh(
                new THREE.PlaneGeometry(40, 30),
                new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('wet_asphalt', 10, 10), roughness: 0.45 })
            );
            plat.rotation.x = -Math.PI / 2; plat.receiveShadow = true;
            const yellowLine = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.25), new THREE.MeshBasicMaterial({ color: '#facc15' }));
            yellowLine.rotation.x = -Math.PI / 2; yellowLine.position.set(0, 0.02, -4.2);
            const railMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 });
            const r1 = new THREE.Mesh(new THREE.BoxGeometry(40, 0.08, 0.1), railMat); r1.position.set(0, 0.04, -5.8);
            const r2 = new THREE.Mesh(new THREE.BoxGeometry(40, 0.08, 0.1), railMat); r2.position.set(0, 0.04, -7.2);
            const pillarMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.5, roughness: 0.5 });
            [-6, 0, 6].forEach(x => {
                const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.2, 10), pillarMat);
                p.position.set(x, 2.6, -2.5); p.castShadow = true;
                s3d.envGroup.add(p);
            });
            const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.2, 6), pillarMat);
            roof.position.set(0, 5.2, -1.5);
            const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 20), new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 1.2 }));
            clock.rotation.x = Math.PI / 2; clock.position.set(0, 4.1, -2.4);
            s3d.envGroup.add(plat, yellowLine, r1, r2, roof, clock);
        }
    };

    // 4 nouveaux accessoires 3D (Voiture, Banc, Bureau, Barils/Caisses)
    const _v71_rebuildShot3DProps = rebuildShot3DProps;
    rebuildShot3DProps = function() {
        const prop = document.getElementById('s3dProp')?.value || 'none';
        if (!['car', 'bench', 'desk', 'crates'].includes(prop)) {
            _v71_rebuildShot3DProps();
            return;
        }
        if (s3d.mode !== 'webgl' || !s3d.propGroup || !window.THREE) return;
        clearThreeGroup(s3d.propGroup);

        if (prop === 'car') {
            const bodyMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.28 });
            const glassMat = new THREE.MeshStandardMaterial({ color: '#0ea5e9', metalness: 0.4, roughness: 0.15, transparent: true, opacity: 0.65 });
            const headMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#fde047', emissiveIntensity: 2.2 });
            const car = new THREE.Group();
            const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.72, 1.75), bodyMat);
            chassis.position.y = 0.62; chassis.castShadow = true; chassis.receiveShadow = true;
            const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 1.55), glassMat);
            cabin.position.set(-0.2, 1.22, 0); cabin.castShadow = true;
            const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.32), headMat); hl1.position.set(2.06, 0.68, 0.58);
            const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.32), headMat); hl2.position.set(2.06, 0.68, -0.58);
            car.add(chassis, cabin, hl1, hl2);
            const wheelMat = new THREE.MeshStandardMaterial({ color: '#090b0f', roughness: 0.9 });
            [[-1.3, 0.88], [1.3, 0.88], [-1.3, -0.88], [1.3, -0.88]].forEach(([wx, wz]) => {
                const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 16), wheelMat);
                w.rotation.x = Math.PI / 2; w.position.set(wx, 0.34, wz);
                car.add(w);
            });
            car.position.set(-2.4, 0, -2.2); car.rotation.y = 0.35;
            s3d.propGroup.add(car);
        } else if (prop === 'bench') {
            const wood = new THREE.MeshStandardMaterial({ color: '#5c3d2e', roughness: 0.75 });
            const iron = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.4 });
            const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 0.55), wood); seat.position.set(0, 0.48, -1.2); seat.castShadow = true;
            const back = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.48, 0.08), wood); back.position.set(0, 0.78, -1.45); back.castShadow = true;
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 4.2, 8), iron); pole.position.set(1.6, 2.1, -1.4); pole.castShadow = true;
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 1.8 }));
            bulb.position.set(1.6, 4.25, -1.4);
            s3d.propGroup.add(seat, back, pole, bulb);
        } else if (prop === 'desk') {
            const wood = new THREE.MeshStandardMaterial({ color: '#473325', roughness: 0.65 });
            const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.0), wood); top.position.set(0, 0.78, -0.5); top.castShadow = true;
            const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.75, 0.9), wood); baseL.position.set(-0.75, 0.375, -0.5); baseL.castShadow = true;
            const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.75, 0.9), wood); baseR.position.set(0.75, 0.375, -0.5); baseR.castShadow = true;
            const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.25, 12), new THREE.MeshStandardMaterial({ color: '#10b981', emissive: '#34d399', emissiveIntensity: 0.9 }));
            lamp.position.set(0.65, 1.25, -0.6);
            s3d.propGroup.add(top, baseL, baseR, lamp);
        } else if (prop === 'crates') {
            const crateMat = new THREE.MeshStandardMaterial({ color: '#6b4f35', roughness: 0.85 });
            const barrelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.45 });
            [[-1.8, 0.45, -1.2], [-1.0, 0.45, -1.5], [-1.4, 1.35, -1.35]].forEach(([x, y, z]) => {
                const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), crateMat);
                c.position.set(x, y, z); c.castShadow = true; c.receiveShadow = true;
                s3d.propGroup.add(c);
            });
            [[1.8, -1.1], [2.45, -1.45]].forEach(([x, z]) => {
                const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 14), barrelMat);
                b.position.set(x, 0.475, z); b.castShadow = true;
                s3d.propGroup.add(b);
            });
        }
    };

    // Météo / Particules 3D
    function rebuildShot3DWeather() {
        if (s3d.mode !== 'webgl' || !s3d.scene || !window.THREE) return;
        if (s3d.weatherGroup) {
            s3d.scene.remove(s3d.weatherGroup);
            s3d.weatherGroup = null;
        }
        const w = document.getElementById('s3dWeather')?.value || 'none';
        if (w === 'mist') {
            if (s3d.scene.fog) s3d.scene.fog.density = 0.085;
            return;
        }
        if (w === 'none') {
            applyShot3DLighting();
            return;
        }
        const grp = new THREE.Group();
        const count = w === 'rain' ? 420 : 260;
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 18;
            pos[i * 3 + 1] = Math.random() * 9;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const col = w === 'rain' ? '#bae6fd' : (w === 'snow' ? '#ffffff' : '#fde68a');
        const size = w === 'rain' ? 0.09 : (w === 'snow' ? 0.13 : 0.08);
        const mat = new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: w === 'rain' ? 0.55 : 0.72 });
        const pts = new THREE.Points(geo, mat);
        grp.add(pts);
        s3d.scene.add(grp);
        s3d.weatherGroup = grp;
    }

    // Météo aussi dans le fallback Canvas 3D
    const _v71_renderCanvas3DFrame = renderCanvas3DFrame;
    renderCanvas3DFrame = function(ctx, W, H) {
        _v71_renderCanvas3DFrame(ctx, W, H);
        const wMode = document.getElementById('s3dWeather')?.value || 'none';
        if (wMode === 'rain') {
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)'; ctx.lineWidth = 1.2;
            for (let i = 0; i < 120; i++) {
                const rx = (i * 97 + Date.now() * 0.2) % W, ry = (i * 53 + Date.now() * 0.6) % H;
                ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 22); ctx.stroke();
            }
        } else if (wMode === 'snow' || wMode === 'dust') {
            ctx.fillStyle = wMode === 'snow' ? 'rgba(255,255,255,0.65)' : 'rgba(253,230,138,0.45)';
            for (let i = 0; i < 80; i++) {
                const px = (i * 83) % W, py = (i * 61 + Date.now() * 0.04) % H;
                ctx.beginPath(); ctx.arc(px, py, wMode === 'snow' ? 2.2 : 1.5, 0, Math.PI * 2); ctx.fill();
            }
        }
    };

    // Synchronisation à l'ouverture (démarre en Mode 3D pur, pré-remplit les listes de lieux, charge l'image existante uniquement dans l'onglet Image Fixe sans la mélanger à la 3D)
    const _v71_openShot3DStudio = openShot3DStudio;
    openShot3DStudio = async function(sceneId = null) {
        await _v71_openShot3DStudio(sceneId);
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const sc = s3d.sceneId ? stepScenes.find(s => s.id === s3d.sceneId) : null;
        populateVisualStudioBibleSelects(sc ? sc.locationId : null);
        setStillStudioImage(sc && sc.image ? sc.image : '');
        setVisualStudioMode('3d');
        rebuildShot3DWeather();
    };

    const _v71_openShot3DStudioForLocation = openShot3DStudioForLocation;
    openShot3DStudioForLocation = async function(locId) {
        await _v71_openShot3DStudioForLocation(locId);
        populateVisualStudioBibleSelects(s3d.targetLocationId);
        const loc = (appState.locations || []).find(l => l.id === s3d.targetLocationId);
        setStillStudioImage(loc && loc.image && !loc.image.startsWith('data:image/svg+xml') ? loc.image : '');
        setVisualStudioMode('3d');
    };

    // =========================================================================
    // V72.2 : MOTEUR DÉCORS 3D UNIFIÉ & ULTRA-RÉALISTE (14 DÉCORS + BUMP MAPS + CANVAS3D COMPLET)
    // =========================================================================
    const _s3dTexCache = new Map();

    function getCached3DTexture(kind, repeatX = 12, repeatY = 12) {
        const key = `${kind}|${repeatX}|${repeatY}`;
        if (_s3dTexCache.has(key)) return _s3dTexCache.get(key);
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');

        if (kind === 'wet_asphalt') {
            ctx.fillStyle = '#171b23';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 8000; i++) {
                const v = 16 + Math.floor(Math.random() * 28);
                ctx.fillStyle = `rgb(${v},${v+2},${v+6})`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
            for (let p = 0; p < 16; p++) {
                const x = Math.random() * 512, y = Math.random() * 512;
                const rx = 26 + Math.random() * 72, ry = 14 + Math.random() * 44;
                const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
                g.addColorStop(0, 'rgba(135, 195, 245, 0.28)');
                g.addColorStop(0.65, 'rgba(30, 52, 78, 0.16)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = 'rgba(212, 175, 55, 0.16)';
            ctx.fillRect(248, 0, 14, 512);
        } else if (kind === 'brick_wall') {
            ctx.fillStyle = '#1d1716';
            ctx.fillRect(0, 0, 512, 512);
            const bw = 64, bh = 28;
            for (let row = 0; row < 20; row++) {
                const off = (row % 2) * (bw / 2);
                for (let col = -1; col < 10; col++) {
                    const s = 44 + Math.floor(Math.random() * 34);
                    ctx.fillStyle = `rgb(${s + 32},${s + 8},${s + 2})`;
                    ctx.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
                    ctx.fillStyle = 'rgba(0,0,0,0.16)';
                    ctx.fillRect(col * bw + off + 2, row * bh + bh - 6, bw - 4, 4);
                }
            }
        } else if (kind === 'wood_floor' || kind === 'wood_weathered') {
            const dark = kind === 'wood_weathered';
            ctx.fillStyle = dark ? '#2a211b' : '#3a2618';
            ctx.fillRect(0, 0, 512, 512);
            const ph = 32;
            for (let y = 0; y < 512; y += ph) {
                const b = (dark ? 38 : 52) + Math.floor(Math.random() * 24);
                ctx.fillStyle = dark ? `rgb(${b+12},${b+6},${b})` : `rgb(${b+28},${b+10},${b-8})`;
                ctx.fillRect(0, y, 512, ph - 2);
                for (let g = 0; g < 22; g++) {
                    ctx.fillStyle = g % 2 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,220,180,0.04)';
                    ctx.fillRect(0, y + Math.random() * ph, 512, 1);
                }
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(0, y + ph - 2, 512, 2);
                ctx.fillRect(((y * 11) % 480) + 16, y, 2, ph);
            }
        } else if (kind === 'plaster_wall' || kind === 'concrete') {
            ctx.fillStyle = kind === 'concrete' ? '#363c46' : '#313742';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 4200; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.05)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 4 + Math.random() * 14);
            }
            if (kind === 'concrete') {
                ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
                for (let p = 0; p < 512; p += 128) { ctx.strokeRect(p, 0, 128, 256); ctx.strokeRect(p, 256, 128, 256); }
            }
        } else if (kind === 'stone_tiles') {
            ctx.fillStyle = '#252a32';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 64) {
                for (let x = 0; x < 512; x += 64) {
                    const s = 54 + Math.floor(Math.random() * 24);
                    ctx.fillStyle = `rgb(${s},${s+3},${s+8})`;
                    ctx.fillRect(x + 2, y + 2, 60, 60);
                }
            }
        } else if (kind === 'hospital_tile') {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 64) {
                for (let x = 0; x < 512; x += 64) {
                    ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#dbe4ee' : '#cfdbe8';
                    ctx.fillRect(x + 1, y + 1, 62, 62);
                }
            }
        } else if (kind === 'scifi_metal') {
            ctx.fillStyle = '#1b2533';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 2) {
                ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
                ctx.fillRect(0, y, 512, 1);
            }
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'; ctx.lineWidth = 2;
            for (let x = 0; x < 512; x += 128) for (let y = 0; y < 512; y += 128) ctx.strokeRect(x + 4, y + 4, 120, 120);
        } else if (kind === 'desert_sand' || kind === 'beach_sand') {
            const beach = kind === 'beach_sand';
            ctx.fillStyle = beach ? '#b99c74' : '#96653f';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 12) {
                ctx.strokeStyle = y % 24 === 0 ? 'rgba(255, 240, 200, 0.18)' : 'rgba(58, 32, 14, 0.16)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                for (let x = 0; x <= 512; x += 32) {
                    const dy = Math.sin(x * 0.03 + y * 0.05) * 6;
                    if (x === 0) ctx.moveTo(x, y + dy); else ctx.lineTo(x, y + dy);
                }
                ctx.stroke();
            }
            for (let i = 0; i < 3500; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,240,210,0.07)' : 'rgba(40,20,8,0.07)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
        } else if (kind === 'water_waves') {
            ctx.fillStyle = '#092038';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 10) {
                ctx.strokeStyle = y % 20 === 0 ? 'rgba(125, 211, 252, 0.18)' : 'rgba(4, 14, 28, 0.35)';
                ctx.lineWidth = 3;
                ctx.beginPath();
                for (let x = 0; x <= 512; x += 24) {
                    const dy = Math.sin(x * 0.04 + y * 0.08) * 4;
                    if (x === 0) ctx.moveTo(x, y + dy); else ctx.lineTo(x, y + dy);
                }
                ctx.stroke();
            }
        } else if (kind === 'forest_moss') {
            ctx.fillStyle = '#1c2d1e';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 5500; i++) {
                const pick = i % 3;
                ctx.fillStyle = pick === 0 ? 'rgba(52, 108, 58, 0.28)' : (pick === 1 ? 'rgba(82, 60, 36, 0.25)' : 'rgba(14, 28, 16, 0.32)');
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 7, 3 + Math.random() * 7);
            }
        } else {
            ctx.fillStyle = '#272c36';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 2500; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
            }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.needsUpdate = true;
        _s3dTexCache.set(key, tex);
        return tex;
    }

    function forceShot3DRenderNow() {
        if (s3d.mode === 'webgl' && s3d.renderer && s3d.scene && s3d.camera) {
            s3d.renderer.render(s3d.scene, s3d.camera);
        } else if (s3d.mode === 'canvas3d' && s3d.canvas2d && s3d.ctx2d) {
            renderCanvas3DFrame(s3d.ctx2d, s3d.canvas2d.width, s3d.canvas2d.height);
        }
    }

    // Moteur unifié des 14 décors 3D réalistes (WebGL Three.js + déclenchement Canvas3D)
    rebuildShot3DEnvironment = function() {
        try {
            const env = document.getElementById('s3dEnv')?.value || 'street';
            if (s3d.mode === 'canvas3d') {
                forceShot3DRenderNow();
                return;
            }
            if (s3d.mode !== 'webgl' || !s3d.envGroup || !window.THREE) return;
            clearThreeGroup(s3d.envGroup);

            const addMesh = (geo, mat, x, y, z, rx = 0, ry = 0, cast = true, recv = true) => {
                const m = new THREE.Mesh(geo, mat);
                m.position.set(x, y, z);
                if (rx) m.rotation.x = rx;
                if (ry) m.rotation.y = ry;
                m.castShadow = cast;
                m.receiveShadow = recv;
                s3d.envGroup.add(m);
                return m;
            };
            const addFloor = (texKind, repX, repY, rough, metal, color = '#ffffff', w = 64, d = 64, y = 0, z = 0) => {
                const t = getCached3DTexture(texKind, repX, repY);
                const mat = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.04, roughness: rough, metalness: metal, color });
                return addMesh(new THREE.PlaneGeometry(w, d), mat, 0, y, z, -Math.PI / 2, 0, false, true);
            };
            const addLampLight = (col, intensity, dist, x, y, z) => {
                const pl = new THREE.PointLight(col, intensity, dist, 1.8);
                pl.position.set(x, y, z);
                s3d.envGroup.add(pl);
            };

            if (env === 'street') {
                addFloor('wet_asphalt', 14, 14, 0.24, 0.28);
                // Trottoirs gauche & droite
                const swMat = new THREE.MeshStandardMaterial({ map: getCached3DTexture('concrete', 12, 2), roughness: 0.75 });
                addMesh(new THREE.BoxGeometry(4.5, 0.18, 44), swMat, -7.2, 0.09, -4, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(4.5, 0.18, 44), swMat, 7.2, 0.09, -4, 0, 0, false, true);

                const bTex = getCached3DTexture('brick_wall', 2, 3);
                const bMat = new THREE.MeshStandardMaterial({ map: bTex, bumpMap: bTex, bumpScale: 0.06, roughness: 0.82 });
                const corniceMat = new THREE.MeshStandardMaterial({ color: '#333a45', roughness: 0.7 });
                const winWarm = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: 1.1 });
                const winCool = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 0.7 });

                [[-10.2, -4, 10], [-10.2, 4, 8], [-10.2, -12, 12], [10.2, -4, 11], [10.2, 4, 9], [10.2, -12, 13], [-5.2, -18, 12], [5.2, -18, 10]].forEach(([x, z, h], idx) => {
                    addMesh(new THREE.BoxGeometry(5.6, h, 6.2), bMat, x, h / 2, z);
                    addMesh(new THREE.BoxGeometry(6.0, 0.35, 6.5), corniceMat, x, h + 0.15, z, 0, 0, false, false);
                    for (let wy = 2.4; wy < h - 1.2; wy += 2.2) {
                        [-1.4, 1.4].forEach((dz, wi) => {
                            const wm = (idx + wi) % 3 === 0 ? winCool : winWarm;
                            if (Math.abs(x) > 8) {
                                addMesh(new THREE.BoxGeometry(0.12, 1.25, 0.9), wm, x > 0 ? x - 2.82 : x + 2.82, wy, z + dz, 0, 0, false, false);
                            } else {
                                addMesh(new THREE.BoxGeometry(0.95, 1.25, 0.12), wm, x + dz, wy, z + 3.12, 0, 0, false, false);
                            }
                        });
                    }
                });
                const poleMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.3 });
                const bulbMat = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 2.2 });
                [[-5.3, -1.5], [5.3, -6.5], [-5.3, -11]].forEach(([x, z]) => {
                    addMesh(new THREE.CylinderGeometry(0.07, 0.11, 5.2, 10), poleMat, x, 2.6, z);
                    addMesh(new THREE.BoxGeometry(0.85, 0.08, 0.12), poleMat, x + (x < 0 ? 0.38 : -0.38), 5.1, z);
                    addMesh(new THREE.SphereGeometry(0.22, 12, 12), bulbMat, x + (x < 0 ? 0.75 : -0.75), 5.0, z, 0, 0, false, false);
                    addLampLight('#7dd3fc', 1.4, 14, x + (x < 0 ? 0.75 : -0.75), 4.6, z);
                });

            } else if (env === 'interior') {
                addFloor('wood_floor', 8, 8, 0.42, 0.08);
                const wTex = getCached3DTexture('plaster_wall', 3, 2);
                const wallMat = new THREE.MeshStandardMaterial({ map: wTex, bumpMap: wTex, bumpScale: 0.03, roughness: 0.85 });
                const trimMat = new THREE.MeshStandardMaterial({ color: '#1f1916', roughness: 0.6 });
                addMesh(new THREE.BoxGeometry(16, 6.2, 0.3), wallMat, 0, 3.1, -5.5, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.3, 6.2, 14), wallMat, -7.8, 3.1, 1, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.3, 6.2, 14), wallMat, 7.8, 3.1, 1, 0, 0, false, true);
                // Plinthes + poutres plafond
                addMesh(new THREE.BoxGeometry(15.6, 0.22, 0.36), trimMat, 0, 0.11, -5.46, 0, 0, false, true);
                [-2.5, 1.5].forEach(bz => addMesh(new THREE.BoxGeometry(16, 0.28, 0.32), trimMat, 0, 6.0, bz));
                // Grande verrière industrielle avec croisillons
                const glassMat = new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#38bdf8', emissiveIntensity: 0.65, roughness: 0.1 });
                addMesh(new THREE.PlaneGeometry(5.6, 3.4), glassMat, 0, 3.2, -5.32, 0, 0, false, false);
                for (let gx = -2.8; gx <= 2.81; gx += 1.4) addMesh(new THREE.BoxGeometry(0.08, 3.5, 0.12), trimMat, gx, 3.2, -5.28);
                for (let gy = 1.5; gy <= 4.91; gy += 1.13) addMesh(new THREE.BoxGeometry(5.7, 0.08, 0.12), trimMat, 0, gy, -5.28);
                // Tapis central + lampadaire chaud
                addMesh(new THREE.BoxGeometry(4.6, 0.03, 3.2), new THREE.MeshStandardMaterial({ color: '#4c1d24', roughness: 0.95 }), 0, 0.015, -0.5, 0, 0, false, true);
                addMesh(new THREE.CylinderGeometry(0.04, 0.05, 1.85, 8), trimMat, -4.6, 0.92, -3.8);
                addMesh(new THREE.ConeGeometry(0.34, 0.38, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 1.4, side: THREE.DoubleSide }), -4.6, 1.9, -3.8, 0, 0, false, false);
                addLampLight('#fbbf24', 1.5, 11, -4.6, 1.75, -3.8);

            } else if (env === 'bar') {
                addFloor('wood_floor', 10, 10, 0.38, 0.12);
                const bTex = getCached3DTexture('brick_wall', 4, 2);
                const wallMat = new THREE.MeshStandardMaterial({ map: bTex, bumpMap: bTex, bumpScale: 0.05, roughness: 0.85 });
                addMesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat, 0, 3, -5.5, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.3, 6, 14), wallMat, -7.8, 3, 1, 0, 0, false, true);
                // Comptoir bois + plateau verni + barre laiton
                addMesh(new THREE.BoxGeometry(8.2, 1.1, 0.95), new THREE.MeshStandardMaterial({ color: '#3b2214', roughness: 0.55 }), 0, 0.55, -3.1);
                addMesh(new THREE.BoxGeometry(8.5, 0.08, 1.15), new THREE.MeshStandardMaterial({ color: '#5c341d', roughness: 0.22, metalness: 0.15 }), 0, 1.14, -3.1);
                addMesh(new THREE.CylinderGeometry(0.03, 0.03, 8.2, 8), new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.85, roughness: 0.25 }), 0, 0.22, -2.5, 0, 0, false, false);
                // Étagère arrière & bouteilles
                addMesh(new THREE.BoxGeometry(6.8, 0.1, 0.45), new THREE.MeshStandardMaterial({ color: '#261710', roughness: 0.6 }), 0, 2.2, -5.1);
                const botCols = ['#10b981', '#f59e0b', '#ef4444', '#38bdf8', '#a855f7'];
                for (let bx = -2.8; bx <= 2.8; bx += 0.55) {
                    const c = botCols[Math.abs(Math.round(bx * 3)) % botCols.length];
                    addMesh(new THREE.CylinderGeometry(0.06, 0.08, 0.44, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.15 }), bx, 2.46, -5.1, 0, 0, false, false);
                }
                // Néon + suspensions chaudes
                addMesh(new THREE.BoxGeometry(3.1, 0.46, 0.1), new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#ec4899', emissiveIntensity: 2.0 }), 0, 3.85, -5.3, 0, 0, false, false);
                addLampLight('#f472b6', 1.3, 12, 0, 3.6, -4.6);
                [-2.6, -0.9, 0.9, 2.6].forEach(sx => {
                    addMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 8), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.8 }), sx, 0.36, -1.9);
                    addMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 14), new THREE.MeshStandardMaterial({ color: '#881337', roughness: 0.45 }), sx, 0.76, -1.9);
                });

            } else if (env === 'harbor') {
                addFloor('wet_asphalt', 12, 6, 0.28, 0.24, '#ffffff', 64, 24, 0, 8);
                const wTex = getCached3DTexture('water_waves', 16, 10);
                addMesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshStandardMaterial({ map: wTex, bumpMap: wTex, bumpScale: 0.08, color: '#0c2d4a', roughness: 0.14, metalness: 0.75 }), 0, -0.32, -24, -Math.PI / 2, 0, false, true);
                // Bordure de quai & bollards
                const edgeMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.8 });
                addMesh(new THREE.BoxGeometry(64, 0.42, 0.5), edgeMat, 0, -0.05, -4.0);
                [-6, -2, 2, 6].forEach(bx => addMesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7 }), bx, 0.28, -3.7));
                // Conteneurs maritimes
                const contCols = ['#991b1b', '#1e3a8a', '#065f46', '#b45309'];
                [[-8.5, -1.2, 0, 1.25], [-8.5, -1.2, 1, 3.75], [8.5, -1.8, 2, 1.25], [4.2, -3.1, 3, 1.25]].forEach(([x, z, ci, y]) => {
                    addMesh(new THREE.BoxGeometry(3.2, 2.45, 6.0), new THREE.MeshStandardMaterial({ color: contCols[ci], roughness: 0.65, metalness: 0.35 }), x, y, z);
                });
                // Phare sur la digue au loin
                addMesh(new THREE.CylinderGeometry(0.45, 0.8, 8.5, 14), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 }), 0, 3.9, -18);
                addMesh(new THREE.SphereGeometry(0.42, 12, 12), new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 2.5 }), 0, 8.4, -18, 0, 0, false, false);
                addLampLight('#fde047', 1.8, 22, 0, 8.4, -17.5);

            } else if (env === 'cathedral') {
                addFloor('stone_tiles', 12, 12, 0.58, 0.1);
                const sTex = getCached3DTexture('stone_tiles', 2, 5);
                const stoneMat = new THREE.MeshStandardMaterial({ map: sTex, bumpMap: sTex, bumpScale: 0.06, color: '#64748b', roughness: 0.88 });
                for (let z = -12; z <= 4; z += 4) {
                    [-5.2, 5.2].forEach(x => {
                        addMesh(new THREE.CylinderGeometry(0.44, 0.52, 9.8, 14), stoneMat, x, 4.9, z);
                        addMesh(new THREE.BoxGeometry(1.3, 0.5, 1.3), stoneMat, x, 0.25, z);
                    });
                    addMesh(new THREE.BoxGeometry(11.4, 0.72, 0.72), stoneMat, 0, 9.8, z);
                }
                // Mur du fond & rosace lumineuse
                addMesh(new THREE.BoxGeometry(14, 11, 0.5), stoneMat, 0, 5.5, -14.5, 0, 0, false, true);
                addMesh(new THREE.CircleGeometry(2.9, 28), new THREE.MeshStandardMaterial({ color: '#60a5fa', emissive: '#3b82f6', emissiveIntensity: 1.4 }), 0, 5.6, -14.1, 0, 0, false, false);
                addLampLight('#60a5fa', 1.8, 18, 0, 5.6, -13.0);
                // Autel & candélabres
                addMesh(new THREE.BoxGeometry(2.8, 1.05, 1.2), stoneMat, 0, 0.52, -7.5);
                [-1.8, 1.8].forEach(cx => {
                    addMesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 2.2 }), cx, 1.35, -7.2, 0, 0, false, false);
                    addLampLight('#f59e0b', 1.1, 8, cx, 1.5, -7.2);
                });

            } else if (env === 'train') {
                addFloor('wet_asphalt', 12, 8, 0.35, 0.18, '#cbd5e1', 50, 26, 0, 7);
                addMesh(new THREE.PlaneGeometry(50, 0.28), new THREE.MeshBasicMaterial({ color: '#facc15' }), 0, 0.02, -4.4, -Math.PI / 2, 0, false, false);
                // Fossé des voies + rails + traverses
                addMesh(new THREE.PlaneGeometry(50, 12), new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.95 }), 0, -0.55, -10, -Math.PI / 2, 0, false, true);
                const railMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.2 });
                addMesh(new THREE.BoxGeometry(50, 0.09, 0.11), railMat, 0, -0.45, -6.2, 0, 0, false, false);
                addMesh(new THREE.BoxGeometry(50, 0.09, 0.11), railMat, 0, -0.45, -7.7, 0, 0, false, false);
                const tieMat = new THREE.MeshStandardMaterial({ color: '#3b2b20', roughness: 0.9 });
                for (let tx = -16; tx <= 16; tx += 1.2) addMesh(new THREE.BoxGeometry(0.24, 0.08, 2.2), tieMat, tx, -0.5, -6.95, 0, 0, false, false);
                // Marquise, piliers & horloge lumineuse
                const steel = new THREE.MeshStandardMaterial({ color: '#2a3441', metalness: 0.65, roughness: 0.38 });
                [-7, 0, 7].forEach(x => addMesh(new THREE.CylinderGeometry(0.15, 0.2, 5.4, 10), steel, x, 2.7, -2.2));
                addMesh(new THREE.BoxGeometry(24, 0.24, 6.5), steel, 0, 5.4, -1.5);
                addMesh(new THREE.CylinderGeometry(0.48, 0.48, 0.14, 24), new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 1.5 }), 0, 4.15, -2.1, Math.PI / 2, 0, false, false);
                addLampLight('#fde68a', 1.4, 14, 0, 4.0, -1.6);

            } else if (env === 'mars') {
                addFloor('scifi_metal', 14, 14, 0.36, 0.58);
                const tTex = getCached3DTexture('scifi_metal', 2, 4);
                const towerMat = new THREE.MeshStandardMaterial({ map: tTex, bumpMap: tTex, bumpScale: 0.05, metalness: 0.65, roughness: 0.32 });
                const neonCyan = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 2.0 });
                const neonAmb = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.8 });
                [[-7.5, -7, 11], [7.8, -8, 13], [0, -14, 16], [-11, -12, 9]].forEach(([x, z, h], idx) => {
                    addMesh(new THREE.BoxGeometry(3.2, h, 3.2), towerMat, x, h / 2, z);
                    addMesh(new THREE.BoxGeometry(0.2, h * 0.82, 0.2), idx % 2 === 0 ? neonCyan : neonAmb, x, h / 2, z + 1.66, 0, 0, false, false);
                });
                const dome = new THREE.Mesh(
                    new THREE.SphereGeometry(5.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
                    new THREE.MeshStandardMaterial({ color: '#0e7490', transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.5 })
                );
                dome.position.set(8, 0, -14);
                s3d.envGroup.add(dome);
                addLampLight('#06b6d4', 1.5, 16, 0, 3.5, -8);

            } else if (env === 'desert') {
                addFloor('desert_sand', 14, 14, 0.92, 0.04);
                const rTex = getCached3DTexture('desert_sand', 3, 2);
                const rockMat = new THREE.MeshStandardMaterial({ map: rTex, bumpMap: rTex, bumpScale: 0.08, color: '#b47448', roughness: 0.94 });
                [[-8.5, -9, 4.5], [9.5, -11, 5.8], [-2, -16, 7.2], [12, -5, 3.2]].forEach(([x, z, s]) => {
                    addMesh(new THREE.CylinderGeometry(s * 0.62, s, s * 1.15, 8), rockMat, x, s * 0.55, z);
                });
                // Cactus saguaro & clôture bois
                const cacMat = new THREE.MeshStandardMaterial({ color: '#2d5a3c', roughness: 0.85 });
                [[-4.8, -3.5], [5.4, -4.8], [-6.2, 1.8]].forEach(([cx, cz]) => {
                    addMesh(new THREE.CylinderGeometry(0.18, 0.22, 2.6, 8), cacMat, cx, 1.3, cz);
                    addMesh(new THREE.CylinderGeometry(0.12, 0.14, 0.9, 8), cacMat, cx + 0.34, 1.65, cz, 0, 0);
                });

            } else if (env === 'forest') {
                addFloor('forest_moss', 16, 16, 0.94, 0.02);
                const trTex = getCached3DTexture('wood_weathered', 1, 3);
                const trunkMat = new THREE.MeshStandardMaterial({ map: trTex, bumpMap: trTex, bumpScale: 0.07, color: '#5c4033', roughness: 0.95 });
                const leafDark = new THREE.MeshStandardMaterial({ color: '#143824', roughness: 0.88 });
                const leafMid = new THREE.MeshStandardMaterial({ color: '#1e4d30', roughness: 0.88 });
                [[-6, -4], [-4, -9], [5, -6], [7.5, -10], [0, -11.5], [-9, -8], [9, -4], [-7.5, 2], [7.5, 2], [-2.5, -13], [3, -13]].forEach(([x, z], i) => {
                    const h = 4.2 + (i % 3) * 1.4;
                    addMesh(new THREE.CylinderGeometry(0.18, 0.34, h, 8), trunkMat, x, h / 2, z);
                    addMesh(new THREE.ConeGeometry(1.9, 3.2, 9), leafDark, x, h + 0.4, z);
                    addMesh(new THREE.ConeGeometry(1.45, 2.8, 9), leafMid, x, h + 1.8, z);
                    addMesh(new THREE.ConeGeometry(0.9, 2.2, 9), leafDark, x, h + 3.0, z);
                });
                // Rochers moussus
                const rockMat = new THREE.MeshStandardMaterial({ color: '#3b4440', roughness: 0.92 });
                [[-3.2, -2.5, 0.65], [3.8, -3.1, 0.8]].forEach(([rx, rz, rs]) => addMesh(new THREE.DodecahedronGeometry(rs, 0), rockMat, rx, rs * 0.5, rz));

            } else if (env === 'beach') {
                addFloor('beach_sand', 14, 10, 0.88, 0.04, '#ffffff', 70, 26, 0, 9);
                const wTex = getCached3DTexture('water_waves', 16, 12);
                addMesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshStandardMaterial({ map: wTex, bumpMap: wTex, bumpScale: 0.07, color: '#0d3b66', roughness: 0.16, metalness: 0.65 }), 0, -0.18, -22, -Math.PI / 2, 0, false, true);
                // Écume
                addMesh(new THREE.PlaneGeometry(70, 1.2), new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.42 }), 0, 0.02, -3.5, -Math.PI / 2, 0, false, false);
                // Ponton en bois sur pilotis
                const pierMat = new THREE.MeshStandardMaterial({ map: getCached3DTexture('wood_weathered', 2, 6), roughness: 0.82 });
                addMesh(new THREE.BoxGeometry(2.6, 0.16, 14), pierMat, -4.5, 0.72, -7);
                [-2, -6, -10, -13].forEach(pz => {
                    addMesh(new THREE.CylinderGeometry(0.11, 0.13, 1.3, 8), pierMat, -5.6, 0.35, pz);
                    addMesh(new THREE.CylinderGeometry(0.11, 0.13, 1.3, 8), pierMat, -3.4, 0.35, pz);
                });
                // Falaises à droite
                const cliffMat = new THREE.MeshStandardMaterial({ map: getCached3DTexture('stone_tiles', 3, 3), color: '#64748b', roughness: 0.92 });
                addMesh(new THREE.CylinderGeometry(4.2, 6.5, 11, 7), cliffMat, 11, 5.2, -12);

            } else if (env === 'rooftop') {
                addFloor('concrete', 10, 10, 0.78, 0.08, '#ffffff', 22, 22, 0, 0);
                const parMat = new THREE.MeshStandardMaterial({ map: getCached3DTexture('concrete', 6, 1), roughness: 0.85 });
                addMesh(new THREE.BoxGeometry(22, 1.15, 0.45), parMat, 0, 0.57, -10.8);
                addMesh(new THREE.BoxGeometry(0.45, 1.15, 22), parMat, -10.8, 0.57, 0);
                addMesh(new THREE.BoxGeometry(0.45, 1.15, 22), parMat, 10.8, 0.57, 0);
                // Blocs climatisation & antenne
                const acMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.5, roughness: 0.45 });
                addMesh(new THREE.BoxGeometry(2.2, 1.3, 1.4), acMat, -6.5, 0.65, -7.5);
                addMesh(new THREE.BoxGeometry(1.6, 1.1, 1.2), acMat, 6.2, 0.55, -8.0);
                // Skyline lointaine illuminée
                const skyMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.6 });
                const glowWin = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 1.2 });
                [[-14, -24, 18], [-7, -26, 24], [1, -28, 28], [9, -25, 20], [16, -23, 16]].forEach(([x, z, h]) => {
                    addMesh(new THREE.BoxGeometry(4.8, h, 4.8), skyMat, x, h / 2 - 8, z, 0, 0, false, false);
                    addMesh(new THREE.BoxGeometry(3.6, 0.35, 0.1), glowWin, x, h - 10, z + 2.45, 0, 0, false, false);
                });

            } else if (env === 'hospital') {
                addFloor('hospital_tile', 10, 10, 0.22, 0.12);
                const wallMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.65 });
                const dadoMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.55 });
                addMesh(new THREE.BoxGeometry(0.3, 4.4, 26), wallMat, -3.8, 2.2, -4, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.3, 4.4, 26), wallMat, 3.8, 2.2, -4, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.34, 1.15, 26), dadoMat, -3.78, 0.58, -4, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(0.34, 1.15, 26), dadoMat, 3.78, 0.58, -4, 0, 0, false, true);
                addMesh(new THREE.BoxGeometry(8, 0.25, 26), wallMat, 0, 4.4, -4, 0, 0, false, false);
                // Néons plafonniers froids
                const neonMat = new THREE.MeshStandardMaterial({ color: '#f0f9ff', emissive: '#bae6fd', emissiveIntensity: 2.0 });
                [-10, -4, 2].forEach(nz => {
                    addMesh(new THREE.BoxGeometry(1.8, 0.08, 0.45), neonMat, 0, 4.25, nz, 0, 0, false, false);
                    addLampLight('#e0f2fe', 1.1, 10, 0, 3.9, nz);
                });

            } else if (env === 'saloon') {
                addFloor('desert_sand', 14, 14, 0.95, 0.02, '#a67b5b');
                const wTex = getCached3DTexture('wood_weathered', 3, 3);
                const woodMat = new THREE.MeshStandardMaterial({ map: wTex, bumpMap: wTex, bumpScale: 0.06, color: '#7c5338', roughness: 0.88 });
                const darkWood = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.85 });
                // Façades de ville western à gauche et à droite
                [[-7.8, -4, 6.2], [-7.8, 3.5, 5.2], [7.8, -4, 6.8], [7.8, 3.5, 5.4]].forEach(([x, z, h]) => {
                    addMesh(new THREE.BoxGeometry(4.5, h, 6.4), woodMat, x, h / 2, z);
                    // Porche couvert
                    const px = x < 0 ? x + 2.9 : x - 2.9;
                    addMesh(new THREE.BoxGeometry(1.8, 0.16, 6.4), darkWood, px, 3.1, z);
                    addMesh(new THREE.BoxGeometry(1.8, 0.22, 6.4), darkWood, px, 0.11, z);
                    [-2.6, 2.6].forEach(dz => addMesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), darkWood, px + (x < 0 ? 0.75 : -0.75), 1.5, z + dz));
                });
                // Lanterne chaude
                addMesh(new THREE.SphereGeometry(0.16, 10, 10), new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#f59e0b', emissiveIntensity: 2.2 }), -4.3, 2.7, -4, 0, 0, false, false);
                addLampLight('#fb923c', 1.5, 14, -4.1, 2.6, -4);

            } else {
                // Studio Photo Cyclorama
                addFloor('studio', 10, 10, 0.72, 0.06);
                const cyc = new THREE.Mesh(
                    new THREE.PlaneGeometry(24, 10),
                    new THREE.MeshStandardMaterial({ color: '#2b313d', roughness: 0.85 })
                );
                cyc.position.set(0, 5, -9); cyc.receiveShadow = true;
                s3d.envGroup.add(cyc);
            }

            forceShot3DRenderNow();
        } catch (err) {
            console.error('Erreur rebuildShot3DEnvironment :', err);
            showToast('⚠️ Erreur décor 3D : ' + err.message);
        }
    };

    // Rendu immédiat après changement d'accessoires, éclairage ou météo
    const _v721_rebuildShot3DProps = rebuildShot3DProps;
    rebuildShot3DProps = function() {
        _v721_rebuildShot3DProps();
        forceShot3DRenderNow();
    };

    // Amélioration de l'éclairage WebGL (brouillard équilibré pour voir les décors détaillés + ombres 2048)
    const _v721_applyShot3DLighting = applyShot3DLighting;
    applyShot3DLighting = function() {
        _v721_applyShot3DLighting();
        if (s3d.mode === 'webgl' && s3d.scene && s3d.scene.fog) {
            const w = document.getElementById('s3dWeather')?.value || 'none';
            if (w !== 'mist') {
                s3d.scene.fog.density = Math.min(s3d.scene.fog.density, 0.024);
            }
        }
        forceShot3DRenderNow();
    };

    // Mise à niveau complète du moteur Canvas 3D hors-ligne pour les 14 décors + 8 accessoires
    const _v721_renderCanvas3DFrame = renderCanvas3DFrame;
    renderCanvas3DFrame = function(ctx, W, H) {
        const env = document.getElementById('s3dEnv')?.value || 'street';
        const prop = document.getElementById('s3dProp')?.value || 'none';
        _v721_renderCanvas3DFrame(ctx, W, H);

        // Ajoute le rendu des nouveaux décors & accessoires si le fallback Canvas3D est actif
        const extraEnvs = ['bar', 'harbor', 'cathedral', 'train', 'beach', 'rooftop', 'hospital', 'saloon'];
        const extraProps = ['car', 'bench', 'desk', 'crates'];
        if (!extraEnvs.includes(env) && !extraProps.includes(prop)) return;

        ctx.save();
        if (env === 'bar') {
            ctx.fillStyle = 'rgba(59, 34, 20, 0.82)'; ctx.fillRect(W * 0.14, H * 0.44, W * 0.72, H * 0.18);
            ctx.fillStyle = '#ec4899'; ctx.fillRect(W * 0.36, H * 0.22, W * 0.28, H * 0.045);
        } else if (env === 'harbor') {
            ctx.fillStyle = 'rgba(12, 45, 74, 0.75)'; ctx.fillRect(0, H * 0.42, W, H * 0.14);
            ctx.fillStyle = '#991b1b'; ctx.fillRect(W * 0.06, H * 0.28, W * 0.18, H * 0.22);
            ctx.fillStyle = '#065f46'; ctx.fillRect(W * 0.76, H * 0.30, W * 0.18, H * 0.20);
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.24, 9, 0, Math.PI * 2); ctx.fill();
        } else if (env === 'cathedral') {
            ctx.fillStyle = 'rgba(100, 116, 139, 0.7)';
            [0.14, 0.28, 0.72, 0.86].forEach(rx => ctx.fillRect(W * rx - 14, H * 0.08, 28, H * 0.52));
            ctx.fillStyle = 'rgba(96, 165, 250, 0.55)'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.26, H * 0.12, 0, Math.PI * 2); ctx.fill();
        } else if (env === 'train') {
            ctx.fillStyle = 'rgba(42, 52, 65, 0.85)'; ctx.fillRect(W * 0.1, H * 0.14, W * 0.8, H * 0.05);
            ctx.fillStyle = '#facc15'; ctx.fillRect(0, H * 0.58, W, 4);
            ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.25, 16, 0, Math.PI * 2); ctx.fill();
        } else if (env === 'beach') {
            ctx.fillStyle = 'rgba(13, 59, 102, 0.78)'; ctx.fillRect(0, H * 0.40, W, H * 0.14);
            ctx.fillStyle = 'rgba(224, 242, 254, 0.45)'; ctx.fillRect(0, H * 0.53, W, 5);
            ctx.fillStyle = '#64748b'; ctx.fillRect(W * 0.74, H * 0.18, W * 0.26, H * 0.34);
        } else if (env === 'rooftop') {
            ctx.fillStyle = '#0f172a';
            [[0.08,0.16,0.12,0.34],[0.24,0.10,0.14,0.40],[0.44,0.06,0.14,0.44],[0.64,0.14,0.14,0.36],[0.82,0.20,0.12,0.30]].forEach(([x,y,w,h]) => ctx.fillRect(W*x, H*y, W*w, H*h));
            ctx.fillStyle = '#475569'; ctx.fillRect(0, H * 0.48, W, H * 0.06);
        } else if (env === 'hospital') {
            ctx.fillStyle = 'rgba(203, 213, 225, 0.22)'; ctx.fillRect(W * 0.18, H * 0.14, W * 0.64, H * 0.46);
            ctx.fillStyle = '#e0f2fe'; ctx.fillRect(W * 0.42, H * 0.16, W * 0.16, 8);
        } else if (env === 'saloon') {
            ctx.fillStyle = 'rgba(124, 83, 56, 0.85)';
            ctx.fillRect(W * 0.04, H * 0.18, W * 0.22, H * 0.38);
            ctx.fillRect(W * 0.74, H * 0.18, W * 0.22, H * 0.38);
        }

        if (prop === 'car') {
            ctx.fillStyle = '#1e293b'; ctx.fillRect(W * 0.16, H * 0.54, W * 0.26, H * 0.12);
            ctx.fillStyle = '#fef08a'; ctx.fillRect(W * 0.41, H * 0.57, 10, 10);
        } else if (prop === 'bench') {
            ctx.fillStyle = '#5c3d2e'; ctx.fillRect(W * 0.38, H * 0.56, W * 0.24, H * 0.06);
        } else if (prop === 'desk') {
            ctx.fillStyle = '#473325'; ctx.fillRect(W * 0.36, H * 0.54, W * 0.28, H * 0.11);
        } else if (prop === 'crates') {
            ctx.fillStyle = '#6b4f35'; ctx.fillRect(W * 0.24, H * 0.54, W * 0.1, H * 0.11);
            ctx.fillStyle = '#334155'; ctx.fillRect(W * 0.66, H * 0.54, W * 0.08, H * 0.12);
        }
        ctx.restore();
    };

    // Assurer que le mode 3D est visible AVANT d'initialiser/redimensionner WebGL à l'ouverture
    const _v721_openShot3DStudio = openShot3DStudio;
    openShot3DStudio = async function(sceneId = null) {
        document.getElementById('s3dStage3DWrap')?.classList.remove('hidden');
        document.getElementById('s3dStageStillWrap')?.classList.add('hidden');
        await _v721_openShot3DStudio(sceneId);
        rebuildShot3DEnvironment();
        rebuildShot3DProps();
        applyShot3DLighting();
        rebuildShot3DWeather();
        resizeShot3DRenderer();
        forceShot3DRenderNow();
    };

    // =========================================================================
    // V73 : THÉÂTRE 2.5D (FIGURINES SP-STUDIO EXPRESSIVES ÉCLAIRÉES EN DÉCOR 3D)
    // =========================================================================
    s3d.faceCamera25D = true;

    const THEATRE_25D_EXPR = {
        default:   null,
        happy:     { eyes: 'happy',   mouth: 'smile' },
        laugh:     { eyes: 'happy',   mouth: 'laugh' },
        angry:     { eyes: 'angry',   mouth: 'frown' },
        surprised: { eyes: 'wide',    mouth: 'surprised' },
        sad:       { eyes: 'tired',   mouth: 'pout' },
        smirk:     { eyes: 'normal',  mouth: 'smirk' },
        serious:   { eyes: 'serious', mouth: 'neutral' },
        wink:      { eyes: 'wink',    mouth: 'smile' }
    };

    function getTheatre25DSpConfig(charObj) {
        if (charObj && typeof inferSpStateFromCharacter === 'function') {
            return { ...inferSpStateFromCharacter(charObj), bg: 'transparent' };
        }
        return { ...SP_DEFAULT_STATE, bg: 'transparent' };
    }

    function randomTheatre25DExtraSpConfig(idx) {
        const skins = ['#fde2c8', '#f6cfa6', '#e5b384', '#c98b5b', '#9c613b'];
        const hairs = ['short', 'spiky', 'long', 'bob', 'curly', 'fringe'];
        const hairCols = ['#14161a', '#3b2416', '#7c4a26', '#d9a441', '#c2410c', '#94a3b8'];
        const outfits = ['jacket', 'tshirt', 'hoodie', 'suit', 'trench', 'western'];
        const outCols = ['#334155', '#1d4ed8', '#7f1d1d', '#065f46', '#78350f', '#4c1d95'];
        const hats = ['none', 'none', 'none', 'beanie', 'cap', 'beret'];
        const pick = (arr, n) => arr[n % arr.length];
        return {
            ...SP_DEFAULT_STATE,
            bg: 'transparent',
            skinColor: pick(skins, idx * 3 + 1),
            hair: pick(hairs, idx * 2 + 1),
            hairColor: pick(hairCols, idx * 5 + 2),
            outfit: pick(outfits, idx + 1),
            outfitColor: pick(outCols, idx * 3 + 2),
            hat: pick(hats, idx),
            eyes: 'normal',
            mouth: 'neutral'
        };
    }

    function refreshActor25DSprite(actor) {
        if (!actor) return;
        const baseCfg = { ...(actor.spConfig || SP_DEFAULT_STATE), bg: 'transparent' };
        const exprOver = THEATRE_25D_EXPR[actor.expression || 'default'];
        if (exprOver) {
            baseCfg.eyes = exprOver.eyes;
            baseCfg.mouth = exprOver.mouth;
        }
        const svgUrl = buildSpStudioSVG(baseCfg);
        const img = new Image();
        img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 512; c.height = 512;
            const ctx = c.getContext('2d');
            ctx.clearRect(0, 0, 512, 512);
            ctx.save();
            // Légère ombre de découpe papier théâtre
            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = 10;
            ctx.shadowOffsetY = 4;
            if (actor.flipX) {
                ctx.translate(512, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(img, 16, 16, 480, 480);
            ctx.restore();
            actor.spriteCanvas = c;

            if (s3d.mode === 'webgl' && actor.mesh && actor.mesh.userData && actor.mesh.userData.cardMat && window.THREE) {
                const tex = new THREE.CanvasTexture(c);
                if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
                tex.needsUpdate = true;
                const mat = actor.mesh.userData.cardMat;
                if (mat.map) mat.map.dispose();
                mat.map = tex;
                mat.emissiveMap = tex;
                mat.needsUpdate = true;
            }
            forceShot3DRenderNow();
        };
        img.src = svgUrl;
    }

    function createTheatre25DFigurineMesh(actor, isSelected = false) {
        const grp = new THREE.Group();

        const placeholderCanvas = document.createElement('canvas');
        placeholderCanvas.width = 64; placeholderCanvas.height = 64;
        const tex = new THREE.CanvasTexture(placeholderCanvas);

        const cardMat = new THREE.MeshStandardMaterial({
            map: tex,
            emissiveMap: tex,
            emissive: new THREE.Color('#ffffff'),
            emissiveIntensity: 0.24,
            transparent: true,
            alphaTest: 0.12,
            roughness: 0.72,
            metalness: 0.04,
            side: THREE.DoubleSide
        });

        const card = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.78), cardMat);
        card.position.y = 0.90;
        card.castShadow = true;
        card.receiveShadow = true;

        // Socle de figurine théâtre (bois sombre + anneau doré discret si sélectionné)
        const baseMat = new THREE.MeshStandardMaterial({ color: '#1b1f27', roughness: 0.55, metalness: 0.25 });
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 24), baseMat);
        plinth.position.y = 0.03;
        plinth.castShadow = true;
        plinth.receiveShadow = true;

        const ringMat = new THREE.MeshStandardMaterial({
            color: isSelected ? '#d4af37' : '#334155',
            emissive: isSelected ? '#d4af37' : '#000000',
            emissiveIntensity: isSelected ? 0.45 : 0,
            roughness: 0.35,
            metalness: 0.65
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.016, 8, 28), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.045;

        grp.add(card, plinth, ring);
        grp.userData = { is25D: true, card, cardMat, ringMat };
        return grp;
    }

    function applyTheatre25DAttitude(actor) {
        if (!actor || !actor.mesh || !actor.mesh.userData || !actor.mesh.userData.card) return;
        const card = actor.mesh.userData.card;
        const p = actor.pose || 'stand';
        const dir = actor.flipX ? -1 : 1;
        card.rotation.set(0, 0, 0);
        card.position.y = 0.90;

        if (p === 'talk') {
            card.rotation.z = 0.05 * dir;
            card.position.y = 0.93;
        } else if (p === 'walk') {
            card.rotation.z = -0.10 * dir;
            card.position.y = 0.95;
        } else if (p === 'confront') {
            card.rotation.x = 0.09;
            card.position.y = 0.92;
        } else if (p === 'handsup') {
            card.rotation.x = -0.09;
            card.position.y = 1.06;
        } else if (p === 'sit') {
            card.position.y = 0.68;
        }
    }

    function updateAllTheatre25DBillboards() {
        if (s3d.mode !== 'webgl' || !s3d.camera) return;
        const cam = getShot3DCameraPos();
        s3d.actors.forEach(a => {
            if (!a.mesh || !a.mesh.userData || !a.mesh.userData.is25D) return;
            const manualRad = (a.rotDeg || 0) * Math.PI / 180;
            if (s3d.faceCamera25D) {
                const faceCamY = Math.atan2(cam.x - (a.x || 0), cam.z - (a.z || 0));
                a.mesh.rotation.y = faceCamY + manualRad * 0.35;
            } else {
                a.mesh.rotation.y = manualRad;
            }
        });
    }

    function updateTheatre25DSelectionRings() {
        s3d.actors.forEach((a, idx) => {
            if (a.mesh && a.mesh.userData && a.mesh.userData.ringMat) {
                const sel = idx === s3d.selectedActorIdx;
                a.mesh.userData.ringMat.color.set(sel ? '#d4af37' : '#334155');
                a.mesh.userData.ringMat.emissive.set(sel ? '#d4af37' : '#000000');
                a.mesh.userData.ringMat.emissiveIntensity = sel ? 0.45 : 0;
            }
        });
    }

    function toggleTheatre25DFaceCam(checked) {
        s3d.faceCamera25D = !!checked;
        updateAllTheatre25DBillboards();
        forceShot3DRenderNow();
    }

    function updateSelectedActor25DExpression(expr) {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.expression = expr || 'default';
        refreshActor25DSprite(cur);
    }

    function toggleSelectedActor25DFlip() {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.flipX = !cur.flipX;
        refreshActor25DSprite(cur);
        applyTheatre25DAttitude(cur);
        renderShot3DActorControls();
    }

    // Override populateShot3DActorsFromScene → crée des figurines SP-Studio 2.5D expressives !
    populateShot3DActorsFromScene = function(scene) {
        clearShot3DActors();
        const chars = (scene && scene.characterIds ? scene.characterIds : [])
            .map(id => (appState.characters || []).find(c => c.id === id))
            .filter(Boolean);

        const list = chars.length > 0 ? chars : (
            (appState.characters || []).length > 0
                ? appState.characters.slice(0, 2)
                : [
                    { name: 'Protagoniste', spStudioConfig: { ...SP_DEFAULT_STATE, outfitColor: '#2563eb', hair: 'short' } },
                    { name: 'Interlocuteur', spStudioConfig: { ...SP_DEFAULT_STATE, outfitColor: '#dc2626', hair: 'bob', skinColor: '#f6cfa6' } }
                ]
        );

        list.forEach((c, idx) => {
            const spread = list.length === 1 ? 0 : (idx - (list.length - 1) / 2) * 1.75;
            const zPos = idx % 2 === 0 ? 0.25 : -0.35;
            const actorObj = {
                name: c.name || `Acteur ${idx + 1}`,
                mesh: null,
                spConfig: getTheatre25DSpConfig(c),
                expression: 'default',
                flipX: list.length > 1 && idx % 2 === 1,
                x: spread,
                z: zPos,
                rotDeg: 0,
                scale: 1.0,
                pose: 'stand',
                spriteCanvas: null
            };
            if (s3d.mode === 'webgl' && s3d.scene && window.THREE) {
                const mesh = createTheatre25DFigurineMesh(actorObj, idx === 0);
                mesh.position.set(spread, 0, zPos);
                s3d.scene.add(mesh);
                actorObj.mesh = mesh;
            }
            applyTheatre25DAttitude(actorObj);
            s3d.actors.push(actorObj);
            refreshActor25DSprite(actorObj);
        });
        s3d.selectedActorIdx = 0;
        updateAllTheatre25DBillboards();
        renderShot3DActorControls();
    };

    // Override addBibleCharToShot3D → ajoute une figurine 2.5D du personnage de la Bible
    addBibleCharToShot3D = function() {
        const chars = appState.characters || [];
        if (chars.length === 0) { showToast("⚠️ Aucun personnage dans la Bible."); return; }
        const existingNames = new Set(s3d.actors.map(a => (a.name || '').toLowerCase()));
        const candidate = chars.find(c => !existingNames.has((c.name || '').toLowerCase())) || chars[0];
        const idx = s3d.actors.length;
        const x = (idx % 2 === 0 ? 1 : -1) * (1.2 + idx * 0.4);
        const z = -0.6;
        const actorObj = {
            name: candidate.name || 'Personnage',
            mesh: null,
            spConfig: getTheatre25DSpConfig(candidate),
            expression: 'default',
            flipX: x > 0,
            x, z, rotDeg: 0, scale: 1.0, pose: 'stand', spriteCanvas: null
        };
        if (s3d.mode === 'webgl' && s3d.scene && window.THREE) {
            const mesh = createTheatre25DFigurineMesh(actorObj, true);
            mesh.position.set(x, 0, z);
            s3d.scene.add(mesh);
            actorObj.mesh = mesh;
        }
        applyTheatre25DAttitude(actorObj);
        s3d.actors.push(actorObj);
        s3d.selectedActorIdx = s3d.actors.length - 1;
        refreshActor25DSprite(actorObj);
        updateTheatre25DSelectionRings();
        updateAllTheatre25DBillboards();
        renderShot3DActorControls();
        showToast(`🎭 Figurine 2.5D « ${actorObj.name} » ajoutée !`);
    };

    // Override addExtraShot3DActor → ajoute un figurant SP-Studio 2.5D expressif
    addExtraShot3DActor = function() {
        const idx = s3d.actors.length;
        const x = (idx % 2 === 0 ? 1 : -1) * (1.3 + idx * 0.45);
        const z = -1.2;
        const actorObj = {
            name: `Figurant ${idx + 1}`,
            mesh: null,
            spConfig: randomTheatre25DExtraSpConfig(idx),
            expression: 'default',
            flipX: x > 0,
            x, z, rotDeg: 0, scale: 1.0, pose: 'stand', spriteCanvas: null
        };
        if (s3d.mode === 'webgl' && s3d.scene && window.THREE) {
            const mesh = createTheatre25DFigurineMesh(actorObj, true);
            mesh.position.set(x, 0, z);
            s3d.scene.add(mesh);
            actorObj.mesh = mesh;
        }
        applyTheatre25DAttitude(actorObj);
        s3d.actors.push(actorObj);
        s3d.selectedActorIdx = s3d.actors.length - 1;
        refreshActor25DSprite(actorObj);
        updateTheatre25DSelectionRings();
        updateAllTheatre25DBillboards();
        renderShot3DActorControls();
    };

    // Sync controls UI with expression & flip button
    const _v721_renderShot3DActorControls = renderShot3DActorControls;
    renderShot3DActorControls = function() {
        _v721_renderShot3DActorControls();
        updateTheatre25DSelectionRings();
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        const exprEl = document.getElementById('s3dActExpr');
        if (exprEl) exprEl.value = cur.expression || 'default';
        const flipBtn = document.getElementById('s3dActFlipBtn');
        if (flipBtn) {
            flipBtn.style.background = cur.flipX ? 'rgba(6, 182, 212, 0.25)' : '';
            flipBtn.textContent = cur.flipX ? '↔️ Gauche' : '↔️ Droite';
        }
    };

    // Override updateSelectedShot3DActor for 2.5D figurines
    updateSelectedShot3DActor = function() {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.x = parseFloat(document.getElementById('s3dActX').value) || 0;
        cur.z = parseFloat(document.getElementById('s3dActZ').value) || 0;
        cur.rotDeg = parseInt(document.getElementById('s3dActRot').value, 10) || 0;
        cur.scale = parseFloat(document.getElementById('s3dActScale')?.value || '1') || 1.0;
        cur.pose = document.getElementById('s3dActPose').value;
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        const scVal = document.getElementById('s3dActScaleVal');
        if (scVal) scVal.textContent = `${cur.scale.toFixed(1)}×`;
        if (cur.mesh) {
            cur.mesh.position.x = cur.x;
            cur.mesh.position.z = cur.z;
            cur.mesh.scale.setScalar(cur.scale);
            applyTheatre25DAttitude(cur);
            updateAllTheatre25DBillboards();
        }
        forceShot3DRenderNow();
    };

    // Keep figurines facing camera whenever camera orbits or switches presets
    const _v72_updateShot3DCameraTransform = updateShot3DCameraTransform;
    updateShot3DCameraTransform = function() {
        _v72_updateShot3DCameraTransform();
        updateAllTheatre25DBillboards();
    };

    // Update Canvas3D fallback so it draws SP-Studio 2.5D figurines instead of stick mannequins!
    const _v722_renderCanvas3DFrame = renderCanvas3DFrame;
    renderCanvas3DFrame = function(ctx, W, H) {
        // Temporarily hide actors from the legacy stick-figure pass, then draw crisp 2.5D sprites on top!
        const savedActors = s3d.actors;
        s3d.actors = [];
        _v722_renderCanvas3DFrame(ctx, W, H);
        s3d.actors = savedActors;

        const focal = parseInt(document.getElementById('s3dFocal')?.value, 10) || 35;
        const cam = getShot3DCameraPos();
        const fx = s3d.target.x - cam.x, fy = s3d.target.y - cam.y, fz = s3d.target.z - cam.z;
        const flen = Math.hypot(fx, fy, fz) || 1;
        const F = [fx / flen, fy / flen, fz / flen];
        let rx = -F[2], rz = F[0];
        const rlen = Math.hypot(rx, rz) || 1;
        let R = [rx / rlen, 0, rz / rlen];
        let U = [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]];
        const fScale = (H / 2) / Math.tan(Math.atan(24 / (2 * focal)));

        const proj = (x, y, z) => {
            const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
            const cz = dx * F[0] + dy * F[1] + dz * F[2];
            if (cz <= 0.15) return null;
            const cx = dx * R[0] + dy * R[1] + dz * R[2];
            const cy = dx * U[0] + dy * U[1] + dz * U[2];
            return { x: W / 2 + (cx / cz) * fScale, y: H / 2 - (cy / cz) * fScale, z: cz, s: fScale / cz };
        };

        const sorted = s3d.actors
            .map((a, idx) => ({ a, idx, p: proj(a.x || 0, 0, a.z || 0) }))
            .filter(it => it.p)
            .sort((u, v) => v.p.z - u.p.z);

        sorted.forEach(({ a, idx, p }) => {
            const hPx = Math.min(H * 0.92, 1.78 * (a.scale || 1.0) * p.s);
            const wPx = hPx;
            const yOff = a.pose === 'sit' ? hPx * 0.14 : (a.pose === 'handsup' ? -hPx * 0.08 : 0);

            // Ombre au sol + socle
            ctx.save();
            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, wPx * 0.28, wPx * 0.075, 0, 0, Math.PI * 2);
            ctx.fill();
            if (idx === s3d.selectedActorIdx) {
                ctx.strokeStyle = '#d4af37';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
            if (a.spriteCanvas) {
                ctx.translate(p.x, p.y - hPx / 2 + yOff);
                if (a.pose === 'walk') ctx.rotate((a.flipX ? -0.10 : 0.10));
                else if (a.pose === 'talk') ctx.rotate((a.flipX ? 0.05 : -0.05));
                ctx.drawImage(a.spriteCanvas, -wPx / 2, -hPx / 2, wPx, hPx);
            }
            ctx.restore();
        });
    };

    // Update capture button label for Théâtre 2.5D
    const _v721_setVisualStudioMode = setVisualStudioMode;
    setVisualStudioMode = function(mode) {
        _v721_setVisualStudioMode(mode);
        const capBtn = document.getElementById('shot3dCaptureBtn');
        if (capBtn && visualStudioMode === '3d') {
            capBtn.textContent = '📸 Capturer le plan 2.5D';
        }
    };


    // =========================================================================
    // V73.1 : CORRECTIFS TACTILES & SMARTPHONE (TIROIRS, PUREREF, OUTILS, LIÈGE)
    // =========================================================================
    function applyWsPaneVisibility() {
        const b = document.getElementById('wsBinder');
        const ins = document.getElementById('wsInspector');
        const bd = document.getElementById('wsMobileDrawerBackdrop');
        if (b) b.classList.toggle('hidden', !wsBinderOpen);
        if (ins) ins.classList.toggle('hidden', !wsInspectorOpen);
        if (bd) {
            const showBackdrop = window.innerWidth <= 1020 && (wsBinderOpen || wsInspectorOpen);
            bd.classList.toggle('hidden', !showBackdrop);
        }
    }

    function closeWsMobileDrawers() {
        wsBinderOpen = false;
        wsInspectorOpen = false;
        applyWsPaneVisibility();
    }

    function wsMoveSceneToStep(fromStepId, sceneId, toStepId) {
        if (fromStepId === toStepId) return;
        const srcArr = appState.scenes[fromStepId] || [];
        const idx = srcArr.findIndex(s => s.id === sceneId);
        if (idx === -1) return;
        const [moved] = srcArr.splice(idx, 1);
        if (!appState.scenes[toStepId]) appState.scenes[toStepId] = [];
        appState.scenes[toStepId].push(moved);
        wsActiveStepId = toStepId;
        wsActiveSceneId = moved.id;
        saveData();
        renderWsBinder();
        renderWsCorkboard();
        renderWsInspector();
        const destLabel = toStepId === 0 ? 'Non classé' : `l'Étape ${toStepId}`;
        showToast(`📌 Scène déplacée vers ${destLabel} !`);
    }

    // Ferme automatiquement le menu 🛠️ Outils après un clic sur smartphone
    (function initMobileToolsAutoClose() {
        const drawer = document.getElementById('headerActionsDrawer');
        if (!drawer) return;
        drawer.addEventListener('click', (e) => {
            if (window.innerWidth > 950) return;
            const btn = e.target.closest('button');
            if (!btn) return;
            drawer.classList.remove('mobile-open');
            const toggleBtn = document.getElementById('mobileToolsBtn');
            if (toggleBtn) {
                toggleBtn.classList.remove('open');
                toggleBtn.setAttribute('aria-expanded', 'false');
                toggleBtn.textContent = '🎬 Studios ▾';
            }
        });
    })();

    // Support tactile (touchstart/touchmove/touchend) pour la fenêtre flottante PureRef
    (function initPureRefTouchDrag() {
        const win = document.getElementById('pureRefFloat');
        const handle = document.getElementById('pureRefDragHandle');
        if (!win || !handle) return;
        let dragging = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
        handle.addEventListener('touchstart', (e) => {
            if (e.target.tagName === 'BUTTON' || !e.touches || !e.touches[0]) return;
            dragging = true;
            const t = e.touches[0];
            const r = win.getBoundingClientRect();
            origLeft = r.left; origTop = r.top;
            startX = t.clientX; startY = t.clientY;
            win.style.right = 'auto'; win.style.bottom = 'auto';
            win.style.left = origLeft + 'px'; win.style.top = origTop + 'px';
        }, { passive: true });
        window.addEventListener('touchmove', (e) => {
            if (!dragging || !e.touches || !e.touches[0]) return;
            e.preventDefault();
            const t = e.touches[0];
            win.style.left = Math.max(4, Math.min(window.innerWidth - 120, origLeft + (t.clientX - startX))) + 'px';
            win.style.top = Math.max(4, Math.min(window.innerHeight - 120, origTop + (t.clientY - startY))) + 'px';
        }, { passive: false });
        window.addEventListener('touchend', () => { dragging = false; });
    })();


    // =========================================================================
    // V74 : STUDIOS GÉNÉRATEURS PAR LISTES — OBJETS/ARTEFACTS & FAITS CANONIQUES
    // =========================================================================
    var ITEM_STUDIO_PRESETS = {
        ring:    { name: "L'Anneau Scellé", category: "Artefact / MacGuffin", status: "Caché", materialIdx: 0, wearIdx: 3, powerIdx: 0, costIdx: 0 },
        blade:   { name: "Lame de l'Aube", category: "Arme / Outil", status: "Intact", materialIdx: 1, wearIdx: 4, powerIdx: 1, costIdx: 1 },
        map:     { name: "Carte aux Runes Lunaires", category: "Indice / Document", status: "Intact", materialIdx: 2, wearIdx: 0, powerIdx: 2, costIdx: 2 },
        key:     { name: "Clé du Passage Oublié", category: "Artefact / MacGuffin", status: "Caché", materialIdx: 4, wearIdx: 0, powerIdx: 2, costIdx: 4 },
        journal: { name: "Carnet Chiffré", category: "Indice / Document", status: "Volé", materialIdx: 4, wearIdx: 4, powerIdx: 3, costIdx: 4 },
        chip:    { name: "Puce Mémorielle Alpha", category: "Technologie", status: "Caché", materialIdx: 5, wearIdx: 1, powerIdx: 3, costIdx: 1 },
        locket:  { name: "Médaillon de Famille", category: "Souvenir / Symbole", status: "Intact", materialIdx: 0, wearIdx: 0, powerIdx: 5, costIdx: 5 },
        elixir:  { name: "Fiole d'Élixir Stellaire", category: "Artefact / MacGuffin", status: "Intact", materialIdx: 7, wearIdx: 3, powerIdx: 4, costIdx: 3 }
    };

    var FACT_STUDIO_PRESETS = {
        magic_cost: { title: "Le Prix de la Magie Ancienne", category: "Règle de l'univers", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 0, visIdx: 1, impactIdx: 2 },
        betrayal:   { title: "La Trahison du Serment d'Origine", category: "Événement passé", certainty: "Canon établi", timeframeIdx: 2, domainIdx: 5, visIdx: 3, impactIdx: 4 },
        deadline:   { title: "L'Ultimatum du Dernier Rayon", category: "Chronologie", certainty: "Canon établi", timeframeIdx: 4, domainIdx: 4, visIdx: 1, impactIdx: 0 },
        lineage:    { title: "La Véritable Filiation du Héros", category: "Secret / Révélation", certainty: "Canon établi", timeframeIdx: 5, domainIdx: 3, visIdx: 2, impactIdx: 2 },
        oath:       { title: "La Règle Sacrée du Pacte", category: "Relation / Pacte", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 5, visIdx: 0, impactIdx: 1 },
        tech_rule:  { title: "La Limite Critique du Système", category: "Règle de l'univers", certainty: "Canon établi", timeframeIdx: 0, domainIdx: 1, visIdx: 1, impactIdx: 5 },
        cataclysm:  { title: "La Chute de la Cité Ancienne", category: "Événement passé", certainty: "Canon établi", timeframeIdx: 1, domainIdx: 2, visIdx: 0, impactIdx: 4 },
        red_herring:{ title: "La Rumeur Orchestrée par l'Ombre", category: "Secret / Révélation", certainty: "Fausse piste", timeframeIdx: 3, domainIdx: 2, visIdx: 4, impactIdx: 3 }
    };

    function buildItemStudioCardSVG(name, category, status, accentHex) {
        const iconMap = {
            "Artefact / MacGuffin": "💍",
            "Indice / Document": "🗺️",
            "Arme / Outil": "⚔️",
            "Souvenir / Symbole": "📿",
            "Technologie": "💾",
            "Autre": "🎒"
        };
        const ico = iconMap[category] || "🎒";
        const safeName = String(name || "Nouvel Objet").replace(/[<>&"]/g, '').slice(0, 28);
        const safeSub = `${category} • ${status}`.replace(/[<>&"]/g, '');
        const col = accentHex || "#f59e0b";
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
            <defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#141821"/><stop offset="100%" stop-color="#0a0d12"/>
            </linearGradient></defs>
            <rect width="320" height="180" fill="url(#ig)"/>
            <circle cx="160" cy="68" r="36" fill="${col}" opacity="0.16"/>
            <rect x="10" y="10" width="300" height="160" rx="10" fill="none" stroke="${col}" stroke-width="2" opacity="0.72"/>
            <text x="160" y="79" text-anchor="middle" font-size="36">${ico}</text>
            <text x="160" y="122" text-anchor="middle" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#f8fafc">${safeName}</text>
            <text x="160" y="144" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" fill="${col}">${safeSub}</text>
        </svg>`;
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    function openItemStudioModal() {
        const ownerSel = document.getElementById('isOwner');
        const originSel = document.getElementById('isOrigin');
        if (ownerSel) {
            ownerSel.innerHTML = `<option value="">— Aucun / Non attribué —</option>` +
                (appState.characters || []).map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.archetype)})</option>`).join('');
        }
        if (originSel) {
            originSel.innerHTML = `<option value="">— Lieu non précisé —</option>` +
                (appState.locations || []).map(l => `<option value="${l.id}">${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('');
        }
        const cur = getActiveItem();
        if (cur) {
            document.getElementById('isName').value = cur.name || '';
            if (cur.category) document.getElementById('isCategory').value = cur.category;
            if (cur.status) document.getElementById('isStatus').value = cur.status;
            if (ownerSel) ownerSel.value = cur.ownerCharId ? String(cur.ownerCharId) : '';
            if (originSel) originSel.value = cur.originLocId ? String(cur.originLocId) : '';
        }
        document.getElementById('isPresetSelect').value = '';
        updateItemStudioPreview();
        document.getElementById('itemStudioModal').classList.remove('hidden');
    }

    function closeItemStudioModal() {
        const m = document.getElementById('itemStudioModal');
        if (m) m.classList.add('hidden');
    }

    function applyItemStudioPreset(key) {
        const p = ITEM_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('isName').value = p.name;
        document.getElementById('isCategory').value = p.category;
        document.getElementById('isStatus').value = p.status;
        document.getElementById('isMaterial').selectedIndex = p.materialIdx;
        document.getElementById('isWear').selectedIndex = p.wearIdx;
        document.getElementById('isPower').selectedIndex = p.powerIdx;
        document.getElementById('isCost').selectedIndex = p.costIdx;
        updateItemStudioPreview();
    }

    function randomizeItemStudio() {
        const randNames = ["Sceau des Brumes", "Boussole d'Obsidienne", "Clé de l'Observatoire", "Lame d'Argent Froid", "Médaillon Brisé", "Grimoire d'Écume", "Cristal d'Écho", "Lettre Scellée"];
        document.getElementById('isName').value = randNames[Math.floor(Math.random() * randNames.length)];
        ['isCategory', 'isStatus', 'isMaterial', 'isWear', 'isPower', 'isCost'].forEach(id => {
            const sel = document.getElementById(id);
            if (sel && sel.options.length) sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        });
        updateItemStudioPreview();
    }

    function updateItemStudioPreview() {
        const name = (document.getElementById('isName').value || '').trim() || 'Objet Mystérieux';
        const category = document.getElementById('isCategory').value;
        const status = document.getElementById('isStatus').value;
        const [matEn, matFr, matCol] = (document.getElementById('isMaterial').value || '||#f59e0b').split('|');
        const [wearEn, wearFr] = (document.getElementById('isWear').value || '|').split('|');
        const [powFr, powEn] = (document.getElementById('isPower').value || '|').split('|');
        const costFr = document.getElementById('isCost').value;
        const ownerId = document.getElementById('isOwner').value ? Number(document.getElementById('isOwner').value) : null;
        const originId = document.getElementById('isOrigin').value ? Number(document.getElementById('isOrigin').value) : null;
        const ownerObj = (appState.characters || []).find(c => c.id === ownerId);
        const originObj = (appState.locations || []).find(l => l.id === originId);

        const imgSrc = buildItemStudioCardSVG(name, category, status, matCol);
        const previewImg = document.getElementById('isLivePreviewImg');
        if (previewImg) previewImg.src = imgSrc;

        const descFr = `${name} (${category}, statut : ${status}) en ${matFr}, ${wearFr}.`;
        const sigFr = `Pouvoir / rôle : ${powFr}. Risque narratif : ${costFr}.` +
            (ownerObj ? ` Porteur actuel : ${ownerObj.name}.` : '') +
            (originObj ? ` Origine : ${originObj.name}.` : '');

        const summaryBox = document.getElementById('isSummaryBox');
        if (summaryBox) {
            summaryBox.innerHTML = `<strong>${escapeHtml(name)}</strong> — ${escapeHtml(descFr)}<br><span style="color:var(--text-muted);">${escapeHtml(sigFr)}</span>`;
        }

        const styleSuffix = (appState.aiStyle || '').trim() || 'cinematic film still, 8k --ar 16:9';
        const isEn = (appState.promptLang || 'fr') === 'en';
        const imgPrompt = isEn
            ? `Macro cinematic insert shot of "${name}" (${category}), crafted from ${matEn}, ${wearEn}, subtle narrative aura (${powEn}), dramatic chiaroscuro rim lighting, shallow depth of field, ${styleSuffix}`
            : `Plan macro cinématographique sur « ${name} » (${category}), façonné en ${matFr}, ${wearFr}, détail narratif suggérant qu'il ${powFr}, éclairage dramatique en contre-jour, faible profondeur de champ, ${styleSuffix}`;
        const vidPrompt = isEn
            ? `Slow cinematic macro dolly-in circling "${name}" made of ${matEn}, ${wearEn}, fine dust motes floating in dramatic light as subtle energy hints that it ${powEn}, 24fps`
            : `Travelling macro circulaire très lent sur « ${name} » en ${matFr}, ${wearFr}, fines particules en suspension dans une lumière dramatique, 24fps`;

        document.getElementById('isOutImage').value = imgPrompt;
        document.getElementById('isOutVideo').value = vidPrompt;
        if (typeof updatePromptLangButtonsUI === 'function') updatePromptLangButtonsUI();
    }

    function collectItemStudioPayload() {
        const name = (document.getElementById('isName').value || '').trim() || 'Nouvel Objet';
        const category = document.getElementById('isCategory').value;
        const status = document.getElementById('isStatus').value;
        const [, matFr, matCol] = (document.getElementById('isMaterial').value || '||#f59e0b').split('|');
        const [, wearFr] = (document.getElementById('isWear').value || '|').split('|');
        const [powFr] = (document.getElementById('isPower').value || '|').split('|');
        const costFr = document.getElementById('isCost').value;
        const ownerCharId = document.getElementById('isOwner').value ? Number(document.getElementById('isOwner').value) : null;
        const originLocId = document.getElementById('isOrigin').value ? Number(document.getElementById('isOrigin').value) : null;
        return {
            name, category, status, ownerCharId, originLocId,
            description: `Façonné en ${matFr}, ${wearFr}.`,
            significance: `Fonction clé : ${powFr}. Enjeu / risque : ${costFr}.`,
            image: buildItemStudioCardSVG(name, category, status, matCol),
            imagePrompt: document.getElementById('isOutImage').value.trim(),
            videoPrompt: document.getElementById('isOutVideo').value.trim()
        };
    }

    function applyItemStudioToCurrent() {
        const cur = getActiveItem();
        if (!cur) { createItemFromStudio(); return; }
        Object.assign(cur, collectItemStudioPayload());
        saveData();
        setBibleSection('items');
        renderItemsSidebar();
        renderItemEditor();
        closeItemStudioModal();
        showToast(`🎒 Objet « ${cur.name} » mis à jour !`);
    }

    function createItemFromStudio() {
        const payload = collectItemStudioPayload();
        createNewItem(payload);
        switchView('characters');
        setBibleSection('items');
        closeItemStudioModal();
    }

    function downloadItemStudioPNG() {
        const img = document.getElementById('isLivePreviewImg');
        if (!img || !img.src) return;
        const canvas = document.createElement('canvas');
        canvas.width = 960; canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const loader = new Image();
        loader.onload = () => {
            ctx.drawImage(loader, 0, 0, 960, 540);
            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `${slugAscii(document.getElementById('isName').value || 'objet', 'objet')}.png`;
            a.click();
        };
        loader.src = img.src;
    }

    // ---------- STUDIO FAITS CANONIQUES & RÈGLES DU MONDE ----------
    function openFactStudioModal() {
        const entSel = document.getElementById('fsEntity');
        if (entSel) {
            const charOpts = (appState.characters || []).map(c => `<option value="char:${c.id}">👤 ${escapeHtml(c.name)}</option>`).join('');
            const locOpts = (appState.locations || []).map(l => `<option value="loc:${l.id}">📍 ${escapeHtml(l.name)}</option>`).join('');
            entSel.innerHTML = `<option value="">— Aucun élément lié —</option>` +
                (charOpts ? `<optgroup label="Personnages">${charOpts}</optgroup>` : '') +
                (locOpts ? `<optgroup label="Lieux">${locOpts}</optgroup>` : '');
        }
        const cur = getActiveCanonFact();
        if (cur) {
            document.getElementById('fsTitle').value = cur.title || '';
            if (cur.category) document.getElementById('fsCategory').value = cur.category;
            if (cur.certainty) document.getElementById('fsCertainty').value = cur.certainty;
        }
        document.getElementById('fsPresetSelect').value = '';
        updateFactStudioPreview();
        document.getElementById('factStudioModal').classList.remove('hidden');
    }

    function closeFactStudioModal() {
        const m = document.getElementById('factStudioModal');
        if (m) m.classList.add('hidden');
    }

    function applyFactStudioPreset(key) {
        const p = FACT_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('fsTitle').value = p.title;
        document.getElementById('fsCategory').value = p.category;
        document.getElementById('fsCertainty').value = p.certainty;
        document.getElementById('fsTimeframe').selectedIndex = p.timeframeIdx;
        document.getElementById('fsDomain').selectedIndex = p.domainIdx;
        document.getElementById('fsVisibility').selectedIndex = p.visIdx;
        document.getElementById('fsImpact').selectedIndex = p.impactIdx;
        updateFactStudioPreview();
    }

    function randomizeFactStudio() {
        const randTitles = ["La Loi du Dernier Serment", "L'Éclipse du Secteur Nord", "Le Pacte des Anciens", "La Faille du Protocole", "Le Secret de la Lignée", "La Règle d'Or de l'Ombre"];
        document.getElementById('fsTitle').value = randTitles[Math.floor(Math.random() * randTitles.length)];
        ['fsCategory', 'fsCertainty', 'fsTimeframe', 'fsDomain', 'fsVisibility', 'fsImpact'].forEach(id => {
            const sel = document.getElementById(id);
            if (sel && sel.options.length) sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
        });
        updateFactStudioPreview();
    }

    function updateFactStudioPreview() {
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const timeframe = document.getElementById('fsTimeframe').value;
        const [domFr, domEn] = (document.getElementById('fsDomain').value || '|').split('|');
        const visFr = document.getElementById('fsVisibility').value;
        const impactFr = document.getElementById('fsImpact').value;
        const entSel = document.getElementById('fsEntity');
        const entLabel = (entSel && entSel.value && entSel.selectedOptions[0]) ? entSel.selectedOptions[0].textContent.replace(/^[👤📍]\s*/, '') : '';

        const detailsFr = `Concerne ${domFr}${entLabel ? ` (lié à ${entLabel})` : ''}. ${visFr}. Sur le plan dramatique, ce fait ${impactFr}.`;
        const summaryBox = document.getElementById('fsSummaryBox');
        if (summaryBox) {
            summaryBox.innerHTML = `<strong>${escapeHtml(title)}</strong> <span class="canon-status-pill">${escapeHtml(certainty)}</span><br><span style="color:var(--text-muted);">${escapeHtml(category)} • ${escapeHtml(timeframe)} — ${escapeHtml(detailsFr)}</span>`;
        }

        const styleSuffix = (appState.aiStyle || '').trim() || 'cinematic film still, 8k --ar 16:9';
        const isEn = (appState.promptLang || 'fr') === 'en';
        const imgPrompt = isEn
            ? `Cinematic mythic flashback illustration representing "${title}"${entLabel ? ` featuring ${entLabel}` : ''}, centered on ${domEn}, dramatic volumetric lighting, symbolic composition, ${styleSuffix}`
            : `Illustration cinématographique / flashback illustrant « ${title} »${entLabel ? ` autour de ${entLabel}` : ''}, centrée sur ${domFr}, lumière dramatique volumétrique, composition symbolique, ${styleSuffix}`;
        const vidPrompt = isEn
            ? `Slow atmospheric prologue montage illustrating "${title}"${entLabel ? ` (${entLabel})` : ''}, sweeping camera reveal over ${domEn}, deep dramatic shadows and subtle particles, 24fps`
            : `Séquence prologue / flashback au ralenti illustrant « ${title} »${entLabel ? ` (${entLabel})` : ''}, mouvement de caméra ample sur ${domFr}, ambiance dramatique, 24fps`;

        document.getElementById('fsOutImage').value = imgPrompt;
        document.getElementById('fsOutVideo').value = vidPrompt;
        if (typeof updatePromptLangButtonsUI === 'function') updatePromptLangButtonsUI();
    }

    function collectFactStudioPayload() {
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Nouveau Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const timeframe = document.getElementById('fsTimeframe').value;
        const [domFr] = (document.getElementById('fsDomain').value || '|').split('|');
        const visFr = document.getElementById('fsVisibility').value;
        const impactFr = document.getElementById('fsImpact').value;
        const entSel = document.getElementById('fsEntity');
        const entLabel = (entSel && entSel.value && entSel.selectedOptions[0]) ? entSel.selectedOptions[0].textContent.replace(/^[👤📍]\s*/, '') : '';
        return {
            title, category, certainty, timeframe,
            details: `Concerne ${domFr}${entLabel ? ` (lié à ${entLabel})` : ''}. ${visFr}. Conséquence dramatique : ${impactFr}.`,
            imagePrompt: document.getElementById('fsOutImage').value.trim(),
            videoPrompt: document.getElementById('fsOutVideo').value.trim()
        };
    }

    function applyFactStudioToCurrent() {
        const cur = getActiveCanonFact();
        if (!cur) { createFactFromStudio(); return; }
        Object.assign(cur, collectFactStudioPayload());
        saveData();
        setBibleSection('facts');
        renderFactsSidebar();
        renderFactEditor();
        closeFactStudioModal();
        showToast(`📜 Fait canonique « ${cur.title} » mis à jour !`);
    }

    function createFactFromStudio() {
        const payload = collectFactStudioPayload();
        createNewCanonFact(payload);
        switchView('characters');
        setBibleSection('facts');
        closeFactStudioModal();
    }

    // Fermeture via Échap pour les 2 nouvelles modales V74
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeItemStudioModal();
            closeFactStudioModal();
        }
    });


    // =========================================================================
    // V74.1 : LIAISON AUTOMATIQUE DES IMAGES (PERSONNAGES, LIEUX & SCÈNES) À L'IMPORT
    // =========================================================================
    function getSceneEffectiveImage(scene) {
        if (!scene) return '';
        if (scene.image && String(scene.image).trim()) return scene.image;
        if (scene.locationId && Array.isArray(appState.locations)) {
            const loc = appState.locations.find(l => l.id === scene.locationId);
            if (loc && loc.image && String(loc.image).trim()) return loc.image;
        }
        return '';
    }

    function isPlaceholderSvgImage(src) {
        if (!src || !String(src).trim()) return true;
        const s = String(src).trim();
        if (!s.startsWith('data:image/svg+xml')) return false;
        // Un vrai portrait SP-Studio utilise viewBox="0 0 320 320"
        if (s.includes('0%200%20320%20320') || s.includes('0 0 320 320')) return false;
        // Sinon (monogramme 120x120, vignette archétype ou carte lieu SVG simple) -> remplaçable par le rendu studio
        return true;
    }

    function autoLinkImportedVisuals(st) {
        if (!st || typeof st !== 'object') return false;
        let changed = false;

        // 1. Personnages : attribue directement le vrai portrait illustré SP-Studio Pro (V146 : inférence nom/apparence/genre/archétype)
        (st.characters || []).forEach((c, idx) => {
            if (!c.spStudioConfig) {
                if (typeof inferSpStateFromCharacter === 'function') {
                    c.spStudioConfig = inferSpStateFromCharacter(c, idx);
                } else if (typeof getArchetypeSpConfig === 'function') {
                    c.spStudioConfig = getArchetypeSpConfig(c.archetype || 'Allié', idx);
                }
            }
            if (c.spStudioConfig && typeof buildSpStudioSVG === 'function' && isPlaceholderSvgImage(c.image)) {
                c.image = buildSpStudioSVG(c.spStudioConfig);
                changed = true;
            } else if ((!c.image || !String(c.image).trim()) && typeof getArchetypeAvatarSVG === 'function') {
                c.image = getArchetypeAvatarSVG(c.archetype || 'Allié', idx);
                changed = true;
            }
        });

        // 2. Lieux : génère directement le décor Cinéma 16:9 hors-ligne si image vide ou simple vignette SVG
        (st.locations || []).forEach(l => {
            if (isPlaceholderSvgImage(l.image)) {
                if (typeof renderLocRealisticCanvas === 'function') {
                    const dataUrl = renderLocRealisticCanvas(l, 720, 405);
                    if (dataUrl) { l.image = dataUrl; changed = true; }
                } else if (typeof getLocationDefaultSVG === 'function' && !l.image) {
                    l.image = getLocationDefaultSVG(l.name, l.narrativeRole);
                    changed = true;
                }
            }
        });

        // 3. Scènes : relie au lieu correspondant et hérite directement de son visuel Cinéma
        const locs = st.locations || [];
        Object.keys(st.scenes || {}).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (!sc.locationId && sc.heading && locs.length > 0) {
                    const hNorm = normName(sc.heading);
                    const matchedLoc = locs.find(l => l.name && hNorm.includes(normName(l.name).split('(')[0].trim()));
                    if (matchedLoc) { sc.locationId = matchedLoc.id; changed = true; }
                }
                if (isPlaceholderSvgImage(sc.image) && sc.locationId) {
                    const linkedLoc = locs.find(l => l.id === sc.locationId);
                    if (linkedLoc && linkedLoc.image) { sc.image = linkedLoc.image; changed = true; }
                }
            });
        });

        // 4. Objets : génère la carte visuelle si absente
        (st.items || []).forEach(it => {
            if ((!it.image || !String(it.image).trim()) && typeof buildItemStudioCardSVG === 'function') {
                it.image = buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
                changed = true;
            }
        });

        // 5. Sélections par défaut de la Bible Centrale
        if (st.locations && st.locations.length && !st.selectedLocId) st.selectedLocId = st.locations[0].id;
        if (st.items && st.items.length && !st.selectedItemId) st.selectedItemId = st.items[0].id;
        if (st.canonFacts && st.canonFacts.length && !st.selectedFactId) st.selectedFactId = st.canonFacts[0].id;
        return changed;
    }

    // Auto-mise à niveau dès l'ouverture sur un projet déjà présent en mémoire (ex: Hobbit déjà importé)
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkImportedVisuals(appState)) {
            saveData();
            if (typeof renderCharactersSidebar === 'function') renderCharactersSidebar();
            if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
            if (typeof renderLocationEditor === 'function') renderLocationEditor();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
        }
    }, 120);

    // Surcharge propre de applyImportedState pour exécuter la liaison auto + rafraîchir les 4 onglets Bible
    const _v74PrevApplyImportedState = applyImportedState;
    applyImportedState = function(newState) {
        autoLinkImportedVisuals(newState);
        _v74PrevApplyImportedState(newState);
        if (appState.locations && appState.locations.length) appState.selectedLocId = appState.locations[0].id;
        if (appState.items && appState.items.length) appState.selectedItemId = appState.items[0].id;
        if (appState.canonFacts && appState.canonFacts.length) appState.selectedFactId = appState.canonFacts[0].id;
        if (typeof renderLocationsSidebar === 'function') renderLocationsSidebar();
        if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
        if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
        if (!document.getElementById('viewCharacters').classList.contains('hidden')) {
            if (typeof renderLocationEditor === 'function') renderLocationEditor();
            if (typeof renderItemEditor === 'function') renderItemEditor();
            if (typeof renderFactEditor === 'function') renderFactEditor();
        }
        saveData();
    };


    // =========================================================================
    // V74.3 : AUTO-RENDU 16:9 DES SCÈNES (DÉCOR DU LIEU + PERSONNAGES SP-STUDIO)
    // =========================================================================
    function inferBackdropConfigFromHeading(heading, genre) {
        const h = normName(heading || '');
        let env = (typeof getDefaultEnvForGenre === 'function') ? getDefaultEnvForGenre(genre || 'fantasy') : 'forest';
        let light = (typeof getDefaultLightForGenre === 'function') ? getDefaultLightForGenre(genre || 'fantasy') : 'golden';
        let weatherKey = 'mist';

        if (/for[eê]t|bois|clairi[eè]re|pins|arbres|jungle/.test(h)) env = 'forest';
        else if (/grotte|caverne|lac|tunnel|gobelin|cachot|erebor|salle|cath[eé]drale|ch[aâ]teau|palais|fondcombe/.test(h)) env = 'cathedral';
        else if (/mont|falaise|col|carrock|d[eé]sert|canyon|lande|plaine/.test(h)) env = 'desert';
        else if (/bar|taverne|saloon|caf[eé]|auberge/.test(h)) env = 'bar';
        else if (/rue|ville|port|quai|gare|toit/.test(h)) env = 'street';
        else if (/vaisseau|station|mars|labo|cyber|orbite/.test(h)) env = 'mars';
        else if (/^int\./.test(h) || /salon|cuisine|couloir|chambre|bureau|atelier|cul-de-sac/.test(h)) env = 'interior';

        if (/nuit|obscur|sombre|noir|orage/.test(h)) light = 'noir';
        else if (/aube|matin|cr[eé]puscule|soir|dor[eé]/.test(h)) light = 'golden';
        else if (/jour|midi|soleil/.test(h)) light = 'day';
        else if (/lune|lunaire|brume/.test(h)) light = 'moon';

        if (/orage|pluie/.test(h)) weatherKey = 'rain';
        else if (/neige|glac/.test(h)) weatherKey = 'snow';
        else if (/jour|matin|aube/.test(h)) weatherKey = 'clear';
        else if (/flamme|feu|caverne|gobelin/.test(h)) weatherKey = 'dust';

        return { s3dPreset: { env, light, prop: 'none', focal: 35 }, weatherKey };
    }

    function loadImgAsync(src) {
        return new Promise((resolve) => {
            if (!src) return resolve(null);
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => resolve(null);
            im.src = src;
        });
    }

    async function composeSceneAutoVisual(scene, st) {
        if (!scene || !st) return '';
        const W = 720, H = 405;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. Fond 16:9 : image du lieu lié (si dispo) ou rendu Cinéma déduit de l'intitulé
        const locs = st.locations || [];
        let linkedLoc = scene.locationId ? locs.find(l => l.id === scene.locationId) : null;
        if (!linkedLoc && scene.heading && locs.length > 0) {
            const hNorm = normName(scene.heading);
            linkedLoc = locs.find(l => l.name && hNorm.includes(normName(l.name).split('(')[0].trim())) || null;
            if (linkedLoc) scene.locationId = linkedLoc.id;
        }

        let bgUrl = '';
        if (linkedLoc && linkedLoc.image && !isPlaceholderSvgImage(linkedLoc.image)) {
            bgUrl = linkedLoc.image;
        } else if (typeof renderLocRealisticCanvas === 'function') {
            const cfg = linkedLoc ? linkedLoc : inferBackdropConfigFromHeading(scene.heading, st.genre);
            bgUrl = renderLocRealisticCanvas(cfg, W, H);
        }

        const bgImg = await loadImgAsync(bgUrl);
        if (bgImg) {
            // Cover crop 16:9
            const scale = Math.max(W / bgImg.width, H / bgImg.height);
            const dw = bgImg.width * scale, dh = bgImg.height * scale;
            ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        } else {
            const g = ctx.createLinearGradient(0, 0, 0, H);
            g.addColorStop(0, '#101827'); g.addColorStop(1, '#090d14');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }

        // Léger assombrissement bas pour intégrer les personnages dans le décor
        const floorGrad = ctx.createLinearGradient(0, H * 0.55, 0, H);
        floorGrad.addColorStop(0, 'rgba(0,0,0,0)');
        floorGrad.addColorStop(1, 'rgba(0,0,0,0.48)');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, H * 0.55, W, H * 0.45);

        // 2. Incrustation des personnages présents dans la scène (jusqu'à 4 sprites SP-Studio détourés)
        const sceneChars = (scene.characterIds || [])
            .map(cid => (st.characters || []).find(c => c.id === cid))
            .filter(Boolean)
            .slice(0, 4);

        if (sceneChars.length > 0 && typeof buildSpStudioSVG === 'function') {
            const spriteUrls = sceneChars.map(c => {
                let sp = c.spStudioConfig ? { ...c.spStudioConfig } : (typeof inferSpStateFromCharacter === 'function' ? inferSpStateFromCharacter(c) : { ...SP_DEFAULT_STATE });
                sp.bg = 'transparent';
                return buildSpStudioSVG(sp);
            });
            const loadedSprites = await Promise.all(spriteUrls.map(loadImgAsync));
            const count = loadedSprites.filter(Boolean).length;
            if (count > 0) {
                const size = count === 1 ? 235 : (count === 2 ? 215 : (count === 3 ? 190 : 172));
                const spacing = count === 1 ? 0 : (count === 2 ? 235 : (count === 3 ? 182 : 148));
                const startX = W / 2 - ((count - 1) * spacing) / 2;
                let drawnIdx = 0;
                loadedSprites.forEach((im) => {
                    if (!im) return;
                    const cx = startX + drawnIdx * spacing;
                    const y = H - size - 8 + (count >= 3 && drawnIdx % 2 === 1 ? 8 : 0);
                    // Ombre au sol douce
                    ctx.save();
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
                    ctx.beginPath();
                    ctx.ellipse(cx, H - 14, size * 0.28, 10, 0, 0, Math.PI * 2);
                    ctx.fill();
                    // Légère ombre portée cinéma autour du personnage
                    ctx.shadowColor = 'rgba(0,0,0,0.55)';
                    ctx.shadowBlur = 14;
                    ctx.shadowOffsetY = 4;
                    ctx.drawImage(im, cx - size / 2, y, size, size);
                    ctx.restore();
                    drawnIdx++;
                });
            }
        }

        // 3. Vignette cinéma subtile + bandeau lieu discret
        const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.72);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.36)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, W, H);

        return canvas.toDataURL('image/jpeg', 0.86);
    }

    async function autoComposeAllSceneVisuals(st, forceAll = false) {
        if (!st || !st.scenes) return false;
        const locImages = new Set((st.locations || []).map(l => l.image).filter(Boolean));
        const tasks = [];
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                const isBareLocCopy = sc.image && locImages.has(sc.image);
                const needsCompose = forceAll || !sc.image || !String(sc.image).trim() || sc.isAutoVisual === true || isPlaceholderSvgImage(sc.image) || isBareLocCopy;
                if (needsCompose) {
                    tasks.push(composeSceneAutoVisual(sc, st).then(url => {
                        if (url) {
                            sc.image = url;
                            sc.isAutoVisual = true;
                            return true;
                        }
                        return false;
                    }));
                }
            });
        });
        if (tasks.length === 0) return false;
        const results = await Promise.all(tasks);
        const anyChanged = results.some(Boolean);
        if (anyChanged) {
            saveData();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderWsCorkboard === 'function' && typeof wsSubView !== 'undefined' && wsSubView === 'corkboard') renderWsCorkboard();
        }
        return anyChanged;
    }

    async function regenerateSceneAutoVisual(sceneId, stepIdOverride = null) {
        const sid = stepIdOverride !== null ? stepIdOverride : appState.currentStepId;
        const sc = (appState.scenes[sid] || []).find(s => s.id === sceneId)
            || Object.values(appState.scenes || {}).flat().find(s => s.id === sceneId);
        if (!sc) return;
        const url = await composeSceneAutoVisual(sc, appState);
        if (url) {
            sc.image = url;
            sc.isAutoVisual = true;
            saveData();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderWsCorkboard === 'function' && typeof wsSubView !== 'undefined' && wsSubView === 'corkboard') renderWsCorkboard();
            showToast("🎬 Plan 16:9 composé (Décor + Personnages) !");
        }
    }

    // Mise à jour auto du plan 16:9 quand on coche/décoche un personnage dans une scène (si pas de photo perso)
    if (typeof toggleSceneCharacter === 'function') {
        const _v743PrevToggleSceneChar = toggleSceneCharacter;
        toggleSceneCharacter = function(sceneId, charId) {
            _v743PrevToggleSceneChar(sceneId, charId);
            const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
            if (sc && (sc.isAutoVisual === true || !sc.image)) {
                regenerateSceneAutoVisual(sceneId, appState.currentStepId);
            }
        };
    }
    if (typeof wsToggleInspChar === 'function') {
        const _v743PrevWsToggleInspChar = wsToggleInspChar;
        wsToggleInspChar = function(charId) {
            _v743PrevWsToggleInspChar(charId);
            const sc = (typeof wsFindScene === 'function') ? wsFindScene(wsActiveStepId, wsActiveSceneId) : null;
            if (sc && (sc.isAutoVisual === true || !sc.image)) {
                regenerateSceneAutoVisual(sc.id, wsActiveStepId);
            }
        };
    }

    // Chaîner autoComposeAllSceneVisuals à la fin de applyImportedState & au démarrage
    const _v743PrevApplyImportedState = applyImportedState;
    applyImportedState = function(newState) {
        _v743PrevApplyImportedState(newState);
        autoComposeAllSceneVisuals(appState, false);
    };

    setTimeout(() => {
        if (typeof appState === 'object') {
            autoComposeAllSceneVisuals(appState, false);
        }
    }, 260);


    // =========================================================================
    // V75 : IMAGES COMPLÈTES POUR OBJETS/ARTEFACTS & FAITS CANONIQUES
    // =========================================================================
    function buildFactStudioCardSVG(title, category, certainty) {
        const iconMap = {
            "Règle de l'univers": "✨",
            "Événement passé": "⏳",
            "Secret / Révélation": "🗝️",
            "Chronologie": "📅",
            "Relation / Pacte": "🤝"
        };
        const colorMap = {
            "Canon établi": "#a855f7",
            "À confirmer": "#f59e0b",
            "Fausse piste": "#ef4444"
        };
        const ico = iconMap[category] || "📜";
        const col = colorMap[certainty] || "#a855f7";
        const safeTitle = String(title || "Fait Canonique").replace(/[<>&"]/g, '').slice(0, 30);
        const safeSub = `${category || 'Règle'} • ${certainty || 'Canon établi'}`.replace(/[<>&"]/g, '');
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
            <defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#1a122b"/><stop offset="100%" stop-color="#0b0d14"/>
            </linearGradient></defs>
            <rect width="320" height="180" fill="url(#fg)"/>
            <circle cx="160" cy="66" r="36" fill="${col}" opacity="0.18"/>
            <rect x="10" y="10" width="300" height="160" rx="10" fill="none" stroke="${col}" stroke-width="2" opacity="0.78"/>
            <text x="160" y="77" text-anchor="middle" font-size="34">${ico}</text>
            <text x="160" y="120" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="bold" fill="#f8fafc">${safeTitle}</text>
            <text x="160" y="142" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="11" fill="${col}">${safeSub}</text>
        </svg>`;
        return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }

    function uploadItemImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            updateItemField('image', dataUrl);
            renderItemEditor();
            showToast("🎒 Image de l'objet importée !");
        });
    }

    function setItemImageUrl() {
        const it = getActiveItem();
        if (!it) return;
        const url = prompt("Collez l'URL de l'image de l'objet (https://...) :", it.image && it.image.startsWith('http') ? it.image : '');
        if (url !== null && url.trim()) {
            updateItemField('image', url.trim());
            renderItemEditor();
            showToast("🔗 URL image enregistrée !");
        }
    }

    function resetItemImageDefault() {
        const it = getActiveItem();
        if (!it) return;
        const svg = buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
        updateItemField('image', svg);
        renderItemEditor();
        showToast("🔄 Carte visuelle par défaut restaurée.");
    }

    function uploadFactImage(event) {
        const file = event.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, (dataUrl) => {
            updateCanonFactField('image', dataUrl);
            renderFactEditor();
            showToast("📜 Image du fait canonique importée !");
        });
    }

    function setFactImageUrl() {
        const f = getActiveCanonFact();
        if (!f) return;
        const url = prompt("Collez l'URL de l'image d'illustration (https://...) :", f.image && f.image.startsWith('http') ? f.image : '');
        if (url !== null && url.trim()) {
            updateCanonFactField('image', url.trim());
            renderFactEditor();
            showToast("🔗 URL image enregistrée !");
        }
    }

    function resetFactImageDefault() {
        const f = getActiveCanonFact();
        if (!f) return;
        const svg = buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
        updateCanonFactField('image', svg);
        renderFactEditor();
        showToast("🔄 Carte visuelle par défaut restaurée.");
    }

    function downloadFactStudioPNG() {
        const img = document.getElementById('fsLivePreviewImg');
        if (!img || !img.src) return;
        const canvas = document.createElement('canvas');
        canvas.width = 960; canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const loader = new Image();
        loader.onload = () => {
            ctx.drawImage(loader, 0, 0, 960, 540);
            const a = document.createElement('a');
            a.href = canvas.toDataURL('image/png');
            a.download = `${slugAscii(document.getElementById('fsTitle').value || 'fait', 'fait')}.png`;
            a.click();
        };
        loader.src = img.src;
    }

    // Surcharge des sidebars Objets & Faits pour afficher la miniature à gauche (comme Lieux & Persos)
    renderItemsSidebar = function() {
        const el = document.getElementById('itemsSidebarList');
        if (!el) return;
        const list = appState.items || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun objet clé catalogué (artefact, indice, arme, talisman…).</div>`;
            return;
        }
        el.innerHTML = list.map(it => {
            const thumb = it.image || buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
            return `
                <div class="list-item ${it.id === appState.selectedItemId ? 'active' : ''}" onclick="selectItem(${it.id})">
                    <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                        <img src="${safeImageAttr(thumb)}" class="loc-thumb-sm" style="border-color:#f59e0b;" alt="">
                        <div style="min-width:0;">
                            <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(it.name)}</div>
                            <span class="char-archetype-tag" style="color:#fbbf24;">${escapeHtml(it.category)} • ${escapeHtml(it.status)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    };

    renderFactsSidebar = function() {
        const el = document.getElementById('factsSidebarList');
        if (!el) return;
        const list = appState.canonFacts || [];
        if (list.length === 0) {
            el.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted); padding:8px 4px; font-style:italic;">Aucun fait canonique enregistré (règles du monde, passé, secrets, chronologie).</div>`;
            return;
        }
        el.innerHTML = list.map(f => {
            const thumb = f.image || buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
            return `
                <div class="list-item ${f.id === appState.selectedFactId ? 'active' : ''}" onclick="selectCanonFact(${f.id})">
                    <div style="display:flex; align-items:flex-start; gap:9px; min-width:0; width:100%;">
                        <img src="${safeImageAttr(thumb)}" class="loc-thumb-sm" style="border-color:#a855f7; flex-shrink:0; margin-top:2px;" alt="">
                        <div style="min-width:0; flex:1;">
                            <div style="white-space:normal; line-height:1.32; word-break:break-word; margin-bottom:2px;">${escapeHtml(f.title)}</div>
                            <span class="char-archetype-tag" style="color:#d8b4fe;">${escapeHtml(f.category)} • ${escapeHtml(f.certainty)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    };

    // Surcharge de renderItemEditor avec zone visuelle 16:9 complète (comme Lieux)
    renderItemEditor = function() {
        const area = document.getElementById('itemEditorArea');
        if (!area) return;
        const it = getActiveItem();
        if (!it) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:2.3rem; margin-bottom:8px;">🎒</div>
                    <h3 style="color:#fbbf24; margin-bottom:8px;">Aucun Objet / Artefact catalogué</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted); max-width:500px; margin:0 auto 16px auto; line-height:1.5;">
                        Suivez vos objets narratifs clés (clé, lettre, arme, artefact, talisman), leur visuel, leur porteur actuel et leur rôle dans l'intrigue.
                    </p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" style="background:#f59e0b; color:#121417;" onclick="openItemStudioModal()">🎒 Ouvrir le Studio Objet</button>
                        <button type="button" class="btn btn-secondary" onclick="createNewItem()">+ Fiche vierge</button>
                    </div>
                </div>`;
            return;
        }
        const cats = ["Artefact / MacGuffin", "Indice / Document", "Arme / Outil", "Souvenir / Symbole", "Technologie", "Autre"];
        const statuses = ["Intact", "Caché", "Perdu", "Volé", "Détruit"];
        const imgSrc = it.image || buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b');
        area.innerHTML = `
            <div class="card">
                <div class="char-profile-header" style="margin-bottom:16px;">
                    <div class="loc-visual-box">
                        <div class="loc-visual-preview" id="itemDropZone" style="border-color:#f59e0b;" onclick="openLightbox('${safeImageAttr(imgSrc)}')" title="Cliquer pour agrandir ou glisser une image">
                            <img src="${safeImageAttr(imgSrc)}" alt="${escapeHtml(it.name)}">
                        </div>
                        <input type="file" id="itemImgUpload" accept="image/*" style="display:none" onchange="uploadItemImage(event)">
                        <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('itemImgUpload').click()">📁 Image</button>
                            <button type="button" class="btn-mini" onclick="openAssetPicker('item', ${it.id})">🖼️ Biblio</button>
                            <button type="button" class="btn-mini" onclick="setItemImageUrl()">🔗 URL</button>
                            <button type="button" class="btn-mini" style="border-color:#f59e0b; color:#fde68a;" onclick="openItemStudioModal()">🎒 Studio</button>
                            <button type="button" class="btn-mini" style="border-color:#facc15; color:#fde047;" onclick="runItemNanoBanana(${it.id})" title="Générer le visuel de l'objet via API Gemini Nano Banana (ou copier le prompt &amp; ouvrir Gemini)">🍌 Banana</button>
                            <button type="button" class="btn-mini" onclick="resetItemImageDefault()" title="Réinitialiser la carte visuelle">🔄</button>
                        </div>
                    </div>
                    <div style="flex:1; min-width:0;">
                        <div class="grid-2">
                            <div class="form-group">
                                <label>Nom de l'objet</label>
                                <input type="text" value="${escapeHtml(it.name)}" oninput="updateItemField('name', this.value)">
                            </div>
                            <div class="form-group">
                                <label>Catégorie</label>
                                <select onchange="updateItemField('category', this.value)">
                                    ${cats.map(c => `<option value="${c}" ${it.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Statut narratif</label>
                                <select onchange="updateItemField('status', this.value)">
                                    ${statuses.map(s => `<option value="${s}" ${it.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>👤 Porteur actuel</label>
                                <select onchange="updateItemField('ownerCharId', this.value ? Number(this.value) : null)">
                                    <option value="">— Aucun / Non attribué —</option>
                                    ${(appState.characters || []).map(c => `<option value="${c.id}" ${it.ownerCharId === c.id ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.archetype)})</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group" style="grid-column: 1 / -1; margin-bottom:0;">
                                <label>📍 Lieu d'origine / Cachette</label>
                                <select onchange="updateItemField('originLocId', this.value ? Number(this.value) : null)">
                                    <option value="">— Lieu non précisé —</option>
                                    ${(appState.locations || []).map(l => `<option value="${l.id}" ${it.originLocId === l.id ? 'selected' : ''}>${escapeHtml((l.prefix || 'INT.') + ' ' + l.name)}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label>🎯 Rôle dramaturgique / Pouvoir / Enjeu</label>
                    <textarea oninput="updateItemField('significance', this.value)" placeholder="Pourquoi cet objet est-il décisif pour la quête ou l'arc du héros ?">${escapeHtml(it.significance || '')}</textarea>
                </div>
                <div class="form-group">
                    <label>🔍 Description physique &amp; détails visuels</label>
                    <textarea oninput="updateItemField('description', this.value)" placeholder="Matière, usure, gravure, son particulier...">${escapeHtml(it.description || '')}</textarea>
                </div>
                <div class="ai-prompts-panel">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Objet (Image)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-mini" onclick="openItemStudioModal()">🎒 Studio</button>
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveItem()||{}).imagePrompt||'', 'Prompt Image Objet', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt de génération d'image pour cet objet..." oninput="updateItemField('imagePrompt', this.value)">${escapeHtml(it.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Insert)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveItem()||{}).videoPrompt||'', 'Prompt Vidéo Objet', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt vidéo (insert / gros plan cinéma)..." oninput="updateItemField('videoPrompt', this.value)">${escapeHtml(it.videoPrompt || '')}</textarea>
                    </div>
                </div>
                <div style="display:flex; justify-content:flex-end; margin-top:10px;">
                    <button type="button" class="btn-danger" onclick="deleteActiveItem()">🗑️ Supprimer cet objet</button>
                </div>
            </div>
        `;
        const dz = document.getElementById('itemDropZone');
        if (dz && typeof makeDropZone === 'function') {
            makeDropZone(dz, (src) => { updateItemField('image', src); renderItemEditor(); showToast("🎒 Image déposée !"); });
        }
    };

    // Surcharge de renderFactEditor avec zone visuelle 16:9 complète (comme Lieux)
    renderFactEditor = function() {
        const area = document.getElementById('factEditorArea');
        if (!area) return;
        const f = getActiveCanonFact();
        if (!f) {
            area.innerHTML = `
                <div class="card" style="text-align:center; padding:40px 20px;">
                    <div style="font-size:2.3rem; margin-bottom:8px;">📜</div>
                    <h3 style="color:#d8b4fe; margin-bottom:8px;">Aucun Fait Canonique enregistré</h3>
                    <p style="font-size:0.85rem; color:var(--text-muted); max-width:520px; margin:0 auto 16px auto; line-height:1.5;">
                        Consignez ici les vérités immuables de votre histoire : lois de la magie/science, événements du passé, secrets cachés et repères chronologiques.
                    </p>
                    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
                        <button type="button" class="btn" style="background:#a855f7; color:#ffffff;" onclick="openFactStudioModal()">📜 Ouvrir le Studio Faits</button>
                        <button type="button" class="btn btn-secondary" onclick="createNewCanonFact()">+ Fiche vierge</button>
                    </div>
                </div>`;
            return;
        }
        const cats = ["Règle de l'univers", "Événement passé", "Secret / Révélation", "Chronologie", "Relation / Pacte"];
        const certs = ["Canon établi", "À confirmer", "Fausse piste"];
        const imgSrc = f.image || buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
        area.innerHTML = `
            <div class="card">
                <div class="char-profile-header" style="margin-bottom:16px;">
                    <div class="loc-visual-box">
                        <div class="loc-visual-preview" id="factDropZone" style="border-color:#a855f7;" onclick="openLightbox('${safeImageAttr(imgSrc)}')" title="Cliquer pour agrandir ou glisser une image">
                            <img src="${safeImageAttr(imgSrc)}" alt="${escapeHtml(f.title)}">
                        </div>
                        <input type="file" id="factImgUpload" accept="image/*" style="display:none" onchange="uploadFactImage(event)">
                        <div style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center;">
                            <button type="button" class="btn-mini" onclick="document.getElementById('factImgUpload').click()">📁 Image</button>
                            <button type="button" class="btn-mini" onclick="openAssetPicker('fact', ${f.id})">🖼️ Biblio</button>
                            <button type="button" class="btn-mini" onclick="setFactImageUrl()">🔗 URL</button>
                            <button type="button" class="btn-mini" style="border-color:#a855f7; color:#e9d5ff;" onclick="openFactStudioModal()">📜 Studio</button>
                            <button type="button" class="btn-mini" style="border-color:#facc15; color:#fde047;" onclick="runFactNanoBanana(${f.id})" title="Générer l'illustration du fait via API Gemini Nano Banana (ou copier le prompt &amp; ouvrir Gemini)">🍌 Banana</button>
                            <button type="button" class="btn-mini" onclick="resetFactImageDefault()" title="Réinitialiser la carte visuelle">🔄</button>
                        </div>
                    </div>
                    <div style="flex:1; min-width:0;">
                        <div class="grid-2">
                            <div class="form-group" style="grid-column: 1 / -1;">
                                <label>Titre du fait / règle</label>
                                <textarea rows="2" style="min-height:48px; line-height:1.38; font-weight:700; resize:vertical;" oninput="updateCanonFactField('title', this.value)">${escapeHtml(f.title)}</textarea>
                            </div>
                            <div class="form-group">
                                <label>Catégorie</label>
                                <select onchange="updateCanonFactField('category', this.value)">
                                    ${cats.map(c => `<option value="${c}" ${f.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Statut de validation</label>
                                <select onchange="updateCanonFactField('certainty', this.value)">
                                    ${certs.map(c => `<option value="${c}" ${f.certainty === c ? 'selected' : ''}>${c}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label>⏳ Époque / Repère chronologique</label>
                                <input type="text" value="${escapeHtml(f.timeframe || '')}" oninput="updateCanonFactField('timeframe', this.value)" placeholder="Ex : 10 ans avant l'Acte I, Étape 4...">
                            </div>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label>📝 Détails &amp; implications narratives</label>
                    <textarea oninput="updateCanonFactField('details', this.value)" placeholder="Décrivez précisément ce fait et ses conséquences sur la cohérence du scénario...">${escapeHtml(f.details || '')}</textarea>
                </div>
                <div class="ai-prompts-panel">
                    <div class="prompt-box img-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-img">🎨 Prompt Illustration / Flashback (Image)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-mini" onclick="openFactStudioModal()">📜 Studio</button>
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveCanonFact()||{}).imagePrompt||'', 'Prompt Image Fait', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt d'illustration ou flashback pour ce fait canonique..." oninput="updateCanonFactField('imagePrompt', this.value)">${escapeHtml(f.imagePrompt || '')}</textarea>
                    </div>
                    <div class="prompt-box vid-prompt">
                        <div class="prompt-header">
                            <span class="prompt-title-vid">🎬 Prompt Vidéo (Prologue / Flashback)</span>
                            <div class="prompt-actions-group">
                                <button type="button" class="btn-copy-icon" onclick="copyTextToClipboard((getActiveCanonFact()||{}).videoPrompt||'', 'Prompt Vidéo Fait', this)"><span>Copier</span></button>
                            </div>
                        </div>
                        <textarea rows="3" placeholder="Prompt vidéo (séquence flashback ou prologue)..." oninput="updateCanonFactField('videoPrompt', this.value)">${escapeHtml(f.videoPrompt || '')}</textarea>
                    </div>
                </div>
                <div style="display:flex; justify-content:flex-end; margin-top:10px;">
                    <button type="button" class="btn-danger" onclick="deleteActiveCanonFact()">🗑️ Supprimer ce fait</button>
                </div>
            </div>
        `;
        const dz = document.getElementById('factDropZone');
        if (dz && typeof makeDropZone === 'function') {
            makeDropZone(dz, (src) => { updateCanonFactField('image', src); renderFactEditor(); showToast("📜 Image déposée !"); });
        }
    };

    // Enrichir updateFactStudioPreview & collectFactStudioPayload avec la carte visuelle live
    const _v75PrevUpdateFactStudioPreview = updateFactStudioPreview;
    updateFactStudioPreview = function() {
        _v75PrevUpdateFactStudioPreview();
        const title = (document.getElementById('fsTitle').value || '').trim() || 'Fait Canonique';
        const category = document.getElementById('fsCategory').value;
        const certainty = document.getElementById('fsCertainty').value;
        const prev = document.getElementById('fsLivePreviewImg');
        if (prev) prev.src = buildFactStudioCardSVG(title, category, certainty);
    };

    const _v75PrevCollectFactStudioPayload = collectFactStudioPayload;
    collectFactStudioPayload = function() {
        const p = _v75PrevCollectFactStudioPayload();
        p.image = buildFactStudioCardSVG(p.title, p.category, p.certainty);
        return p;
    };

    // Étendre autoLinkImportedVisuals pour doter aussi tous les Faits Canoniques de leur visuel par défaut
    const _v75PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v75PrevAutoLink(st);
        if (st && Array.isArray(st.canonFacts)) {
            st.canonFacts.forEach(f => {
                if (!f.image || !String(f.image).trim()) {
                    f.image = buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi');
                    changed = true;
                }
            });
        }
        return changed;
    };

    // Assure la mise à jour au démarrage sur le projet en cours
    setTimeout(() => {
        if (typeof appState === 'object') {
            if (autoLinkImportedVisuals(appState)) saveData();
            if (typeof renderItemsSidebar === 'function') renderItemsSidebar();
            if (typeof renderFactsSidebar === 'function') renderFactsSidebar();
            if (typeof renderItemEditor === 'function') renderItemEditor();
            if (typeof renderFactEditor === 'function') renderFactEditor();
        }
    }, 320);


    // =========================================================================
    // V75.1 : GÉNÉRATION D'IMAGES 🍌 NANO BANANA SUR LIEUX, OBJETS & FAITS
    // =========================================================================
    async function runLocationNanoBanana(locId) {
        const loc = (appState.locations || []).find(x => x.id === locId);
        if (!loc) return;
        const prompt = (loc.imagePrompt || '').trim()
            || `Wide establishing cinema shot of ${loc.prefix || 'INT.'} ${loc.name} (${loc.narrativeRole || 'Décor'}). ${loc.description || ''} ${loc.atmosphere || ''} ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Décor Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt décor copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération du décor via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                loc.image = dataUrl;
                if (!loc.imagePrompt) loc.imagePrompt = prompt;
                saveData();
                renderLocationEditor();
                renderLocationsSidebar();
                if (typeof autoComposeAllSceneVisuals === 'function') {
                    autoComposeAllSceneVisuals(appState, false);
                }
                showToast("✅ Décor généré par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Décor Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }

    async function runItemNanoBanana(itemId) {
        const it = (appState.items || []).find(x => x.id === itemId);
        if (!it) return;
        const prompt = (it.imagePrompt || '').trim()
            || `Macro cinematic insert shot of ${it.name} (${it.category || 'Artefact'}). ${it.description || ''} ${it.significance || ''} dramatic rim lighting, shallow depth of field, ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Objet Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt objet copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération du visuel d'objet via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                it.image = dataUrl;
                if (!it.imagePrompt) it.imagePrompt = prompt;
                saveData();
                renderItemEditor();
                renderItemsSidebar();
                showToast("✅ Visuel d'objet généré par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Objet Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }

    async function runFactNanoBanana(factId) {
        const f = (appState.canonFacts || []).find(x => x.id === factId);
        if (!f) return;
        const prompt = (f.imagePrompt || '').trim()
            || `Cinematic flashback illustration depicting '${f.title}' (${f.category || 'Règle'}). ${f.details || ''} dramatic volumetric lighting, ${appState.aiStyle || ''}`.trim();
        if (!getGeminiKey()) {
            copyTextToClipboard(prompt, 'Prompt Fait Nano Banana');
            window.open('https://gemini.google.com/app', '_blank', 'noopener');
            showToast("🍌 Prompt illustration copié & Gemini ouvert !", 4000);
            return;
        }
        showToast("🍌 Génération de l'illustration via Nano Banana...", 5000);
        try {
            const dataUrl = await generateImageWithGeminiBanana(prompt);
            if (dataUrl) {
                f.image = dataUrl;
                if (!f.imagePrompt) f.imagePrompt = prompt;
                saveData();
                renderFactEditor();
                renderFactsSidebar();
                showToast("✅ Illustration générée par Nano Banana !");
            }
        } catch (err) {
            console.warn(err);
            copyTextToClipboard(prompt, 'Prompt Fait Nano Banana');
            showToast(`⚠️ Erreur API Nano Banana (${err.message}). Prompt copié.`, 5500);
        }
    }


    // =========================================================================
    // V75.2 : LIAISON OBJETS / ARTEFACTS ↔ SCÈNES (INSPECTEUR, NORMAL & BACKLINKS)
    // =========================================================================
    function getScenesForItem(itemId) {
        const matches = [];
        const checkList = (stepId, arr) => {
            (arr || []).forEach(sc => {
                if (Array.isArray(sc.itemIds) && sc.itemIds.includes(itemId)) {
                    matches.push({ stepId, scene: sc });
                }
            });
        };
        checkList(0, appState.scenes[0]);
        HERO_STEPS.forEach(st => checkList(st.id, appState.scenes[st.id]));
        return matches;
    }

    function jumpToBibleItem(itemId) {
        appState.selectedItemId = itemId;
        switchView('characters');
        if (typeof setBibleSection === 'function') setBibleSection('items');
        renderItemsSidebar();
        renderItemEditor();
    }

    function wsToggleInspItem(itemId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!Array.isArray(sc.itemIds)) sc.itemIds = [];
        const idx = sc.itemIds.indexOf(itemId);
        if (idx >= 0) sc.itemIds.splice(idx, 1);
        else sc.itemIds.push(itemId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
    }

    function toggleSceneItem(sceneId, itemId) {
        const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (!Array.isArray(sc.itemIds)) sc.itemIds = [];
        const idx = sc.itemIds.indexOf(itemId);
        if (idx >= 0) sc.itemIds.splice(idx, 1);
        else sc.itemIds.push(itemId);
        saveData();
        renderScenes();
    }

    function renderSceneItemsBarHtml(scene) {
        const items = appState.items || [];
        if (items.length === 0) return '';
        const pills = items.map(it => {
            const sel = Array.isArray(scene.itemIds) && scene.itemIds.includes(it.id);
            const thumb = it.image || (typeof buildItemStudioCardSVG === 'function' ? buildItemStudioCardSVG(it.name, it.category || 'Objet', it.status || 'Intact', '#f59e0b') : '');
            return `<span class="char-pill ${sel ? 'selected' : ''}" style="font-size:0.78rem; ${sel ? 'border-color:#f59e0b; background:rgba(245,158,11,0.2); color:#fde68a;' : ''}" onclick="toggleSceneItem(${scene.id}, ${it.id})" title="${escapeHtml(it.name)} (${escapeHtml(it.category || 'Objet')})">
                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '🎒'}
                ${escapeHtml(it.name.split('(')[0].trim())}
            </span>`;
        }).join('');
        return `<div class="scene-chars-bar" style="border-color:rgba(245,158,11,0.32); padding:6px 8px; margin-top:-4px;">
            <span style="font-size:0.74rem; color:#fbbf24; font-weight:700; align-self:center; margin-right:2px;">🎒 Objets :</span>
            ${pills}
        </div>`;
    }

    // Ajouter la section Backlinks (Scènes où l'objet apparaît) à la fin de renderItemEditor
    const _v752PrevRenderItemEditor = renderItemEditor;
    renderItemEditor = function() {
        _v752PrevRenderItemEditor();
        const it = getActiveItem();
        const area = document.getElementById('itemEditorArea');
        if (!it || !area) return;
        const linked = getScenesForItem(it.id);
        const backlinksCard = document.createElement('div');
        backlinksCard.className = 'card';
        backlinksCard.innerHTML = `
            <h4 style="color:#fbbf24; margin-bottom:8px;">🎬 Scènes où cet objet apparaît (${linked.length})</h4>
            ${linked.length === 0
                ? `<div style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Aucune scène liée pour l'instant. Cochez cet objet dans l'Inspecteur (Mode Écriture) ou sur une carte de scène (Mode Normal).</div>`
                : `<div style="display:flex; flex-wrap:wrap; gap:7px;">${linked.map(({ stepId, scene }) => `
                    <button type="button" class="loc-backlink-chip" style="border-left-color:#f59e0b;" onclick="switchView('write'); wsSelectScene(${stepId}, ${scene.id}, true);">
                        <span class="badge">${stepId === 0 ? 'Vrac' : 'Ét. ' + stepId}</span>
                        <span>${escapeHtml(scene.heading || 'Scène')}</span>
                    </button>
                `).join('')}</div>`
            }
        `;
        area.appendChild(backlinksCard);
    };

    // Auto-détection douce des objets mentionnés dans les scènes lorsqu'un projet n'a pas encore de sc.itemIds
    function autoLinkSceneItemsFromText(st) {
        if (!st || !Array.isArray(st.items) || st.items.length === 0 || !st.scenes) return false;
        let changed = false;
        const itemMatchers = st.items.map(it => {
            const base = normName(String(it.name || '').split('(')[0].split('&')[0].trim());
            const alt = normName(String(it.name || '').replace(/^(l'|le |la |les |un |une |des )/i, '').split('(')[0].trim());
            const keys = [base, alt].filter(k => k && k.length >= 4);
            return { id: it.id, keys };
        });
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (Array.isArray(sc.itemIds)) return; // Respecte les choix explicites déjà enregistrés
                const hay = normName(`${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''}`);
                const found = [];
                itemMatchers.forEach(m => {
                    if (m.keys.some(k => hay.includes(k))) found.push(m.id);
                });
                sc.itemIds = found;
                changed = true;
            });
        });
        return changed;
    }

    const _v752PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v752PrevAutoLink(st);
        if (autoLinkSceneItemsFromText(st)) changed = true;
        return changed;
    };

    // Enrichir autoGenerateScenePrompts avec les objets liés à la scène
    if (typeof autoGenerateScenePrompts === 'function') {
        const _v752PrevAutoGenScenePrompts = autoGenerateScenePrompts;
        autoGenerateScenePrompts = function(sceneId, langOverride = null) {
            _v752PrevAutoGenScenePrompts(sceneId, langOverride);
            const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
            if (!sc || !Array.isArray(sc.itemIds) || sc.itemIds.length === 0) return;
            const itemNames = sc.itemIds
                .map(id => (appState.items || []).find(it => it.id === id))
                .filter(Boolean)
                .map(it => it.name.split('(')[0].trim());
            if (itemNames.length > 0 && sc.imagePrompt && !sc.imagePrompt.includes(itemNames[0])) {
                const lang = langOverride || getPromptLang();
                const prefix = lang === 'fr' ? `Objets clés visibles : ${itemNames.join(', ')}. ` : `Key props visible: ${itemNames.join(', ')}. `;
                sc.imagePrompt = prefix + sc.imagePrompt;
                saveData();
                renderScenes();
            }
        };
    }

    // Exécute la liaison auto au démarrage sur le projet déjà ouvert
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkSceneItemsFromText(appState)) {
            saveData();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderItemEditor === 'function' && !document.getElementById('viewCharacters').classList.contains('hidden')) renderItemEditor();
        }
    }, 360);


    // =========================================================================
    // V75.3 : LIAISON FAITS CANONIQUES ↔ SCÈNES (INSPECTEUR, NORMAL & BACKLINKS)
    // =========================================================================
    function getScenesForFact(factId) {
        const matches = [];
        const checkList = (stepId, arr) => {
            (arr || []).forEach(sc => {
                if (Array.isArray(sc.factIds) && sc.factIds.includes(factId)) {
                    matches.push({ stepId, scene: sc });
                }
            });
        };
        checkList(0, appState.scenes[0]);
        HERO_STEPS.forEach(st => checkList(st.id, appState.scenes[st.id]));
        return matches;
    }

    function jumpToBibleFact(factId) {
        appState.selectedFactId = factId;
        switchView('characters');
        if (typeof setBibleSection === 'function') setBibleSection('facts');
        renderFactsSidebar();
        renderFactEditor();
    }

    function wsToggleInspFact(factId) {
        const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
        if (!sc) return;
        if (!Array.isArray(sc.factIds)) sc.factIds = [];
        const idx = sc.factIds.indexOf(factId);
        if (idx >= 0) sc.factIds.splice(idx, 1);
        else sc.factIds.push(factId);
        saveData();
        renderWsInspector();
        if (wsSubView === 'corkboard') renderWsCorkboard();
        if (!document.getElementById('viewStructure').classList.contains('hidden')) renderScenes();
    }

    function toggleSceneFact(sceneId, factId) {
        const sc = (appState.scenes[appState.currentStepId] || []).find(s => s.id === sceneId);
        if (!sc) return;
        if (!Array.isArray(sc.factIds)) sc.factIds = [];
        const idx = sc.factIds.indexOf(factId);
        if (idx >= 0) sc.factIds.splice(idx, 1);
        else sc.factIds.push(factId);
        saveData();
        renderScenes();
    }

    function renderSceneFactsBarHtml(scene) {
        const facts = appState.canonFacts || [];
        if (facts.length === 0) return '';
        const pills = facts.map(f => {
            const sel = Array.isArray(scene.factIds) && scene.factIds.includes(f.id);
            const thumb = f.image || (typeof buildFactStudioCardSVG === 'function' ? buildFactStudioCardSVG(f.title, f.category || "Règle de l'univers", f.certainty || 'Canon établi') : '');
            return `<span class="char-pill ${sel ? 'selected' : ''}" style="font-size:0.78rem; ${sel ? 'border-color:#a855f7; background:rgba(168,85,247,0.22); color:#e9d5ff;' : ''}" onclick="toggleSceneFact(${scene.id}, ${f.id})" title="${escapeHtml(f.title)} (${escapeHtml(f.category || 'Règle')} • ${escapeHtml(f.certainty || 'Canon établi')})">
                ${thumb ? `<img src="${safeImageAttr(thumb)}" class="avatar-xs" style="border-radius:3px;">` : '📜'}
                ${escapeHtml(f.title.split('&')[0].trim().slice(0, 26))}
            </span>`;
        }).join('');
        return `<div class="scene-chars-bar" style="border-color:rgba(168,85,247,0.35); padding:6px 8px; margin-top:-4px;">
            <span style="font-size:0.74rem; color:#d8b4fe; font-weight:700; align-self:center; margin-right:2px;">📜 Faits :</span>
            ${pills}
        </div>`;
    }

    // Ajouter la section Backlinks (Scènes où le fait intervient) à la fin de renderFactEditor
    const _v753PrevRenderFactEditor = renderFactEditor;
    renderFactEditor = function() {
        _v753PrevRenderFactEditor();
        const f = getActiveCanonFact();
        const area = document.getElementById('factEditorArea');
        if (!f || !area) return;
        const linked = getScenesForFact(f.id);
        const backlinksCard = document.createElement('div');
        backlinksCard.className = 'card';
        backlinksCard.innerHTML = `
            <h4 style="color:#d8b4fe; margin-bottom:8px;">🎬 Scènes où ce fait canonique intervient (${linked.length})</h4>
            ${linked.length === 0
                ? `<div style="font-size:0.82rem; color:var(--text-muted); font-style:italic;">Aucune scène liée pour l'instant. Cochez ce fait dans l'Inspecteur (Mode Écriture) ou sur une carte de scène (Mode Normal).</div>`
                : `<div style="display:flex; flex-wrap:wrap; gap:7px;">${linked.map(({ stepId, scene }) => `
                    <button type="button" class="loc-backlink-chip" style="border-left-color:#a855f7;" onclick="switchView('write'); wsSelectScene(${stepId}, ${scene.id}, true);">
                        <span class="badge">${stepId === 0 ? 'Vrac' : 'Ét. ' + stepId}</span>
                        <span>${escapeHtml(scene.heading || 'Scène')}</span>
                    </button>
                `).join('')}</div>`
            }
        `;
        area.appendChild(backlinksCard);
    };

    // Auto-détection douce des faits canoniques évoqués dans les scènes si sc.factIds n'est pas encore défini
    function autoLinkSceneFactsFromText(st) {
        if (!st || !Array.isArray(st.canonFacts) || st.canonFacts.length === 0 || !st.scenes) return false;
        let changed = false;
        const stopWords = new Set(['dans', 'pour', 'avec', 'sans', 'plus', 'tout', 'tous', 'cette', 'leur', 'leurs', 'dont', 'mais', 'elle', 'nous', 'vous', 'sont', 'etre', 'fait', 'faits', 'regle', 'monde', 'univers', 'secret', 'pacte', 'chute', 'lignee', 'bataille', 'pouvoir', 'cache', 'sacree', 'lueur', 'bleue']);
        const factMatchers = st.canonFacts.map(f => {
            const rawTitle = normName(String(f.title || ''));
            const tokens = rawTitle
                .replace(/[^a-z0-9\s]/g, ' ')
                .split(/\s+/)
                .filter(w => w.length >= 5 && !stopWords.has(w));
            return { id: f.id, tokens };
        });
        Object.keys(st.scenes).forEach(stepKey => {
            (st.scenes[stepKey] || []).forEach(sc => {
                if (Array.isArray(sc.factIds)) return; // Respecte les choix explicites déjà enregistrés
                const hay = normName(`${sc.heading || ''} ${sc.synopsis || ''} ${sc.dialogue || ''} ${sc.conflict || ''}`);
                const found = [];
                factMatchers.forEach(m => {
                    if (m.tokens.length === 0) return;
                    const hits = m.tokens.filter(t => hay.includes(t)).length;
                    const threshold = m.tokens.length >= 3 ? 2 : 1;
                    if (hits >= threshold) found.push(m.id);
                });
                sc.factIds = found;
                changed = true;
            });
        });
        return changed;
    }

    const _v753PrevAutoLink = autoLinkImportedVisuals;
    autoLinkImportedVisuals = function(st) {
        let changed = _v753PrevAutoLink(st);
        if (autoLinkSceneFactsFromText(st)) changed = true;
        return changed;
    };

    // Exécute la liaison auto au démarrage sur le projet déjà ouvert
    setTimeout(() => {
        if (typeof appState === 'object' && autoLinkSceneFactsFromText(appState)) {
            saveData();
            if (typeof renderWsInspector === 'function') renderWsInspector();
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof renderFactEditor === 'function' && !document.getElementById('viewCharacters').classList.contains('hidden')) renderFactEditor();
        }
    }, 390);

