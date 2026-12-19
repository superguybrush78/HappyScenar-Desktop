// HappyScenar — theater/scene3d-choice.js : choix exclusif scène 3D ou image fixe, décors pro (ex-08b §1)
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

