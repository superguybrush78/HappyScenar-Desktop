// HappyScenar — studio/shot-3d-studio.js : Studio de cadrage 3D cinéma (Three.js WebGL + moteur 3D hors-ligne) (ex-05 §3)
    // =========================================================================
    // V47 : STUDIO DE CADRAGE 3D CINÉMA (THREE.JS WEBGL + MOTEUR 3D HORS-LIGNE)
    // =========================================================================
    let threeLoadPromise = null;
    function loadThreeJS(timeoutMs = 3500) {
        if (window.THREE) return Promise.resolve(true);
        if (threeLoadPromise) return threeLoadPromise;
        const urls = [
            'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
            'https://unpkg.com/three@0.147.0/build/three.min.js'
        ];
        threeLoadPromise = new Promise(resolve => {
            let done = false;
            const finish = (val) => {
                if (done) return;
                done = true;
                if (!val) threeLoadPromise = null;
                resolve(val);
            };
            const timer = setTimeout(() => finish(Boolean(window.THREE)), timeoutMs);
            function tryNext(idx) {
                if (done) return;
                if (idx >= urls.length) { clearTimeout(timer); finish(false); return; }
                const s = document.createElement('script');
                s.src = urls[idx];
                s.async = true;
                s.onload = () => {
                    if (window.THREE) { clearTimeout(timer); finish(true); }
                    else tryNext(idx + 1);
                };
                s.onerror = () => tryNext(idx + 1);
                document.head.appendChild(s);
            }
            tryNext(0);
        });
        return threeLoadPromise;
    }

    const s3d = {
        mode: 'none', // 'webgl' ou 'canvas3d'
        sceneId: null,
        renderer: null,
        scene: null,
        camera: null,
        envGroup: null,
        propGroup: null,
        lightGroup: null,
        canvas2d: null,
        ctx2d: null,
        actors: [],
        selectedActorIdx: 0,
        rafId: null,
        target: { x: 0, y: 1.25, z: 0 },
        spherical: { radius: 6.2, theta: 0.28, phi: 1.38 },
        dutchRoll: 0,
        presetLabel: 'Plan Moyen',
        isDragging: false,
        dragMode: 'orbit',
        lastPtr: { x: 0, y: 0 },
        activePointers: new Map(),
        lastPinchDist: 0,
        eventsBound: false
    };

    const S3D_PRESET_EN = {
        'Plan Large': 'Wide establishing shot',
        'Plan Moyen': 'Medium shot',
        'Gros Plan': 'Dramatic close-up shot',
        'Contre-plongée': 'Low-angle heroic shot',
        'Plongée': 'High-angle overhead shot',
        "Par-dessus l'épaule": 'Over-the-shoulder shot',
        'Plan Cassé': 'Dutch-angle tense shot'
    };

    const S3D_LIGHT_DESC = {
        noir: { fr: 'clair-obscur néo-noir dramatique, ombres profondes', en: 'dramatic neo-noir chiaroscuro lighting, deep shadows' },
        golden: { fr: 'lumière chaude de fin de journée (heure dorée)', en: 'warm golden hour sunlight, long cinematic shadows' },
        cyber: { fr: 'éclairage néon cyan et ambre atmosphérique', en: 'moody cyan and amber neon lighting, atmospheric haze' },
        moon: { fr: 'nuit lunaire bleutée froide et brumeuse', en: 'cold blue moonlight, misty night atmosphere' },
        day: { fr: 'lumière naturelle de jour équilibrée', en: 'natural balanced daylight, realistic soft shadows' },
        bw1942: { fr: 'noir et blanc contrasté cinéma classique 35mm', en: 'high-contrast classic 1942 black and white 35mm cinematography' }
    };

    function getDefaultEnvForGenre(g) {
        if (g === 'sf') return 'mars';
        if (g === 'western') return 'desert';
        if (g === 'fantasy' || g === 'horror') return 'forest';
        if (g === 'thriller') return 'street';
        if (g === 'drama' || g === 'romcom') return 'interior';
        return 'street';
    }

    function getDefaultLightForGenre(g) {
        if (g === 'sf') return 'cyber';
        if (g === 'western') return 'golden';
        if (g === 'thriller' || g === 'horror') return 'noir';
        if (g === 'romcom' || g === 'animation') return 'day';
        return 'noir';
    }

    function bindShot3DViewportEvents() {
        if (s3d.eventsBound) return;
        const el = document.getElementById('shot3dViewport');
        if (!el) return;
        el.addEventListener('pointerdown', (e) => {
            try { el.setPointerCapture(e.pointerId); } catch (_) {}
            s3d.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (s3d.activePointers.size === 1) {
                s3d.isDragging = true;
                s3d.dragMode = (e.button === 2 || e.shiftKey) ? 'pan' : 'orbit';
                s3d.lastPtr = { x: e.clientX, y: e.clientY };
            } else if (s3d.activePointers.size === 2) {
                const pts = [...s3d.activePointers.values()];
                s3d.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            }
        });
        el.addEventListener('pointermove', (e) => {
            if (!s3d.activePointers.has(e.pointerId)) return;
            s3d.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (s3d.activePointers.size === 2) {
                const pts = [...s3d.activePointers.values()];
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                if (s3d.lastPinchDist > 0) {
                    const delta = (s3d.lastPinchDist - dist) * 0.025;
                    s3d.spherical.radius = Math.max(1.8, Math.min(22, s3d.spherical.radius + delta));
                    updateShot3DCameraTransform();
                }
                s3d.lastPinchDist = dist;
                return;
            }
            if (!s3d.isDragging) return;
            const dx = e.clientX - s3d.lastPtr.x;
            const dy = e.clientY - s3d.lastPtr.y;
            s3d.lastPtr = { x: e.clientX, y: e.clientY };
            if (s3d.dragMode === 'pan') {
                s3d.target.x -= dx * 0.008;
                s3d.target.y = Math.max(0.2, Math.min(4.5, s3d.target.y + dy * 0.008));
            } else {
                s3d.spherical.theta -= dx * 0.008;
                s3d.spherical.phi = Math.max(0.2, Math.min(Math.PI / 2 - 0.04, s3d.spherical.phi - dy * 0.008));
            }
            updateShot3DCameraTransform();
        });
        const endPtr = (e) => {
            s3d.activePointers.delete(e.pointerId);
            if (s3d.activePointers.size === 0) s3d.isDragging = false;
            if (s3d.activePointers.size < 2) s3d.lastPinchDist = 0;
        };
        el.addEventListener('pointerup', endPtr);
        el.addEventListener('pointercancel', endPtr);
        el.addEventListener('contextmenu', e => e.preventDefault());
        el.addEventListener('wheel', (e) => {
            e.preventDefault();
            s3d.spherical.radius = Math.max(1.8, Math.min(22, s3d.spherical.radius + e.deltaY * 0.006));
            updateShot3DCameraTransform();
        }, { passive: false });
        window.addEventListener('resize', () => {
            if (!document.getElementById('shot3dModal').classList.contains('hidden')) resizeShot3DRenderer();
        });
        s3d.eventsBound = true;
    }

    function initCanvas3DFallback() {
        const container = document.getElementById('shot3dViewport');
        if (s3d.renderer && s3d.renderer.domElement && s3d.renderer.domElement.parentNode) {
            s3d.renderer.domElement.parentNode.removeChild(s3d.renderer.domElement);
        }
        if (!s3d.canvas2d) {
            s3d.canvas2d = document.createElement('canvas');
            s3d.ctx2d = s3d.canvas2d.getContext('2d');
            container.insertBefore(s3d.canvas2d, container.firstChild);
        }
        s3d.mode = 'canvas3d';
        bindShot3DViewportEvents();
    }

    function initShot3DEngine() {
        const container = document.getElementById('shot3dViewport');
        if (s3d.canvas2d && s3d.canvas2d.parentNode) {
            s3d.canvas2d.parentNode.removeChild(s3d.canvas2d);
            s3d.canvas2d = null; s3d.ctx2d = null;
        }
        s3d.scene = new THREE.Scene();
        s3d.camera = new THREE.PerspectiveCamera(39.6, 16 / 9, 0.1, 120);
        s3d.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
        s3d.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        s3d.renderer.shadowMap.enabled = true;
        s3d.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.ACESFilmicToneMapping) {
            s3d.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            s3d.renderer.toneMappingExposure = 1.1;
        }
        container.insertBefore(s3d.renderer.domElement, container.firstChild);

        s3d.envGroup = new THREE.Group();
        s3d.propGroup = new THREE.Group();
        s3d.lightGroup = new THREE.Group();
        s3d.scene.add(s3d.envGroup, s3d.propGroup, s3d.lightGroup);
        s3d.mode = 'webgl';
        bindShot3DViewportEvents();
    }

    async function openShot3DStudio(sceneId = null) {
        try {
            const stepScenes = appState.scenes[appState.currentStepId] || [];
            let targetScene = sceneId ? stepScenes.find(s => s.id === sceneId) : (stepScenes[stepScenes.length - 1] || null);
            if (!targetScene) {
                addScene();
                const updated = appState.scenes[appState.currentStepId] || [];
                targetScene = updated[updated.length - 1];
            }
            s3d.sceneId = targetScene ? targetScene.id : null;
            s3d.targetLocationId = null;

            const linkedLoc = (targetScene && targetScene.locationId)
                ? (appState.locations || []).find(l => l.id === targetScene.locationId)
                : null;
            document.getElementById('shot3dSceneLabel').textContent = targetScene
                ? `Scène active : ${targetScene.heading || 'Sans titre'}${linkedLoc ? ' • 📍 ' + linkedLoc.name : ''}`
                : 'Composer un plan 3D cinéma';
            document.getElementById('shot3dModal').classList.remove('hidden');
            document.getElementById('shot3dLoading').classList.remove('hidden');

            const envSel = document.getElementById('s3dEnv');
            const lightSel = document.getElementById('s3dLight');
            const propSel = document.getElementById('s3dProp');
            const focalSel = document.getElementById('s3dFocal');
            if (envSel) envSel.value = (linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.env) || getDefaultEnvForGenre(appState.genre);
            if (lightSel) lightSel.value = (linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.light) || getDefaultLightForGenre(appState.genre);
            if (propSel && linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.prop) propSel.value = linkedLoc.s3dPreset.prop;
            if (focalSel && linkedLoc && linkedLoc.s3dPreset && linkedLoc.s3dPreset.focal) focalSel.value = String(linkedLoc.s3dPreset.focal);

            if (s3d.mode === 'none') {
                const loaded = await loadThreeJS(3500);
                if (loaded && window.THREE) {
                    try {
                        initShot3DEngine();
                    } catch (err) {
                        console.warn('WebGL indisponible, bascule vers Canvas3D hors-ligne :', err);
                        initCanvas3DFallback();
                        showToast("🎥 WebGL indisponible : moteur 3D hors-ligne activé !");
                    }
                } else {
                    initCanvas3DFallback();
                    showToast("🎥 Mode 3D hors-ligne activé (Three.js non joignable).");
                }
            }

            document.getElementById('shot3dLoading').classList.add('hidden');

            populateShot3DActorsFromScene(targetScene);
            rebuildShot3DEnvironment();
            rebuildShot3DProps();
            applyShot3DLighting();
            setShot3DCameraPreset('medium');
            resizeShot3DRenderer();
            requestAnimationFrame(() => resizeShot3DRenderer());
            startShot3DLoop();
        } catch (err) {
            console.error('Erreur Studio 3D :', err);
            document.getElementById('shot3dLoading').classList.add('hidden');
            initCanvas3DFallback();
            resizeShot3DRenderer();
            startShot3DLoop();
            showToast("⚠️ Bascule automatique sur le moteur 3D de secours.");
        }
    }

    function closeShot3DStudio() {
        document.getElementById('shot3dModal').classList.add('hidden');
        if (s3d.rafId) { cancelAnimationFrame(s3d.rafId); s3d.rafId = null; }
    }

    function resizeShot3DRenderer() {
        const wrap = document.getElementById('shot3dViewport');
        if (!wrap) return;
        const w = Math.max(320, wrap.clientWidth || 640);
        const h = Math.max(180, Math.round(w * 9 / 16));
        if (s3d.mode === 'webgl' && s3d.renderer) {
            s3d.renderer.setSize(w, h, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
        } else if (s3d.mode === 'canvas3d' && s3d.canvas2d) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            s3d.canvas2d.width = Math.round(w * dpr);
            s3d.canvas2d.height = Math.round(h * dpr);
        }
    }

    function clearThreeGroup(grp) {
        if (!grp) return;
        while (grp.children.length > 0) grp.remove(grp.children[0]);
    }

    function makeGroundTexture(primary, secondary, grid) {
        const c = document.createElement('canvas');
        c.width = 256; c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = primary;
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 420; i++) {
            ctx.fillStyle = i % 2 === 0 ? secondary : 'rgba(255,255,255,0.03)';
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 14, 3 + Math.random() * 8);
        }
        if (grid) {
            ctx.strokeStyle = 'rgba(255,255,255,0.07)';
            ctx.lineWidth = 1;
            for (let x = 0; x <= 256; x += 32) {
                ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(0, x); ctx.lineTo(256, x); ctx.stroke();
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(14, 14);
        return tex;
    }

    function rebuildShot3DEnvironment() {
        if (s3d.mode !== 'webgl' || !s3d.envGroup) return;
        clearThreeGroup(s3d.envGroup);
        const env = document.getElementById('s3dEnv').value;

        let groundCol = '#1d222b', groundAlt = '#141820', useGrid = true;
        if (env === 'desert') { groundCol = '#7c5332'; groundAlt = '#633f24'; useGrid = false; }
        else if (env === 'mars') { groundCol = '#5c2c22'; groundAlt = '#3d1c15'; useGrid = true; }
        else if (env === 'forest') { groundCol = '#1c2b21'; groundAlt = '#132017'; useGrid = false; }
        else if (env === 'interior') { groundCol = '#2c2723'; groundAlt = '#211d1a'; useGrid = true; }
        else if (env === 'studio') { groundCol = '#2a2e36'; groundAlt = '#22262d'; useGrid = true; }

        const floorMat = new THREE.MeshStandardMaterial({
            map: makeGroundTexture(groundCol, groundAlt, useGrid),
            roughness: env === 'street' ? 0.38 : 0.85,
            metalness: env === 'street' ? 0.18 : 0.05
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        s3d.envGroup.add(floor);

        if (env === 'street') {
            const bMat = new THREE.MeshStandardMaterial({ color: '#1b2029', roughness: 0.85 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.8 });
            const positions = [[-8.5, -4], [-8.5, 4], [8.5, -4], [8.5, 4], [-5, -13], [5, -13]];
            positions.forEach(([x, z], idx) => {
                const h = 6 + (idx % 3) * 3;
                const b = new THREE.Mesh(new THREE.BoxGeometry(5.5, h, 5.5), bMat);
                b.position.set(x, h / 2, z);
                b.castShadow = true; b.receiveShadow = true;
                s3d.envGroup.add(b);
                const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), winMat);
                w.position.set(x > 0 ? x - 2.76 : x + 2.76, 3.2, z);
                w.rotation.y = Math.PI / 2;
                s3d.envGroup.add(w);
            });
            const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.6, roughness: 0.4 });
            const lampMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.5 });
            [[-4.8, -1.5], [4.8, -6]].forEach(([x, z]) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
                pole.position.set(x, 2.6, z);
                pole.castShadow = true;
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), lampMat);
                bulb.position.set(x, 5.25, z);
                s3d.envGroup.add(pole, bulb);
            });
        } else if (env === 'interior') {
            const wallMat = new THREE.MeshStandardMaterial({ color: '#262b34', roughness: 0.9 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat);
            backWall.position.set(0, 3, -5.5);
            backWall.receiveShadow = true;
            const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 12), wallMat);
            leftWall.position.set(-7.5, 3, 0);
            leftWall.receiveShadow = true;
            const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), new THREE.MeshBasicMaterial({ color: '#93c5fd' }));
            winFrame.position.set(0, 3.1, -5.33);
            s3d.envGroup.add(backWall, leftWall, winFrame);
        } else if (env === 'mars') {
            const towerMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.45, roughness: 0.5 });
            const neonMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.4 });
            [[-7, -7, 10], [7.5, -8, 13], [0, -14, 16], [-11, -12, 8]].forEach(([x, z, h]) => {
                const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 3.2), towerMat);
                t.position.set(x, h / 2, z);
                t.castShadow = true;
                const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.8, 0.18), neonMat);
                strip.position.set(x, h / 2, z + 1.65);
                s3d.envGroup.add(t, strip);
            });
            const dome = new THREE.Mesh(
                new THREE.SphereGeometry(5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                new THREE.MeshStandardMaterial({ color: '#0e7490', transparent: true, opacity: 0.35, roughness: 0.2 })
            );
            dome.position.set(8, 0, -14);
            s3d.envGroup.add(dome);
        } else if (env === 'desert') {
            const rockMat = new THREE.MeshStandardMaterial({ color: '#7c4a26', roughness: 0.95 });
            [[-8, -9, 4.5], [9, -11, 5.5], [-2, -16, 7], [12, -5, 3]].forEach(([x, z, s]) => {
                const mesa = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.65, s, s * 1.1, 7), rockMat);
                mesa.position.set(x, s * 0.55, z);
                mesa.castShadow = true; mesa.receiveShadow = true;
                s3d.envGroup.add(mesa);
            });
        } else if (env === 'forest') {
            const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.95 });
            const leafMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.9 });
            const trees = [[-5.5, -4], [-7, -8], [-3, -9], [4.5, -5], [7, -9], [2, -11], [-8, 1], [8, 0]];
            trees.forEach(([x, z], i) => {
                const h = 4 + (i % 3) * 1.2;
                const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 8), trunkMat);
                tr.position.set(x, h / 2, z);
                tr.castShadow = true;
                const crown = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.6, 7), leafMat);
                crown.position.set(x, h + 0.8, z);
                crown.castShadow = true;
                s3d.envGroup.add(tr, crown);
            });
        }
    }

    function rebuildShot3DProps() {
        if (s3d.mode !== 'webgl' || !s3d.propGroup) return;
        clearThreeGroup(s3d.propGroup);
        const prop = document.getElementById('s3dProp').value;
        if (prop === 'none') return;

        if (prop === 'suitcases') {
            const m = new THREE.MeshStandardMaterial({ color: '#4b3621', roughness: 0.75 });
            [[-0.9, 0.25, 0.8, 0.2], [0.95, 0.25, 0.7, -0.35], [-0.25, 0.22, 1.25, 0.1]].forEach(([x, y, z, ry]) => {
                const box = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.24), m);
                box.position.set(x, y, z);
                box.rotation.y = ry;
                box.castShadow = true; box.receiveShadow = true;
                s3d.propGroup.add(box);
            });
        } else if (prop === 'table') {
            const wood = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.7 });
            const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.1), wood);
            top.position.set(0, 0.85, 0.4);
            top.castShadow = true; top.receiveShadow = true;
            s3d.propGroup.add(top);
            [[-0.95, 0.0], [0.95, 0.0], [-0.95, 0.8], [0.95, 0.8]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), wood);
                leg.position.set(lx, 0.425, lz);
                leg.castShadow = true;
                s3d.propGroup.add(leg);
            });
        } else if (prop === 'monolith') {
            const m = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.25 });
            const holo = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.2, transparent: true, opacity: 0.7 });
            const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.8), m);
            base.position.set(0, 0.55, -0.8);
            base.castShadow = true;
            const scr = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.75, 0.06), holo);
            scr.position.set(0, 1.55, -0.8);
            s3d.propGroup.add(base, scr);
        } else if (prop === 'pillars') {
            const stone = new THREE.MeshStandardMaterial({ color: '#3b4252', roughness: 0.85 });
            [[-3.2, -2.5], [3.2, -2.5], [-3.2, 2.2], [3.2, 2.2]].forEach(([x, z]) => {
                const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 5.5, 12), stone);
                p.position.set(x, 2.75, z);
                p.castShadow = true; p.receiveShadow = true;
                s3d.propGroup.add(p);
            });
        }
    }

    function applyShot3DLighting() {
        const mode = document.getElementById('s3dLight').value;
        const wrap = document.getElementById('shot3dViewport');
        if (wrap) wrap.classList.toggle('bw-filter', mode === 'bw1942');
        if (s3d.mode !== 'webgl' || !s3d.lightGroup || !s3d.scene) return;
        clearThreeGroup(s3d.lightGroup);

        const cfg = {
            noir:   { bg: '#090c12', fog: 0.048, amb: ['#1e293b', 0.45], key: ['#fef3c7', 1.9, [4, 7, 5]], rim: ['#38bdf8', 1.3, [-5, 3.5, -5]] },
            golden: { bg: '#2b1a12', fog: 0.028, amb: ['#fed7aa', 0.65], key: ['#fb923c', 2.4, [8, 3.5, 4]], rim: ['#fde68a', 0.9, [-5, 4, -5]] },
            cyber:  { bg: '#07111a', fog: 0.042, amb: ['#164e63', 0.55], key: ['#06b6d4', 2.1, [-5, 5, 4]], rim: ['#f59e0b', 1.8, [5, 3.5, -4]] },
            moon:   { bg: '#08101c', fog: 0.045, amb: ['#1e3a5f', 0.5],  key: ['#93c5fd', 1.7, [-4, 8, 3]], rim: ['#cbd5e1', 0.9, [4, 3, -5]] },
            day:    { bg: '#475569', fog: 0.015, amb: ['#e2e8f0', 0.95], key: ['#ffffff', 1.8, [6, 10, 6]], rim: ['#bae6fd', 0.6, [-6, 4, -5]] },
            bw1942: { bg: '#0b0d11', fog: 0.052, amb: ['#334155', 0.38], key: ['#ffffff', 2.3, [5, 6.5, 4]], rim: ['#e2e8f0', 1.4, [-5, 3, -4]] }
        }[mode] || { bg: '#090c12', fog: 0.04, amb: ['#334155', 0.5], key: ['#ffffff', 1.8, [4, 7, 5]], rim: ['#38bdf8', 1.0, [-4, 3, -4]] };

        s3d.scene.background = new THREE.Color(cfg.bg);
        s3d.scene.fog = new THREE.FogExp2(cfg.bg, cfg.fog);

        const hemi = new THREE.HemisphereLight(cfg.amb[0], '#0b0e14', cfg.amb[1]);
        const keyLight = new THREE.DirectionalLight(cfg.key[0], cfg.key[1]);
        keyLight.position.set(...cfg.key[2]);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 30;
        keyLight.shadow.camera.left = -10;
        keyLight.shadow.camera.right = 10;
        keyLight.shadow.camera.top = 10;
        keyLight.shadow.camera.bottom = -10;

        const rimLight = new THREE.PointLight(cfg.rim[0], cfg.rim[1], 22);
        rimLight.position.set(...cfg.rim[2]);

        s3d.lightGroup.add(hemi, keyLight, rimLight);
    }

    function makeFabricTexture(baseHex) {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex || '#334155';
        ctx.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y += 2) {
            ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
            ctx.fillRect(0, y, 128, 1);
        }
        for (let x = 0; x < 128; x += 3) {
            ctx.fillStyle = 'rgba(0,0,0,0.025)';
            ctx.fillRect(x, 0, 1, 128);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 3);
        return tex;
    }

    function createShot3DMannequin(name, opts) {
        const root = new THREE.Group();
        const cfg = opts || {};
        const bodyType = cfg.body || 'standard';
        const isWoman = cfg.gender === 'woman';
        const scaleH = bodyType === 'kid' ? 0.78 : (bodyType === 'broad' ? 1.04 : 1.0);
        const shoulderW = bodyType === 'broad' ? 0.25 : (isWoman || bodyType === 'slim' ? 0.185 : 0.215);
        const hipW = isWoman ? 0.14 : (bodyType === 'broad' ? 0.145 : 0.125);

        const skinMat = new THREE.MeshStandardMaterial({ color: cfg.skin || '#e5b896', roughness: 0.56, metalness: 0.03 });
        const coatMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture(cfg.outfit || '#334155'), roughness: 0.78, metalness: 0.06 });
        const accentMat = new THREE.MeshStandardMaterial({ color: cfg.accent || '#cbd5e1', roughness: 0.65 });
        const pantsMat = new THREE.MeshStandardMaterial({ map: makeFabricTexture('#181d26'), roughness: 0.84, metalness: 0.04 });
        const shoeMat = new THREE.MeshStandardMaterial({ color: '#111318', roughness: 0.42, metalness: 0.15 });
        const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair || '#1f2937', roughness: 0.72 });
        const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 });
        const irisMat = new THREE.MeshStandardMaterial({ color: cfg.eyeColor || '#2563eb', roughness: 0.15 });
        const pupilMat = new THREE.MeshStandardMaterial({ color: '#090a0d', roughness: 0.1 });
        const lipMat = new THREE.MeshStandardMaterial({ color: '#a86458', roughness: 0.5 });

        const pelvisPivot = new THREE.Group();
        pelvisPivot.position.set(0, 0.92, 0);
        root.add(pelvisPivot);

        const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.12, hipW * 1.02, 0.16, 14), pantsMat);
        pelvis.scale.set(1.15, 1, 0.78);
        pelvis.castShadow = true;
        pelvisPivot.add(pelvis);

        const belt = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.15, hipW * 1.15, 0.04, 14), shoeMat);
        belt.scale.set(1.16, 1, 0.8);
        belt.position.y = 0.06;
        pelvisPivot.add(belt);

        function buildLeg(side) {
            const hip = new THREE.Group();
            hip.position.set(side * (hipW * 0.62), -0.05, 0);
            pelvisPivot.add(hip);
            const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.42, 12), pantsMat);
            thigh.position.y = -0.21; thigh.castShadow = true;
            hip.add(thigh);
            const knee = new THREE.Group();
            knee.position.set(0, -0.42, 0);
            hip.add(knee);
            knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 10), pantsMat));
            const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.40, 12), pantsMat);
            calf.position.y = -0.20; calf.castShadow = true;
            knee.add(calf);
            const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.07, 0.22), shoeMat);
            shoe.position.set(0, -0.415, 0.045); shoe.castShadow = true;
            knee.add(shoe);
            return { hip, knee };
        }
        const legL = buildLeg(-1);
        const legR = buildLeg(1);

        const torsoPivot = new THREE.Group();
        torsoPivot.position.set(0, 0.08, 0);
        pelvisPivot.add(torsoPivot);

        const waist = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 0.82, hipW * 1.05, 0.22, 14), coatMat);
        waist.scale.set(1.08, 1, 0.72);
        waist.position.y = 0.11; waist.castShadow = true;
        torsoPivot.add(waist);

        const chest = new THREE.Mesh(new THREE.CylinderGeometry(shoulderW * 1.02, shoulderW * 0.82, 0.30, 16), coatMat);
        chest.scale.set(1.12, 1, 0.74);
        chest.position.y = 0.35; chest.castShadow = true;
        torsoPivot.add(chest);

        const shirtV = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), accentMat);
        shirtV.rotation.x = Math.PI;
        shirtV.rotation.y = Math.PI / 4;
        shirtV.position.set(0, 0.40, shoulderW * 0.68);
        torsoPivot.add(shirtV);

        const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(hipW * 1.18, hipW * 1.28, 0.24, 14), coatMat);
        coatHem.scale.set(1.14, 1, 0.78);
        coatHem.position.y = -0.06; coatHem.castShadow = true;
        torsoPivot.add(coatHem);

        [-1, 1].forEach(side => {
            const sh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), coatMat);
            sh.position.set(side * (shoulderW + 0.02), 0.47, 0);
            sh.castShadow = true;
            torsoPivot.add(sh);
        });

        function buildArm(side) {
            const shoulder = new THREE.Group();
            shoulder.position.set(side * (shoulderW + 0.03), 0.46, 0);
            torsoPivot.add(shoulder);
            const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.28, 10), coatMat);
            upperArm.position.y = -0.14; upperArm.castShadow = true;
            shoulder.add(upperArm);
            const elbow = new THREE.Group();
            elbow.position.set(0, -0.28, 0);
            shoulder.add(elbow);
            elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), coatMat));
            const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.26, 10), coatMat);
            forearm.position.y = -0.13; forearm.castShadow = true;
            elbow.add(forearm);
            const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
            hand.scale.set(0.85, 1.15, 0.6);
            hand.position.y = -0.28; hand.castShadow = true;
            elbow.add(hand);
            return { shoulder, elbow };
        }
        const armL = buildArm(-1);
        const armR = buildArm(1);

        const neckPivot = new THREE.Group();
        neckPivot.position.set(0, 0.52, 0);
        torsoPivot.add(neckPivot);
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.11, 12), skinMat);
        neck.position.y = 0.04; neck.castShadow = true;
        neckPivot.add(neck);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.17, 0.01);
        neckPivot.add(headGroup);

        const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 20), skinMat);
        cranium.scale.set(0.92, 1.12, 0.98); cranium.castShadow = true;
        headGroup.add(cranium);
        const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), skinMat);
        jaw.scale.set(0.9, 0.85, 0.92); jaw.position.set(0, -0.055, 0.025);
        headGroup.add(jaw);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 6), skinMat);
        nose.rotation.x = Math.PI * 0.42; nose.position.set(0, -0.008, 0.115);
        headGroup.add(nose);
        [-1, 1].forEach(side => {
            const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
            ear.scale.set(0.45, 1.1, 0.7); ear.position.set(side * 0.106, -0.005, -0.005);
            headGroup.add(ear);
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), eyeWhiteMat);
            eye.position.set(side * 0.04, 0.018, 0.098);
            const iris = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 8), irisMat);
            iris.position.set(side * 0.04, 0.018, 0.111);
            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), pupilMat);
            pupil.position.set(side * 0.04, 0.018, 0.117);
            const brow = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.008, 0.01), hairMat);
            brow.position.set(side * 0.04, 0.042, 0.104); brow.rotation.z = side * -0.08;
            headGroup.add(eye, iris, pupil, brow);
        });
        const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 0.01), lipMat);
        mouth.position.set(0, -0.056, 0.102);
        headGroup.add(mouth);

        const hStyle = cfg.hairStyle || 'short';
        if (hStyle !== 'none' && hStyle !== 'bald') {
            const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.124, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
            topHair.scale.set(0.95, 1.12, 1.02); topHair.position.set(0, 0.015, -0.008);
            headGroup.add(topHair);
            if (hStyle === 'long' || hStyle === 'bob') {
                const len = hStyle === 'long' ? 0.24 : 0.14;
                const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.118, len, 14, 1, false, Math.PI * 0.65, Math.PI * 1.7), hairMat);
                backHair.position.set(0, -len / 2 + 0.02, -0.02);
                headGroup.add(backHair);
            }
        }
        if (cfg.glasses === 'sunglasses' || cfg.glasses === 'visor') {
            const visMat = new THREE.MeshStandardMaterial({ color: cfg.glasses === 'visor' ? '#06b6d4' : '#090a0d', metalness: 0.7, roughness: 0.15 });
            const visor = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.032, 0.02), visMat);
            visor.position.set(0, 0.02, 0.114);
            headGroup.add(visor);
        }
        const hatMat = new THREE.MeshStandardMaterial({ color: cfg.hatColor || '#1e293b', roughness: 0.75 });
        if (cfg.hat === 'beret') {
            const beret = new THREE.Mesh(new THREE.SphereGeometry(0.132, 16, 10), hatMat);
            beret.scale.set(1.15, 0.38, 1.12); beret.position.set(0.02, 0.125, -0.01); beret.rotation.z = -0.18;
            headGroup.add(beret);
        } else if (cfg.hat === 'cowboy' || cfg.hat === 'fedora') {
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.014, 20), hatMat);
            brim.position.set(0, 0.105, 0);
            const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.112, 0.11, 16), hatMat);
            crown.position.set(0, 0.155, 0);
            headGroup.add(brim, crown);
        } else if (cfg.hat === 'cap') {
            const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hatMat);
            capTop.position.set(0, 0.08, 0);
            const peak = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, 0.10), shoeMat);
            peak.position.set(0, 0.082, 0.11);
            headGroup.add(capTop, peak);
        }

        root.scale.setScalar(scaleH);
        root.userData = { pelvisPivot, torsoPivot, neckPivot, legL, legR, armL, armR, scaleH };
        return root;
    }

    function applyMannequinPose(actor) {
        if (!actor.mesh || !actor.mesh.userData) return;
        const u = actor.mesh.userData;
        u.pelvisPivot.position.y = 0.92;
        u.pelvisPivot.rotation.set(0, 0, 0);
        u.torsoPivot.rotation.set(0, 0, 0);
        u.neckPivot.rotation.set(0, 0, 0);
        u.legL.hip.rotation.set(0, 0, 0); u.legL.knee.rotation.set(0, 0, 0);
        u.legR.hip.rotation.set(0, 0, 0); u.legR.knee.rotation.set(0, 0, 0);
        u.armL.shoulder.rotation.set(0, 0, 0.08); u.armL.elbow.rotation.set(-0.18, 0, 0);
        u.armR.shoulder.rotation.set(0, 0, -0.08); u.armR.elbow.rotation.set(-0.18, 0, 0);

        if (actor.pose === 'stand') {
            u.torsoPivot.rotation.y = 0.06;
            u.neckPivot.rotation.y = -0.06;
            u.legR.hip.rotation.x = -0.08; u.legR.knee.rotation.x = 0.12;
        } else if (actor.pose === 'talk') {
            u.torsoPivot.rotation.set(0.05, 0.10, 0);
            u.neckPivot.rotation.set(-0.04, -0.08, 0.05);
            u.armL.shoulder.rotation.set(-0.45, 0.15, 0.12);
            u.armL.elbow.rotation.set(-0.95, 0, 0);
            u.armR.shoulder.rotation.set(-0.65, -0.2, -0.15);
            u.armR.elbow.rotation.set(-1.15, 0, 0);
        } else if (actor.pose === 'walk') {
            u.pelvisPivot.position.y = 0.89;
            u.torsoPivot.rotation.x = 0.08;
            u.legL.hip.rotation.x = -0.42; u.legL.knee.rotation.x = 0.25;
            u.legR.hip.rotation.x = 0.34;  u.legR.knee.rotation.x = 0.48;
            u.armL.shoulder.rotation.x = 0.35; u.armL.elbow.rotation.x = -0.35;
            u.armR.shoulder.rotation.x = -0.45; u.armR.elbow.rotation.x = -0.55;
        } else if (actor.pose === 'confront') {
            u.pelvisPivot.position.y = 0.87;
            u.torsoPivot.rotation.set(0.14, -0.18, 0);
            u.neckPivot.rotation.y = 0.16;
            u.legL.hip.rotation.x = -0.22; u.legL.knee.rotation.x = 0.28;
            u.legR.hip.rotation.x = 0.18;  u.legR.knee.rotation.x = 0.22;
            u.armL.shoulder.rotation.set(-0.75, 0.2, 0.18); u.armL.elbow.rotation.x = -1.1;
            u.armR.shoulder.rotation.set(-1.05, -0.15, -0.12); u.armR.elbow.rotation.x = -0.9;
        } else if (actor.pose === 'handsup') {
            u.torsoPivot.rotation.x = -0.05;
            u.armL.shoulder.rotation.set(-2.35, 0, 0.28); u.armL.elbow.rotation.x = -0.45;
            u.armR.shoulder.rotation.set(-2.35, 0, -0.28); u.armR.elbow.rotation.x = -0.45;
        } else if (actor.pose === 'sit') {
            u.pelvisPivot.position.y = 0.54;
            u.torsoPivot.rotation.x = 0.12;
            u.legL.hip.rotation.x = -1.42; u.legL.knee.rotation.x = 1.42;
            u.legR.hip.rotation.x = -1.42; u.legR.knee.rotation.x = 1.42;
            u.armL.shoulder.rotation.set(-0.45, 0, 0.10); u.armL.elbow.rotation.x = -0.85;
            u.armR.shoulder.rotation.set(-0.45, 0, -0.10); u.armR.elbow.rotation.x = -0.85;
        }
    }

    function clearShot3DActors() {
        if (s3d.scene) s3d.actors.forEach(a => { if (a.mesh) s3d.scene.remove(a.mesh); });
        s3d.actors = [];
    }

    function populateShot3DActorsFromScene(scene) {
        clearShot3DActors();
        const chars = (scene && scene.characterIds ? scene.characterIds : [])
            .map(id => appState.characters.find(c => c.id === id))
            .filter(Boolean);

        const palette = ['#2563eb', '#dc2626', '#059669', '#d97706', '#7c3aed'];
        const list = chars.length > 0 ? chars : [
            { name: 'Protagoniste', spStudioConfig: { outfitColor: '#2563eb', skinColor: '#e5b896', hairColor: '#1f2937', hair: 'short' } },
            { name: 'Interlocuteur', spStudioConfig: { outfitColor: '#dc2626', skinColor: '#f6cfa6', hairColor: '#3b2416', hair: 'bob' } }
        ];

        list.forEach((c, idx) => {
            const sp = c.spStudioConfig || {};
            const cs = c.charStudioConfig || {};
            const opts = {
                outfit: sp.outfitColor || palette[idx % palette.length],
                accent: sp.outfitAccent || '#cbd5e1',
                skin: sp.skinColor || '#e5b896',
                hair: sp.hairColor || '#1f2937',
                hairStyle: sp.hair || 'short',
                eyeColor: sp.eyeColor || '#2563eb',
                hat: sp.hat || 'none',
                hatColor: sp.hatColor || '#1e293b',
                glasses: sp.glasses || 'none',
                body: sp.body || 'standard',
                gender: cs.csGender || 'man'
            };
            const spread = list.length === 1 ? 0 : (idx - (list.length - 1) / 2) * 1.55;
            const zPos = idx % 2 === 0 ? 0.2 : -0.35;
            const rotY = list.length > 1 ? (spread < 0 ? 0.52 : -0.52) : 0;
            let mesh = null;
            if (s3d.mode === 'webgl' && s3d.scene) {
                mesh = createShot3DMannequin(c.name, opts);
                mesh.position.set(spread, 0, zPos);
                mesh.rotation.y = rotY;
                s3d.scene.add(mesh);
            }
            const actorObj = { name: c.name, mesh, opts, x: spread, z: zPos, rotDeg: Math.round(rotY * 180 / Math.PI), pose: 'stand' };
            applyMannequinPose(actorObj);
            s3d.actors.push(actorObj);
        });
        s3d.selectedActorIdx = 0;
        renderShot3DActorControls();
    }

    function addExtraShot3DActor() {
        const idx = s3d.actors.length;
        const opts = { outfit: '#475569', accent: '#cbd5e1', skin: '#e5b896', hair: '#1f2937', hairStyle: 'short', hat: 'none', glasses: 'none', body: 'standard', gender: 'man' };
        const x = (idx % 2 === 0 ? 1 : -1) * (1.2 + idx * 0.4);
        const z = -1.2;
        let mesh = null;
        if (s3d.mode === 'webgl' && s3d.scene) {
            mesh = createShot3DMannequin(`Figurant ${idx + 1}`, opts);
            mesh.position.set(x, 0, z);
            s3d.scene.add(mesh);
        }
        const actorObj = { name: `Figurant ${idx + 1}`, mesh, opts, x, z, rotDeg: 0, pose: 'stand' };
        applyMannequinPose(actorObj);
        s3d.actors.push(actorObj);
        s3d.selectedActorIdx = s3d.actors.length - 1;
        renderShot3DActorControls();
    }

    function renderShot3DActorControls() {
        const pills = document.getElementById('s3dActorsPills');
        pills.innerHTML = s3d.actors.map((a, i) =>
            `<button type="button" class="shot3d-actor-pill ${i === s3d.selectedActorIdx ? 'active' : ''}" onclick="selectShot3DActor(${i})">👤 ${escapeHtml(a.name)}</button>`
        ).join('');
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        document.getElementById('s3dActX').value = cur.x.toFixed(1);
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZ').value = cur.z.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRot').value = cur.rotDeg;
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        document.getElementById('s3dActPose').value = cur.pose;
    }

    function selectShot3DActor(idx) {
        s3d.selectedActorIdx = idx;
        renderShot3DActorControls();
    }

    function updateSelectedShot3DActor() {
        const cur = s3d.actors[s3d.selectedActorIdx];
        if (!cur) return;
        cur.x = parseFloat(document.getElementById('s3dActX').value) || 0;
        cur.z = parseFloat(document.getElementById('s3dActZ').value) || 0;
        cur.rotDeg = parseInt(document.getElementById('s3dActRot').value, 10) || 0;
        cur.pose = document.getElementById('s3dActPose').value;
        document.getElementById('s3dActXVal').textContent = cur.x.toFixed(1);
        document.getElementById('s3dActZVal').textContent = cur.z.toFixed(1);
        document.getElementById('s3dActRotVal').textContent = `${cur.rotDeg}°`;
        if (cur.mesh) {
            cur.mesh.position.x = cur.x;
            cur.mesh.position.z = cur.z;
            cur.mesh.rotation.y = cur.rotDeg * Math.PI / 180;
            applyMannequinPose(cur);
        }
    }

    function updateShot3DFocal() {
        const focal = parseInt(document.getElementById('s3dFocal').value, 10) || 35;
        const vFov = 2 * Math.atan(24 / (2 * focal)) * (180 / Math.PI);
        if (s3d.camera) {
            s3d.camera.fov = vFov;
            s3d.camera.updateProjectionMatrix();
        }
        updateShot3DHud();
    }

    function setShot3DCameraPreset(preset) {
        s3d.dutchRoll = 0;
        const focusActor = s3d.actors[0] || { x: 0, z: 0 };
        if (preset === 'wide') {
            s3d.target = { x: 0, y: 1.3, z: -0.5 };
            s3d.spherical = { radius: 10.5, theta: 0.2, phi: 1.35 };
            document.getElementById('s3dFocal').value = '24';
            s3d.presetLabel = 'Plan Large';
        } else if (preset === 'medium') {
            s3d.target = { x: 0, y: 1.25, z: 0 };
            s3d.spherical = { radius: 5.2, theta: 0.25, phi: 1.42 };
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plan Moyen';
        } else if (preset === 'closeup') {
            s3d.target = { x: focusActor.x, y: 1.62, z: focusActor.z };
            s3d.spherical = { radius: 2.3, theta: 0.12, phi: 1.48 };
            document.getElementById('s3dFocal').value = '85';
            s3d.presetLabel = 'Gros Plan';
        } else if (preset === 'low') {
            s3d.target = { x: 0, y: 1.5, z: 0 };
            s3d.spherical = { radius: 4.4, theta: 0.35, phi: 1.55 };
            document.getElementById('s3dFocal').value = '24';
            s3d.presetLabel = 'Contre-plongée';
        } else if (preset === 'high') {
            s3d.target = { x: 0, y: 0.9, z: 0 };
            s3d.spherical = { radius: 7.5, theta: 0.45, phi: 0.72 };
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plongée';
        } else if (preset === 'ots') {
            s3d.target = { x: 0.4, y: 1.45, z: -0.3 };
            s3d.spherical = { radius: 3.6, theta: -0.95, phi: 1.44 };
            document.getElementById('s3dFocal').value = '50';
            s3d.presetLabel = "Par-dessus l'épaule";
        } else if (preset === 'dutch') {
            s3d.target = { x: 0, y: 1.25, z: 0 };
            s3d.spherical = { radius: 4.8, theta: 0.4, phi: 1.42 };
            s3d.dutchRoll = 0.22;
            document.getElementById('s3dFocal').value = '35';
            s3d.presetLabel = 'Plan Cassé';
        }
        updateShot3DFocal();
        updateShot3DCameraTransform();
    }

    function resetShot3DCamera() {
        setShot3DCameraPreset('medium');
    }

    function getShot3DCameraPos() {
        const { radius, theta, phi } = s3d.spherical;
        return {
            x: s3d.target.x + radius * Math.sin(phi) * Math.sin(theta),
            y: Math.max(0.25, s3d.target.y + radius * Math.cos(phi)),
            z: s3d.target.z + radius * Math.sin(phi) * Math.cos(theta)
        };
    }

    function updateShot3DCameraTransform() {
        const pos = getShot3DCameraPos();
        if (s3d.mode === 'webgl' && s3d.camera) {
            s3d.camera.position.set(pos.x, pos.y, pos.z);
            s3d.camera.lookAt(s3d.target.x, s3d.target.y, s3d.target.z);
            if (s3d.dutchRoll) s3d.camera.rotateZ(s3d.dutchRoll);
        }
        updateShot3DHud();
    }

    function updateShot3DHud() {
        const focal = document.getElementById('s3dFocal').value;
        const badge = document.getElementById('shot3dHudBadge');
        const engineTag = s3d.mode === 'webgl' ? 'WebGL 3D' : (s3d.mode === 'canvas3d' ? '3D Local' : '...');
        if (badge) badge.textContent = `${focal}mm • ${s3d.presetLabel} • ${engineTag}`;
    }

    // --- MOTEUR 3D CANVAS HORS-LIGNE (ZERO DÉPENDANCE, PROJECTION PERSPECTIVE) ---
    function renderCanvas3DFrame(ctx, W, H) {
        const env = document.getElementById('s3dEnv').value;
        const lightMode = document.getElementById('s3dLight').value;
        const prop = document.getElementById('s3dProp').value;
        const focal = parseInt(document.getElementById('s3dFocal').value, 10) || 35;

        const pal = {
            noir:   { skyTop: '#070a10', skyBot: '#161f2e', ground: '#10151f', grid: 'rgba(148,163,184,0.16)', glow1: 'rgba(56,189,248,0.22)', glow2: 'rgba(245,158,11,0.18)' },
            golden: { skyTop: '#26140c', skyBot: '#7c3f1c', ground: '#3b2416', grid: 'rgba(253,186,116,0.18)', glow1: 'rgba(251,146,60,0.28)', glow2: 'rgba(253,224,71,0.16)' },
            cyber:  { skyTop: '#040d16', skyBot: '#0f293a', ground: '#0a1622', grid: 'rgba(6,182,212,0.22)',   glow1: 'rgba(6,182,212,0.32)',  glow2: 'rgba(245,158,11,0.24)' },
            moon:   { skyTop: '#060c18', skyBot: '#162844', ground: '#0b1424', grid: 'rgba(147,197,253,0.16)', glow1: 'rgba(147,197,253,0.25)',glow2: 'rgba(203,213,225,0.14)' },
            day:    { skyTop: '#334155', skyBot: '#64748b', ground: '#3b4252', grid: 'rgba(255,255,255,0.16)', glow1: 'rgba(255,255,255,0.18)',glow2: 'rgba(186,230,253,0.14)' },
            bw1942: { skyTop: '#090a0d', skyBot: '#24272e', ground: '#15171c', grid: 'rgba(226,232,240,0.16)', glow1: 'rgba(255,255,255,0.22)',glow2: 'rgba(203,213,225,0.16)' }
        }[lightMode] || { skyTop: '#070a10', skyBot: '#161f2e', ground: '#10151f', grid: 'rgba(148,163,184,0.16)', glow1: 'rgba(56,189,248,0.22)', glow2: 'rgba(245,158,11,0.18)' };

        // Caméra 3D (vecteurs forward, right, up)
        const cam = getShot3DCameraPos();
        const fx = s3d.target.x - cam.x, fy = s3d.target.y - cam.y, fz = s3d.target.z - cam.z;
        const flen = Math.hypot(fx, fy, fz) || 1;
        const F = [fx / flen, fy / flen, fz / flen];
        let rx = -F[2], ry = 0, rz = F[0];
        const rlen = Math.hypot(rx, rz) || 1;
        let R = [rx / rlen, 0, rz / rlen];
        let U = [
            R[1] * F[2] - R[2] * F[1],
            R[2] * F[0] - R[0] * F[2],
            R[0] * F[1] - R[1] * F[0]
        ];
        if (s3d.dutchRoll) {
            const c = Math.cos(s3d.dutchRoll), s = Math.sin(s3d.dutchRoll);
            const R2 = [R[0]*c + U[0]*s, R[1]*c + U[1]*s, R[2]*c + U[2]*s];
            const U2 = [-R[0]*s + U[0]*c, -R[1]*s + U[1]*c, -R[2]*s + U[2]*c];
            R = R2; U = U2;
        }
        const fScale = (H / 2) / Math.tan(Math.atan(24 / (2 * focal)));

        function project(x, y, z) {
            const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
            const cz = dx * F[0] + dy * F[1] + dz * F[2];
            if (cz <= 0.15) return null;
            const cx = dx * R[0] + dy * R[1] + dz * R[2];
            const cy = dx * U[0] + dy * U[1] + dz * U[2];
            return { x: W / 2 + (cx / cz) * fScale, y: H / 2 - (cy / cz) * fScale, z: cz, s: fScale / cz };
        }

        // Fond dégradé ciel
        const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, pal.skyTop);
        skyGrad.addColorStop(0.65, pal.skyBot);
        skyGrad.addColorStop(1, pal.ground);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);

        // Halos lumineux cinéma
        const g1 = ctx.createRadialGradient(W * 0.25, H * 0.35, 10, W * 0.25, H * 0.35, W * 0.45);
        g1.addColorStop(0, pal.glow1); g1.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
        const g2 = ctx.createRadialGradient(W * 0.78, H * 0.4, 10, W * 0.78, H * 0.4, W * 0.4);
        g2.addColorStop(0, pal.glow2); g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

        // Sol en perspective (grille 3D)
        ctx.strokeStyle = pal.grid;
        ctx.lineWidth = Math.max(1, W / 900);
        for (let i = -12; i <= 12; i += 2) {
            const p1 = project(i, 0, -14), p2 = project(i, 0, 10);
            if (p1 && p2) { ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
            const q1 = project(-14, 0, i), q2 = project(14, 0, i);
            if (q1 && q2) { ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.stroke(); }
        }

        // Collecte des objets 3D (décors, accessoires, acteurs) triés par profondeur Z
        const drawables = [];

        function pushBox(cx, cy, cz, bw, bh, col, accent) {
            const base = project(cx, cy - bh / 2, cz);
            const top = project(cx, cy + bh / 2, cz);
            if (!base || !top) return;
            const pxW = bw * base.s;
            const pxH = Math.abs(base.y - top.y);
            drawables.push({
                z: base.z,
                draw: () => {
                    ctx.fillStyle = col;
                    ctx.fillRect(base.x - pxW / 2, top.y, pxW, pxH);
                    if (accent) {
                        ctx.fillStyle = accent;
                        ctx.fillRect(base.x - pxW * 0.12, top.y + pxH * 0.12, pxW * 0.24, pxH * 0.72);
                    }
                }
            });
        }

        if (env === 'street') {
            [[-7, 3.5, -6, 3.2, 7], [7, 4, -6, 3.2, 8], [-4.5, 4.5, -12, 3.8, 9], [4.5, 4, -12, 3.6, 8]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#151a24','rgba(251,191,36,0.35)'));
        } else if (env === 'mars') {
            [[-6, 4.5, -8, 2.5, 9], [6.5, 5.5, -9, 2.8, 11], [0, 6.5, -13, 3.2, 13]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#1e293b','rgba(6,182,212,0.75)'));
        } else if (env === 'desert') {
            [[-7, 2.2, -9, 4.5, 4.4], [8, 2.6, -10, 5.2, 5.2], [0, 3.2, -14, 6.5, 6.4]].forEach(([x,y,z,bw,bh]) => pushBox(x,y,z,bw,bh,'#6b3f22',null));
        } else if (env === 'forest') {
            [[-5, -5], [-7, -8], [-2.5, -9], [4.5, -5.5], [7, -9], [2, -10]].forEach(([x, z]) => {
                pushBox(x, 1.8, z, 0.45, 3.6, '#3b2416', null);
                pushBox(x, 4.2, z, 2.2, 2.8, '#14532d', null);
            });
        } else if (env === 'interior') {
            pushBox(0, 2.8, -5.5, 14, 5.6, '#232832', 'rgba(147,197,253,0.45)');
        }

        if (prop === 'suitcases') {
            [[-0.9, 0.25, 0.8], [0.95, 0.25, 0.7]].forEach(([x,y,z]) => pushBox(x,y,z,0.65,0.45,'#5c3d24',null));
        } else if (prop === 'table') {
            pushBox(0, 0.45, 0.4, 2.0, 0.9, '#4a3525', null);
        } else if (prop === 'monolith') {
            pushBox(0, 0.95, -0.8, 1.5, 1.9, '#0f172a', 'rgba(6,182,212,0.85)');
        } else if (prop === 'pillars') {
            [[-3.2, -2.5], [3.2, -2.5]].forEach(([x,z]) => pushBox(x, 2.5, z, 0.7, 5.0, '#3b4252', null));
        }

        // Acteurs 3D articulés projetés en perspective
        s3d.actors.forEach((a, idx) => {
            const opts = a.opts || {};
            const scaleH = opts.body === 'kid' ? 0.78 : (opts.body === 'broad' ? 1.05 : 1.0);
            const pFoot = project(a.x, 0, a.z);
            const pHip = project(a.x, (a.pose === 'sit' ? 0.54 : 0.92) * scaleH, a.z);
            const pHead = project(a.x, (a.pose === 'sit' ? 1.25 : 1.66) * scaleH, a.z);
            if (!pFoot || !pHip || !pHead) return;

            drawables.push({
                z: pHip.z,
                draw: () => {
                    const u = pHip.s * scaleH;
                    const shW = (opts.body === 'broad' ? 0.27 : (opts.gender === 'woman' || opts.body === 'slim' ? 0.20 : 0.23)) * u;
                    const headR = 0.125 * u;
                    const isSel = idx === s3d.selectedActorIdx;

                    // Ombre au sol
                    ctx.fillStyle = 'rgba(0,0,0,0.42)';
                    ctx.beginPath();
                    ctx.ellipse(pFoot.x, pFoot.y, shW * 1.1, shW * 0.32, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Jambes
                    ctx.strokeStyle = '#181d26';
                    ctx.lineWidth = Math.max(3, 0.11 * u);
                    ctx.lineCap = 'round';
                    const legSpread = a.pose === 'walk' ? 0.16 * u : (a.pose === 'confront' ? 0.14 * u : 0.08 * u);
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW * 0.35, pHip.y);
                    ctx.lineTo(pFoot.x - legSpread, pFoot.y);
                    ctx.moveTo(pHip.x + shW * 0.35, pHip.y);
                    ctx.lineTo(pFoot.x + legSpread, pFoot.y);
                    ctx.stroke();

                    // Torse / Veste
                    const shY = pHead.y + headR * 1.45;
                    ctx.fillStyle = opts.outfit || '#334155';
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW, shY);
                    ctx.lineTo(pHip.x + shW, shY);
                    ctx.lineTo(pHip.x + shW * 0.85, pHip.y + 0.12 * u);
                    ctx.lineTo(pHip.x - shW * 0.85, pHip.y + 0.12 * u);
                    ctx.closePath();
                    ctx.fill();

                    // Col / Accent
                    ctx.fillStyle = opts.accent || '#cbd5e1';
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW * 0.28, shY);
                    ctx.lineTo(pHip.x + shW * 0.28, shY);
                    ctx.lineTo(pHip.x, shY + 0.22 * u);
                    ctx.closePath();
                    ctx.fill();

                    // Bras selon la posture
                    ctx.strokeStyle = opts.outfit || '#334155';
                    ctx.lineWidth = Math.max(2.5, 0.085 * u);
                    const armLen = 0.54 * u;
                    let lx = pHip.x - shW * 1.15, ly = shY + armLen;
                    let rx = pHip.x + shW * 1.15, ry = shY + armLen;
                    if (a.pose === 'handsup') { ly = shY - armLen * 0.8; ry = shY - armLen * 0.8; }
                    else if (a.pose === 'confront') { lx = pHip.x - shW * 0.4; ly = shY + armLen * 0.25; rx = pHip.x + shW * 1.3; ry = shY + armLen * 0.15; }
                    else if (a.pose === 'talk') { lx = pHip.x - shW * 1.3; ly = shY + armLen * 0.45; rx = pHip.x + shW * 0.8; ry = shY + armLen * 0.3; }
                    ctx.beginPath();
                    ctx.moveTo(pHip.x - shW, shY + 0.05 * u); ctx.lineTo(lx, ly);
                    ctx.moveTo(pHip.x + shW, shY + 0.05 * u); ctx.lineTo(rx, ry);
                    ctx.stroke();

                    // Tête + Visage
                    ctx.fillStyle = opts.skin || '#e5b896';
                    ctx.beginPath();
                    ctx.ellipse(pHead.x, pHead.y, headR * 0.9, headR * 1.1, 0, 0, Math.PI * 2);
                    ctx.fill();

                    // Cheveux
                    if (opts.hairStyle !== 'none' && opts.hairStyle !== 'bald') {
                        ctx.fillStyle = opts.hair || '#1f2937';
                        ctx.beginPath();
                        ctx.arc(pHead.x, pHead.y - headR * 0.15, headR * 0.98, Math.PI, Math.PI * 2);
                        ctx.fill();
                        if (opts.hairStyle === 'long' || opts.hairStyle === 'bob') {
                            ctx.fillRect(pHead.x - headR * 1.0, pHead.y - headR * 0.1, headR * 0.3, headR * (opts.hairStyle === 'long' ? 1.8 : 1.0));
                            ctx.fillRect(pHead.x + headR * 0.7, pHead.y - headR * 0.1, headR * 0.3, headR * (opts.hairStyle === 'long' ? 1.8 : 1.0));
                        }
                    }

                    // Yeux / Lunettes / Visière
                    if (opts.glasses === 'visor' || opts.glasses === 'sunglasses') {
                        ctx.fillStyle = opts.glasses === 'visor' ? '#06b6d4' : '#090a0d';
                        ctx.fillRect(pHead.x - headR * 0.65, pHead.y - headR * 0.12, headR * 1.3, headR * 0.28);
                    } else {
                        ctx.fillStyle = '#0f172a';
                        ctx.beginPath();
                        ctx.arc(pHead.x - headR * 0.32, pHead.y, Math.max(1.5, headR * 0.12), 0, Math.PI * 2);
                        ctx.arc(pHead.x + headR * 0.32, pHead.y, Math.max(1.5, headR * 0.12), 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // Chapeau
                    if (opts.hat === 'fedora' || opts.hat === 'cowboy') {
                        ctx.fillStyle = opts.hatColor || '#3b2416';
                        ctx.fillRect(pHead.x - headR * 1.45, pHead.y - headR * 0.85, headR * 2.9, headR * 0.22);
                        ctx.fillRect(pHead.x - headR * 0.85, pHead.y - headR * 1.55, headR * 1.7, headR * 0.75);
                    } else if (opts.hat === 'beret') {
                        ctx.fillStyle = opts.hatColor || '#831843';
                        ctx.beginPath();
                        ctx.ellipse(pHead.x + headR * 0.1, pHead.y - headR * 0.95, headR * 1.15, headR * 0.42, -0.15, 0, Math.PI * 2);
                        ctx.fill();
                    } else if (opts.hat === 'cap') {
                        ctx.fillStyle = opts.hatColor || '#334155';
                        ctx.beginPath();
                        ctx.arc(pHead.x, pHead.y - headR * 0.45, headR * 0.98, Math.PI, Math.PI * 2);
                        ctx.fill();
                        ctx.fillRect(pHead.x - headR * 0.2, pHead.y - headR * 0.55, headR * 1.4, headR * 0.2);
                    }

                    // Étiquette discrète sous les pieds si sélectionné
                    if (isSel) {
                        ctx.strokeStyle = 'rgba(6,182,212,0.85)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.ellipse(pFoot.x, pFoot.y, shW * 1.3, shW * 0.4, 0, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                }
            });
        });

        drawables.sort((a, b) => b.z - a.z);
        drawables.forEach(d => d.draw());
    }

    function startShot3DLoop() {
        if (s3d.rafId) cancelAnimationFrame(s3d.rafId);
        function tick() {
            if (document.getElementById('shot3dModal').classList.contains('hidden')) {
                s3d.rafId = null;
                return;
            }
            if (s3d.mode === 'webgl' && s3d.renderer && s3d.scene && s3d.camera) {
                s3d.renderer.render(s3d.scene, s3d.camera);
            } else if (s3d.mode === 'canvas3d' && s3d.canvas2d && s3d.ctx2d) {
                renderCanvas3DFrame(s3d.ctx2d, s3d.canvas2d.width, s3d.canvas2d.height);
            }
            s3d.rafId = requestAnimationFrame(tick);
        }
        tick();
    }

    function renderShot3DDataURL(mime = 'image/jpeg', quality = 0.90) {
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const ctx = out.getContext('2d');
        const mode = document.getElementById('s3dLight').value;

        if (s3d.mode === 'webgl' && s3d.renderer) {
            const prevW = s3d.renderer.domElement.width;
            const prevH = s3d.renderer.domElement.height;
            const prevPR = s3d.renderer.getPixelRatio();
            s3d.renderer.setPixelRatio(1);
            s3d.renderer.setSize(1280, 720, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
            s3d.renderer.render(s3d.scene, s3d.camera);

            if (mode === 'bw1942') ctx.filter = 'grayscale(100%) contrast(1.22)';
            ctx.drawImage(s3d.renderer.domElement, 0, 0, 1280, 720);
            ctx.filter = 'none';

            s3d.renderer.setPixelRatio(prevPR);
            s3d.renderer.setSize(prevW / prevPR, prevH / prevPR, false);
        } else if (s3d.mode === 'canvas3d') {
            if (mode === 'bw1942') ctx.filter = 'grayscale(100%) contrast(1.22)';
            renderCanvas3DFrame(ctx, 1280, 720);
            ctx.filter = 'none';
        } else {
            return '';
        }

        const grad = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.42)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);

        return out.toDataURL(mime, quality);
    }

    function captureShot3DToScene() {
        const dataUrl = renderShot3DDataURL('image/jpeg', 0.90);
        if (!dataUrl) { showToast("⚠️ Impossible de capturer le plan 3D."); return; }
        if (s3d.targetLocationId) {
            const loc = (appState.locations || []).find(l => l.id === s3d.targetLocationId);
            if (!loc) return;
            loc.image = dataUrl;
            loc.s3dPreset = {
                env: document.getElementById('s3dEnv')?.value || 'interior',
                light: document.getElementById('s3dLight')?.value || 'noir',
                prop: document.getElementById('s3dProp')?.value || 'none',
                focal: parseInt(document.getElementById('s3dFocal')?.value || '35', 10)
            };
            s3d.targetLocationId = null;
            saveData();
            renderLocationsSidebar();
            renderLocationEditor();
            closeShot3DStudio();
            showToast("📸 Décor 3D capturé et préréglage enregistré dans la fiche Lieu !");
            return;
        }
        const stepScenes = appState.scenes[appState.currentStepId] || [];
        const scene = stepScenes.find(s => s.id === s3d.sceneId);
        if (!scene) return;

        scene.image = dataUrl;
        if (document.getElementById('shot3dSyncPrompt').checked) {
            const focal = document.getElementById('s3dFocal').value;
            const lightKey = document.getElementById('s3dLight').value;
            const lang = getPromptLang();
            const lDesc = (S3D_LIGHT_DESC[lightKey] || S3D_LIGHT_DESC.noir)[lang];
            const shotLabel = lang === 'fr' ? s3d.presetLabel : (S3D_PRESET_EN[s3d.presetLabel] || 'Medium shot');
            const prefix = lang === 'fr'
                ? `${shotLabel} (${focal}mm), ${lDesc}. `
                : `${shotLabel}, ${focal}mm lens, ${lDesc}. `;
            if (!scene.imagePrompt || !scene.imagePrompt.trim()) {
                autoGenerateScenePrompts(scene.id, lang);
                scene.imagePrompt = prefix + (scene.imagePrompt || '');
            } else {
                scene.imagePrompt = prefix + scene.imagePrompt;
            }
        }
        saveData();
        renderScenes();
        closeShot3DStudio();
        showToast("📸 Plan 3D HD capturé dans la scène !");
    }

    function downloadShot3DPNG() {
        const dataUrl = renderShot3DDataURL('image/png');
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `plan_3d_${Date.now()}.png`;
        a.click();
        showToast("⬇️ Capture 3D PNG téléchargée !");
    }
