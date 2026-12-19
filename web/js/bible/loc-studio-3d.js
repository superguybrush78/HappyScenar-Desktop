// HappyScenar — bible/loc-studio-3d.js : Studio 3D texturé, filtres cinéma, Studio Lieu Pro & rendu réaliste hors-ligne (ex-08a §2)
    // =========================================================================
    // V70 : STUDIO 3D TEXTURÉ & FILTRES CINÉMA + STUDIO LIEU PRO + FEUILLE BLANCHE LIVE
    // =========================================================================
    var fwRecDrawerOpen = false;
    var fwLastSelectionMatch = { char: null, loc: null, scene: null };
    var lsLastRenderedDataUrl = '';

    // ---------- 1. TEXTURES PROCÉDURALES RÉALISTES & CIEL DÉGRADÉ POUR STUDIO 3D (OPTION 4) ----------
    function makeProcedural3DTexture(kind, repeatX = 12, repeatY = 12) {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');

        if (kind === 'wet_asphalt') {
            ctx.fillStyle = '#181c24';
            ctx.fillRect(0, 0, 512, 512);
            // Asphalt grain
            for (let i = 0; i < 6500; i++) {
                const v = 18 + Math.floor(Math.random() * 26);
                ctx.fillStyle = `rgb(${v},${v+2},${v+6})`;
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
            // Reflective wet puddles
            for (let p = 0; p < 14; p++) {
                const x = Math.random() * 512, y = Math.random() * 512;
                const rx = 24 + Math.random() * 68, ry = 14 + Math.random() * 44;
                const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
                g.addColorStop(0, 'rgba(120, 185, 235, 0.24)');
                g.addColorStop(0.65, 'rgba(30, 52, 78, 0.18)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.random() * Math.PI, 0, Math.PI * 2); ctx.fill();
            }
            // Subtle road line
            ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
            ctx.fillRect(248, 0, 16, 512);
        } else if (kind === 'brick_wall') {
            ctx.fillStyle = '#251d1c';
            ctx.fillRect(0, 0, 512, 512);
            const bw = 64, bh = 28;
            for (let row = 0; row < 20; row++) {
                const offset = (row % 2) * (bw / 2);
                for (let col = -1; col < 10; col++) {
                    const shade = 38 + Math.floor(Math.random() * 28);
                    ctx.fillStyle = `rgb(${shade + 22},${shade + 4},${shade})`;
                    ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
                }
            }
        } else if (kind === 'wood_floor') {
            ctx.fillStyle = '#332318';
            ctx.fillRect(0, 0, 512, 512);
            const plankH = 32;
            for (let y = 0; y < 512; y += plankH) {
                const base = 42 + Math.floor(Math.random() * 22);
                ctx.fillStyle = `rgb(${base + 22},${base + 6},${base - 8})`;
                ctx.fillRect(0, y, 512, plankH - 2);
                for (let g = 0; g < 16; g++) {
                    ctx.fillStyle = 'rgba(0,0,0,0.08)';
                    ctx.fillRect(0, y + Math.random() * plankH, 512, 1);
                }
                ctx.fillStyle = 'rgba(0,0,0,0.45)';
                ctx.fillRect(0, y + plankH - 2, 512, 2);
                const joint = (y * 7) % 512;
                ctx.fillRect(joint, y, 2, plankH);
            }
        } else if (kind === 'plaster_wall') {
            ctx.fillStyle = '#2c313b';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 3200; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.045)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 14, 4 + Math.random() * 14);
            }
        } else if (kind === 'scifi_metal') {
            ctx.fillStyle = '#1b2430';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 2) {
                ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
                ctx.fillRect(0, y, 512, 1);
            }
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
            ctx.lineWidth = 2;
            for (let p = 0; p < 512; p += 128) {
                ctx.strokeRect(p + 4, 4, 120, 120);
                ctx.strokeRect(p + 4, 132, 120, 120);
                ctx.strokeRect(p + 4, 260, 120, 120);
                ctx.strokeRect(p + 4, 388, 120, 120);
            }
        } else if (kind === 'desert_sand') {
            ctx.fillStyle = '#8b5e3c';
            ctx.fillRect(0, 0, 512, 512);
            for (let y = 0; y < 512; y += 12) {
                ctx.strokeStyle = y % 24 === 0 ? 'rgba(253, 224, 171, 0.16)' : 'rgba(58, 32, 14, 0.18)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                for (let x = 0; x <= 512; x += 32) {
                    const dy = Math.sin(x * 0.03 + y * 0.05) * 6;
                    if (x === 0) ctx.moveTo(x, y + dy); else ctx.lineTo(x, y + dy);
                }
                ctx.stroke();
            }
            for (let i = 0; i < 3000; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,200,0.06)' : 'rgba(40,20,8,0.07)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
            }
        } else if (kind === 'forest_moss') {
            ctx.fillStyle = '#1b2b1e';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 4500; i++) {
                const pick = i % 3;
                ctx.fillStyle = pick === 0 ? 'rgba(45, 90, 52, 0.25)' : (pick === 1 ? 'rgba(72, 54, 34, 0.22)' : 'rgba(14, 26, 16, 0.3)');
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 7, 3 + Math.random() * 7);
            }
        } else {
            ctx.fillStyle = '#252a33';
            ctx.fillRect(0, 0, 512, 512);
            for (let i = 0; i < 2500; i++) {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.03)';
                ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        return tex;
    }

    function makeSkyGradientTexture(mode) {
        const c = document.createElement('canvas');
        c.width = 512; c.height = 512;
        const ctx = c.getContext('2d');
        const schemes = {
            noir:   ['#04070d', '#0f172a', '#1e293b'],
            golden: ['#1e1b4b', '#9a3412', '#fbbf24'],
            cyber:  ['#030712', '#0e2a47', '#0891b2'],
            moon:   ['#030816', '#0f2547', '#335c85'],
            day:    ['#1d4ed8', '#60a5fa', '#dbeafe'],
            bw1942: ['#090a0d', '#24272e', '#4b515e']
        };
        const [top, mid, hor] = schemes[mode] || schemes.noir;
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0, top);
        g.addColorStop(0.55, mid);
        g.addColorStop(1, hor);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        if (mode === 'noir' || mode === 'moon' || mode === 'cyber') {
            for (let i = 0; i < 160; i++) {
                ctx.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.65})`;
                const r = Math.random() * 1.4;
                ctx.fillRect(Math.random() * 512, Math.random() * 270, r, r);
            }
        }
        if (mode === 'golden') {
            const sg = ctx.createRadialGradient(256, 390, 12, 256, 390, 180);
            sg.addColorStop(0, 'rgba(254, 243, 199, 0.85)');
            sg.addColorStop(0.4, 'rgba(251, 146, 60, 0.35)');
            sg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = sg;
            ctx.fillRect(0, 0, 512, 512);
        } else if (mode === 'day') {
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            for (let cl = 0; cl < 9; cl++) {
                ctx.beginPath();
                ctx.ellipse(Math.random() * 512, 110 + Math.random() * 140, 40 + Math.random() * 70, 14 + Math.random() * 20, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        return new THREE.CanvasTexture(c);
    }

    // Override rebuildShot3DEnvironment with realistic procedural materials
    rebuildShot3DEnvironment = function() {
        if (s3d.mode !== 'webgl' || !s3d.envGroup) return;
        clearThreeGroup(s3d.envGroup);
        const env = document.getElementById('s3dEnv').value;

        let texKind = 'wet_asphalt', rough = 0.28, metal = 0.25;
        if (env === 'desert') { texKind = 'desert_sand'; rough = 0.92; metal = 0.04; }
        else if (env === 'mars') { texKind = 'scifi_metal'; rough = 0.42; metal = 0.55; }
        else if (env === 'forest') { texKind = 'forest_moss'; rough = 0.94; metal = 0.02; }
        else if (env === 'interior') { texKind = 'wood_floor'; rough = 0.52; metal = 0.08; }
        else if (env === 'studio') { texKind = 'studio'; rough = 0.78; metal = 0.06; }

        const floorMat = new THREE.MeshStandardMaterial({
            map: makeProcedural3DTexture(texKind, 14, 14),
            roughness: rough,
            metalness: metal
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        s3d.envGroup.add(floor);

        if (env === 'street') {
            const bMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('brick_wall', 2, 3), roughness: 0.82 });
            const winMat = new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 0.95 });
            const positions = [[-8.5, -4], [-8.5, 4], [8.5, -4], [8.5, 4], [-5, -13], [5, -13]];
            positions.forEach(([x, z], idx) => {
                const h = 6 + (idx % 3) * 3;
                const b = new THREE.Mesh(new THREE.BoxGeometry(5.5, h, 5.5), bMat);
                b.position.set(x, h / 2, z);
                b.castShadow = true; b.receiveShadow = true;
                s3d.envGroup.add(b);
                for (let wy = 2.6; wy < h - 1; wy += 2.2) {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), winMat);
                    w.position.set(x > 0 ? x - 2.76 : x + 2.76, wy, z);
                    w.rotation.y = Math.PI / 2;
                    s3d.envGroup.add(w);
                }
            });
            const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.7, roughness: 0.32 });
            const lampMat = new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1.7 });
            [[-4.8, -1.5], [4.8, -6]].forEach(([x, z]) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8), poleMat);
                pole.position.set(x, 2.6, z); pole.castShadow = true;
                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), lampMat);
                bulb.position.set(x, 5.25, z);
                s3d.envGroup.add(pole, bulb);
            });
        } else if (env === 'interior') {
            const wallMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('plaster_wall', 3, 2), roughness: 0.85 });
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.3), wallMat);
            backWall.position.set(0, 3, -5.5); backWall.receiveShadow = true;
            const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 12), wallMat);
            leftWall.position.set(-7.5, 3, 0); leftWall.receiveShadow = true;
            const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshBasicMaterial({ color: '#bae6fd' }));
            winFrame.position.set(0, 3.1, -5.33);
            s3d.envGroup.add(backWall, leftWall, winFrame);
        } else if (env === 'mars') {
            const towerMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('scifi_metal', 2, 4), metalness: 0.58, roughness: 0.38 });
            const neonMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#06b6d4', emissiveIntensity: 1.6 });
            [[-7, -7, 10], [7.5, -8, 13], [0, -14, 16], [-11, -12, 8]].forEach(([x, z, h]) => {
                const t = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 3.2), towerMat);
                t.position.set(x, h / 2, z); t.castShadow = true;
                const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.8, 0.18), neonMat);
                strip.position.set(x, h / 2, z + 1.65);
                s3d.envGroup.add(t, strip);
            });
            const dome = new THREE.Mesh(
                new THREE.SphereGeometry(5.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
                new THREE.MeshStandardMaterial({ color: '#0e7490', transparent: true, opacity: 0.38, roughness: 0.15, metalness: 0.4 })
            );
            dome.position.set(8, 0, -14);
            s3d.envGroup.add(dome);
        } else if (env === 'desert') {
            const rockMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('desert_sand', 3, 2), color: '#b47448', roughness: 0.94 });
            [[-8, -9, 4.5], [9, -11, 5.5], [-2, -16, 7], [12, -5, 3]].forEach(([x, z, s]) => {
                const mesa = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.65, s, s * 1.1, 7), rockMat);
                mesa.position.set(x, s * 0.55, z); mesa.castShadow = true; mesa.receiveShadow = true;
                s3d.envGroup.add(mesa);
            });
        } else if (env === 'forest') {
            const trunkMat = new THREE.MeshStandardMaterial({ map: makeProcedural3DTexture('wood_floor', 1, 3), color: '#5c4033', roughness: 0.95 });
            const leafMat = new THREE.MeshStandardMaterial({ color: '#143824', roughness: 0.88 });
            [[-6, -4], [-4, -9], [5, -6], [7, -10], [0, -11], [-9, -8], [9, -4], [-7, 2], [7, 2]].forEach(([x, z], i) => {
                const h = 4.5 + (i % 3) * 1.4;
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, h, 8), trunkMat);
                trunk.position.set(x, h / 2, z); trunk.castShadow = true;
                const crown = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.2, 8), leafMat);
                crown.position.set(x, h + 1.4, z); crown.castShadow = true;
                s3d.envGroup.add(trunk, crown);
            });
        }
    };

    function getActiveShot3DFilterKey() {
        const sel = document.getElementById('s3dFilter')?.value || 'auto';
        if (sel !== 'auto') return sel;
        const mode = document.getElementById('s3dLight')?.value || 'noir';
        if (mode === 'bw1942') return 'bw1942';
        if (mode === 'golden') return 'cinema35';
        if (mode === 'cyber') return 'tealorange';
        if (mode === 'moon') return 'coldmist';
        if (mode === 'noir') return 'neonoir';
        return 'none';
    }

    function getShot3DCssFilterString(key) {
        const map = {
            cinema35:   'contrast(1.12) saturate(1.18) sepia(0.14)',
            neonoir:    'contrast(1.28) saturate(0.72) brightness(0.92)',
            tealorange: 'contrast(1.18) saturate(1.28) hue-rotate(-6deg)',
            coldmist:   'contrast(1.06) saturate(0.78) brightness(1.02) hue-rotate(12deg)',
            bw1942:     'grayscale(100%) contrast(1.26) brightness(0.96)',
            none:       'none'
        };
        return map[key] || 'none';
    }

    function applyShot3DFilterUI() {
        const wrap = document.getElementById('shot3dViewport');
        if (!wrap) return;
        const key = getActiveShot3DFilterKey();
        ['filter-cinema35', 'filter-neonoir', 'filter-tealorange', 'filter-coldmist', 'filter-bw1942', 'bw-filter'].forEach(c => wrap.classList.remove(c));
        if (key && key !== 'none') wrap.classList.add('filter-' + key);
    }

    // Wrap applyShot3DLighting to inject realistic sky gradient texture + cinema filter
    const _v69_applyShot3DLighting = applyShot3DLighting;
    applyShot3DLighting = function() {
        _v69_applyShot3DLighting();
        const mode = document.getElementById('s3dLight')?.value || 'noir';
        if (s3d.mode === 'webgl' && s3d.scene && window.THREE) {
            s3d.scene.background = makeSkyGradientTexture(mode);
        }
        applyShot3DFilterUI();
    };

    // Upgrade renderShot3DDataURL to bake cinema filter + subtle 35mm film grain into capture
    renderShot3DDataURL = function(mime = 'image/jpeg', quality = 0.90) {
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const ctx = out.getContext('2d');
        const filterKey = getActiveShot3DFilterKey();
        const cssFilter = getShot3DCssFilterString(filterKey);

        if (s3d.mode === 'webgl' && s3d.renderer) {
            const prevW = s3d.renderer.domElement.width;
            const prevH = s3d.renderer.domElement.height;
            const prevPR = s3d.renderer.getPixelRatio();
            s3d.renderer.setPixelRatio(1);
            s3d.renderer.setSize(1280, 720, false);
            s3d.camera.aspect = 16 / 9;
            s3d.camera.updateProjectionMatrix();
            s3d.renderer.render(s3d.scene, s3d.camera);

            ctx.filter = cssFilter;
            ctx.drawImage(s3d.renderer.domElement, 0, 0, 1280, 720);
            ctx.filter = 'none';

            s3d.renderer.setPixelRatio(prevPR);
            s3d.renderer.setSize(prevW / prevPR, prevH / prevPR, false);
        } else if (s3d.mode === 'canvas3d') {
            ctx.filter = cssFilter;
            renderCanvas3DFrame(ctx, 1280, 720);
            ctx.filter = 'none';
        } else {
            return '';
        }

        // Subtle 35mm cinema vignette + fine grain
        const grad = ctx.createRadialGradient(640, 360, 250, 640, 360, 760);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, 'rgba(0,0,0,0.46)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1280, 720);

        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        for (let g = 0; g < 1600; g++) {
            ctx.fillRect(Math.random() * 1280, Math.random() * 720, 2, 2);
        }
        return out.toDataURL(mime, quality);
    };

    // ---------- 2. STUDIO LIEU PRO : PRÉRÉGLAGES, SAISIE LIBRE & RENDU CINÉMA HORS-LIGNE ----------
    const LOC_STUDIO_PRESETS = {
        atelier_pluie:   { name: "Atelier d'Artiste", prefix: "INT.", role: "Monde Ordinaire", s3dEnv: "interior", archIdx: 0, era: 0, state: 0, light: 0, weather: 1, filter: "cinema35" },
        bar_noir:        { name: "Bar Néo-Noir", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "interior", archIdx: 11, era: 3, state: 0, light: 0, weather: 0, filter: "neonoir" },
        ruelle_neon:     { name: "Ruelle aux Néons", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 10, era: 2, state: 5, light: 2, weather: 1, filter: "tealorange" },
        station_orbitale:{ name: "Station Orbitale", prefix: "INT.", role: "Caverne", s3dEnv: "mars", archIdx: 29, era: 6, state: 2, light: 2, weather: 3, filter: "tealorange" },
        phare_brume:     { name: "Phare du Cap", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 23, era: 0, state: 5, light: 4, weather: 0, filter: "coldmist" },
        friche_beton:    { name: "Friche Industrielle", prefix: "INT./EXT.", role: "Territoire de l'Ombre", s3dEnv: "street", archIdx: 18, era: 0, state: 1, light: 3, weather: 2, filter: "coldmist" },
        cabane_foret:    { name: "Cabane en Forêt", prefix: "EXT.", role: "Refuge", s3dEnv: "forest", archIdx: 21, era: 0, state: 3, light: 1, weather: 0, filter: "cinema35" },
        saloon_ouest:    { name: "Saloon de la Frontière", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "desert", archIdx: 38, era: 5, state: 0, light: 1, weather: 2, filter: "cinema35" },
        gare_nuit:       { name: "Quai de Gare", prefix: "EXT.", role: "Seuil", s3dEnv: "street", archIdx: 12, era: 1, state: 0, light: 0, weather: 0, filter: "neonoir" },
        biblio_ancienne: { name: "Bibliothèque des Archives", prefix: "INT.", role: "Refuge", s3dEnv: "interior", archIdx: 8, era: 3, state: 3, light: 1, weather: 2, filter: "cinema35" },
        labo_secret:     { name: "Laboratoire Souterrain", prefix: "INT.", role: "Caverne", s3dEnv: "mars", archIdx: 31, era: 2, state: 2, light: 2, weather: 3, filter: "coldmist" },
        toit_ville:      { name: "Toit de la Tour", prefix: "EXT.", role: "Lieu Symbolique", s3dEnv: "street", archIdx: 15, era: 0, state: 0, light: 1, weather: 4, filter: "tealorange" },
        plage_tempête:   { name: "Falaise & Plage", prefix: "EXT.", role: "Seuil", s3dEnv: "desert", archIdx: 22, era: 0, state: 5, light: 3, weather: 4, filter: "coldmist" },
        chateau_ruine:   { name: "Forteresse en Ruines", prefix: "EXT.", role: "Territoire de l'Ombre", s3dEnv: "forest", archIdx: 35, era: 4, state: 1, light: 4, weather: 0, filter: "coldmist" },
        hopital_couloir: { name: "Couloir d'Hôpital", prefix: "INT.", role: "Lieu d'Épreuves", s3dEnv: "interior", archIdx: 6, era: 0, state: 2, light: 3, weather: 3, filter: "coldmist" },
        salon_famille:   { name: "Salon Familial", prefix: "INT.", role: "Monde Ordinaire", s3dEnv: "interior", archIdx: 1, era: 0, state: 3, light: 1, weather: 3, filter: "cinema35" }
    };

    function toggleLocCustomInput(inputId) {
        const el = document.getElementById(inputId);
        if (!el) return;
        el.classList.toggle('hidden');
        if (!el.classList.contains('hidden')) el.focus();
        else { el.value = ''; updateLocStudioPreview(); }
    }

    function applyLocStudioPreset(key) {
        const p = LOC_STUDIO_PRESETS[key];
        if (!p) return;
        document.getElementById('lsName').value = p.name;
        document.getElementById('lsPrefix').value = p.prefix;
        document.getElementById('lsRole').value = p.role;
        document.getElementById('ls3dEnv').value = p.s3dEnv;
        const setIdx = (id, idx) => { const el = document.getElementById(id); if (el && el.options[idx]) el.selectedIndex = idx; };
        setIdx('lsArch', p.archIdx);
        setIdx('lsEra', p.era);
        setIdx('lsState', p.state);
        setIdx('lsLight', p.light);
        setIdx('lsWeather', p.weather);
        if (document.getElementById('lsFilter')) document.getElementById('lsFilter').value = p.filter;
        updateLocStudioPreview();
    }

    // Procedural cinematic 16:9 atmospheric concept artwork (100% offline, realistic lighting & textures)
    function renderLocRealisticCanvas(d, width = 800, height = 450) {
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        const ctx = c.getContext('2d');

        const lightKey = (d.s3dPreset && d.s3dPreset.light) || 'noir';
        const envKey = (d.s3dPreset && d.s3dPreset.env) || 'interior';
        const weatherKey = d.weatherKey || 'mist';
        const filterKey = document.getElementById('lsFilter')?.value || 'cinema35';

        const palettes = {
            noir:   { sky1: '#050811', sky2: '#131d2e', hor: '#27364f', ground: '#0b0f17', glow: '#f59e0b', accent: '#38bdf8' },
            golden: { sky1: '#1c1836', sky2: '#8a3919', hor: '#f59e0b', ground: '#24140c', glow: '#fde68a', accent: '#fb923c' },
            cyber:  { sky1: '#040914', sky2: '#0c2742', hor: '#0891b2', ground: '#070d17', glow: '#06b6d4', accent: '#f59e0b' },
            moon:   { sky1: '#040a18', sky2: '#102442', hor: '#355c8a', ground: '#09111f', glow: '#bae6fd', accent: '#93c5fd' },
            day:    { sky1: '#284a75', sky2: '#6b94bd', hor: '#cbd5e1', ground: '#27303b', glow: '#f8fafc', accent: '#93c5fd' },
            bw1942: { sky1: '#08090b', sky2: '#23262c', hor: '#5b616e', ground: '#0d0f12', glow: '#f1f5f9', accent: '#cbd5e1' }
        };
        const pal = palettes[lightKey] || palettes.noir;
        const H = height, W = width, horY = Math.round(H * 0.62);

        // 1. Sky gradient
        const skyG = ctx.createLinearGradient(0, 0, 0, horY);
        skyG.addColorStop(0, pal.sky1);
        skyG.addColorStop(0.62, pal.sky2);
        skyG.addColorStop(1, pal.hor);
        ctx.fillStyle = skyG;
        ctx.fillRect(0, 0, W, horY);

        // Volumetric sun/moon/glow at horizon
        const glowX = envKey === 'interior' ? W * 0.5 : W * 0.62;
        const glowY = envKey === 'interior' ? H * 0.42 : horY - H * 0.08;
        const radG = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, W * 0.44);
        radG.addColorStop(0, pal.glow + 'aa');
        radG.addColorStop(0.35, pal.accent + '33');
        radG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = radG;
        ctx.fillRect(0, 0, W, H);

        // Stars / clouds
        if (lightKey === 'noir' || lightKey === 'moon' || lightKey === 'cyber') {
            for (let s = 0; s < 90; s++) {
                ctx.fillStyle = `rgba(255,255,255,${0.2 + ((s * 37) % 70) / 100})`;
                ctx.fillRect((s * 97) % W, (s * 53) % Math.round(horY * 0.65), 1.5, 1.5);
            }
        }

        // 2. Architectural / Landscape silhouettes by environment
        ctx.save();
        if (envKey === 'street') {
            // Distant skyline
            ctx.fillStyle = 'rgba(8, 12, 20, 0.72)';
            for (let i = 0; i < 16; i++) {
                const bw = W * (0.04 + ((i * 19) % 5) * 0.015);
                const bh = H * (0.14 + ((i * 29) % 7) * 0.045);
                ctx.fillRect(i * (W / 15), horY - bh, bw, bh);
            }
            // Perspective foreground buildings left & right
            ctx.fillStyle = '#0c1018';
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.34, H * 0.22); ctx.lineTo(W * 0.34, horY + 10); ctx.lineTo(0, H * 0.88); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.66, H * 0.20); ctx.lineTo(W * 0.66, horY + 10); ctx.lineTo(W, H * 0.88); ctx.closePath(); ctx.fill();
            // Lit windows
            for (let wy = 0; wy < 5; wy++) {
                for (let wx = 0; wx < 3; wx++) {
                    if ((wx + wy) % 2 === 0) {
                        ctx.fillStyle = (wx + wy) % 4 === 0 ? pal.glow + 'bb' : pal.accent + '88';
                        ctx.fillRect(W * (0.06 + wx * 0.08), H * (0.18 + wy * 0.085), W * 0.032, H * 0.045);
                        ctx.fillRect(W * (0.72 + wx * 0.08), H * (0.18 + wy * 0.085), W * 0.032, H * 0.045);
                    }
                }
            }
        } else if (envKey === 'interior') {
            // Room perspective: walls, ceiling, central tall window / doorway
            ctx.fillStyle = '#12161f';
            ctx.fillRect(0, 0, W, horY);
            // Back wall
            ctx.fillStyle = '#1b202b';
            ctx.fillRect(W * 0.18, H * 0.12, W * 0.64, horY - H * 0.12);
            // Tall industrial / cinema window pouring volumetric light
            const wx = W * 0.34, wy = H * 0.17, ww = W * 0.32, wh = horY - H * 0.24;
            const winG = ctx.createLinearGradient(wx, wy, wx, wy + wh);
            winG.addColorStop(0, pal.sky2);
            winG.addColorStop(1, pal.hor);
            ctx.fillStyle = winG;
            ctx.fillRect(wx, wy, ww, wh);
            // Window mullions
            ctx.strokeStyle = '#0c1017'; ctx.lineWidth = Math.max(3, W * 0.005);
            ctx.strokeRect(wx, wy, ww, wh);
            for (let m = 1; m <= 3; m++) {
                ctx.beginPath(); ctx.moveTo(wx + (ww / 4) * m, wy); ctx.lineTo(wx + (ww / 4) * m, wy + wh); ctx.stroke();
            }
            ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.5); ctx.lineTo(wx + ww, wy + wh * 0.5); ctx.stroke();
            // Volumetric light shafts onto floor
            const shaftG = ctx.createLinearGradient(W * 0.5, wy + wh, W * 0.5, H);
            shaftG.addColorStop(0, pal.glow + '3a');
            shaftG.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = shaftG;
            ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(W * 0.84, H); ctx.lineTo(W * 0.16, H); ctx.closePath(); ctx.fill();
        } else if (envKey === 'mars') {
            // Sci-fi corridor / towers & neon strips
            ctx.fillStyle = '#0a101a';
            ctx.fillRect(0, 0, W, horY);
            for (let r = 0; r < 5; r++) {
                const insetX = r * (W * 0.08), insetY = r * (H * 0.06);
                ctx.strokeStyle = r % 2 === 0 ? pal.accent + '66' : 'rgba(148,163,184,0.22)';
                ctx.lineWidth = Math.max(2, 6 - r);
                ctx.strokeRect(insetX, insetY, W - insetX * 2, horY - insetY + (H - horY) * (1 - r * 0.18));
            }
            // Horizon dome silhouette
            ctx.fillStyle = 'rgba(6, 182, 212, 0.25)';
            ctx.beginPath(); ctx.arc(W * 0.5, horY, W * 0.14, Math.PI, 0); ctx.fill();
        } else if (envKey === 'forest') {
            // Layered misty ridges + pine silhouettes
            for (let layer = 0; layer < 3; layer++) {
                ctx.fillStyle = layer === 0 ? 'rgba(15, 28, 22, 0.45)' : (layer === 1 ? 'rgba(10, 22, 16, 0.72)' : '#07100c');
                ctx.beginPath(); ctx.moveTo(0, horY);
                const count = 18 + layer * 8;
                for (let i = 0; i <= count; i++) {
                    const tx = (i / count) * W;
                    const th = H * (0.08 + layer * 0.06 + ((i * 17 + layer * 13) % 5) * 0.025);
                    ctx.lineTo(tx, horY - th);
                    ctx.lineTo(tx + (W / count) * 0.5, horY - th * 0.35);
                }
                ctx.lineTo(W, horY); ctx.closePath(); ctx.fill();
            }
        } else {
            // Desert / Cliffs / Mesas
            ctx.fillStyle = 'rgba(42, 24, 15, 0.65)';
            ctx.beginPath();
            ctx.moveTo(0, horY); ctx.lineTo(W * 0.12, horY - H * 0.18); ctx.lineTo(W * 0.28, horY - H * 0.17);
            ctx.lineTo(W * 0.36, horY - H * 0.04); ctx.lineTo(W * 0.58, horY - H * 0.05); ctx.lineTo(W * 0.68, horY - H * 0.24);
            ctx.lineTo(W * 0.86, horY - H * 0.22); ctx.lineTo(W, horY - H * 0.06); ctx.lineTo(W, horY); ctx.closePath(); ctx.fill();
        }
        ctx.restore();

        // 3. Textured ground with perspective reflection
        const grdG = ctx.createLinearGradient(0, horY, 0, H);
        grdG.addColorStop(0, pal.hor + '44');
        grdG.addColorStop(0.18, pal.ground);
        grdG.addColorStop(1, '#05070a');
        ctx.fillStyle = grdG;
        ctx.fillRect(0, horY, W, H - horY);

        // Ground light reflection streak
        const refG = ctx.createLinearGradient(0, horY, 0, H);
        refG.addColorStop(0, pal.glow + '44');
        refG.addColorStop(0.5, pal.accent + '1a');
        refG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = refG;
        ctx.beginPath(); ctx.moveTo(W * 0.42, horY); ctx.lineTo(W * 0.58, horY); ctx.lineTo(W * 0.72, H); ctx.lineTo(W * 0.28, H); ctx.closePath(); ctx.fill();

        // 4. Weather effects (rain / mist / dust / snow)
        if (weatherKey === 'rain' || weatherKey === 'storm') {
            ctx.strokeStyle = 'rgba(200, 230, 255, 0.22)';
            ctx.lineWidth = 1;
            for (let r = 0; r < 140; r++) {
                const rx = (r * 73) % W, ry = (r * 41) % H;
                ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26); ctx.stroke();
            }
        } else if (weatherKey === 'mist') {
            const mistG = ctx.createLinearGradient(0, horY - H * 0.14, 0, horY + H * 0.18);
            mistG.addColorStop(0, 'rgba(220,235,250,0)');
            mistG.addColorStop(0.5, 'rgba(210,228,245,0.22)');
            mistG.addColorStop(1, 'rgba(220,235,250,0)');
            ctx.fillStyle = mistG;
            ctx.fillRect(0, horY - H * 0.14, W, H * 0.32);
        } else if (weatherKey === 'dust' || weatherKey === 'snow') {
            ctx.fillStyle = weatherKey === 'snow' ? 'rgba(255,255,255,0.55)' : 'rgba(253,230,138,0.35)';
            for (let p = 0; p < 85; p++) {
                ctx.beginPath();
                ctx.arc((p * 89) % W, (p * 59) % H, weatherKey === 'snow' ? 1.8 : 1.2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 5. Post-process cinema filter + vignette + film grain + subtle title slate
        const out = document.createElement('canvas');
        out.width = width; out.height = height;
        const octx = out.getContext('2d');
        octx.filter = getShot3DCssFilterString(filterKey);
        octx.drawImage(c, 0, 0);
        octx.filter = 'none';

        const vig = octx.createRadialGradient(W / 2, H / 2, W * 0.22, W / 2, H / 2, W * 0.65);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.52)');
        octx.fillStyle = vig;
        octx.fillRect(0, 0, W, H);

        octx.fillStyle = 'rgba(255,255,255,0.032)';
        for (let g = 0; g < 1100; g++) {
            octx.fillRect((g * 131) % W, (g * 79) % H, 2, 2);
        }
        return out.toDataURL('image/jpeg', 0.90);
    }

    // Override buildLocStudioData & updateLocStudioPreview to support custom inputs, 42 locations & live realistic Canvas preview
    buildLocStudioData = function() {
        const name = (document.getElementById('lsName')?.value || '').trim() || 'Nouveau Lieu';
        const prefix = document.getElementById('lsPrefix')?.value || 'INT.';
        const role = document.getElementById('lsRole')?.value || 'Monde Ordinaire';
        const [archEnRaw, archFrRaw, archEnv] = (document.getElementById('lsArch')?.value || '||interior').split('|');
        const archCustom = (document.getElementById('lsArchCustom')?.value || '').trim();
        const archEn = archCustom || archEnRaw;
        const archFr = archCustom || archFrRaw;

        const [eraEnRaw, eraFrRaw] = (document.getElementById('lsEra')?.value || '|').split('|');
        const eraCustom = (document.getElementById('lsEraCustom')?.value || '').trim();
        const eraEn = eraCustom || eraEnRaw;
        const eraFr = eraCustom || eraFrRaw;

        const [stateEn, stateFr] = (document.getElementById('lsState')?.value || '|').split('|');
        const [lightEn, lightFr, s3dLight] = (document.getElementById('lsLight')?.value || '||noir').split('|');
        const [weathEnRaw, weathFrRaw, soundFr, weatherKey] = (document.getElementById('lsWeather')?.value || '|||mist').split('|');
        const weathCustom = (document.getElementById('lsWeatherCustom')?.value || '').trim();
        const weathEn = weathCustom || weathEnRaw;
        const weathFr = weathCustom || weathFrRaw;

        const [shotEn, shotFr] = (document.getElementById('lsShot')?.value || '|').split('|');
        const s3dEnv = document.getElementById('ls3dEnv')?.value || archEnv || 'interior';

        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const descFr = `${archFr.charAt(0).toUpperCase() + archFr.slice(1)}, ${eraFr}, ${stateFr}.`;
        const atmFr = `${lightFr.charAt(0).toUpperCase() + lightFr.slice(1)}, ${weathFr}.`;

        const imgPrompt = lang === 'fr'
            ? `[${genreProfile.label}] ${shotFr}, ${prefix} ${name}. ${descFr} ${atmFr} Décor sans personnage au premier plan, composition cinéma, ${styleSuffix}`
            : `[${genreProfile.label}] ${shotEn} of ${prefix} ${name}, ${archEn}, ${eraEn}, ${stateEn}, ${lightEn}, ${weathEn}, empty environment plate, cinematic depth, ${styleSuffix}`;

        const vidPrompt = lang === 'fr'
            ? `[${genreProfile.label}] Lent travelling cinématographique découvrant ${prefix} ${name} (${archFr}, ${lightFr}, ${weathFr}). Mouvement atmosphérique subtil, 24 ips.`
            : `[${genreProfile.label}] Slow cinematic establishing dolly shot through ${prefix} ${name} (${archEn}, ${lightEn}, ${weathEn}). Subtle ambient motion, 24fps film look.`;

        return {
            name, prefix, narrativeRole: role,
            description: descFr, atmosphere: atmFr, soundAmbience: soundFr || '',
            weatherKey: weatherKey || 'mist',
            imagePrompt: imgPrompt, videoPrompt: vidPrompt,
            s3dPreset: { env: s3dEnv, light: s3dLight || 'noir', prop: 'none', focal: 35 }
        };
    };

    updateLocStudioPreview = function() {
        try {
            // Synchronise automatiquement la base 3D avec le décor choisi dans la liste
            const archParts = (document.getElementById('lsArch')?.value || '').split('|');
            const envSel = document.getElementById('ls3dEnv');
            if (archParts[2] && envSel && document.activeElement === document.getElementById('lsArch')) {
                envSel.value = archParts[2];
            }
            const d = buildLocStudioData();
            const sum = document.getElementById('lsSummaryBox');
            if (sum) sum.innerHTML = `<strong>${escapeHtml(d.prefix)} ${escapeHtml(d.name)}</strong> <em>(${escapeHtml(d.narrativeRole)})</em><br>${escapeHtml(d.description)} ${escapeHtml(d.atmosphere)}<br><span style="color:#67e8f9;">🔊 ${escapeHtml(d.soundAmbience)}</span>`;
            const outImg = document.getElementById('lsOutImage');
            const outVid = document.getElementById('lsOutVideo');
            if (outImg) outImg.value = d.imagePrompt;
            if (outVid) outVid.value = d.videoPrompt;

            lsLastRenderedDataUrl = renderLocRealisticCanvas(d, 720, 405);
            const prevImg = document.getElementById('lsLivePreviewImg');
            if (prevImg && lsLastRenderedDataUrl) {
                prevImg.src = lsLastRenderedDataUrl;
                prevImg.style.display = 'block';
            }
        } catch (err) {
            console.error('Erreur aperçu Studio Lieu :', err);
        }
    };

    applyLocStudioToCurrent = function() {
        const loc = getActiveLocation();
        if (!loc) { createLocFromStudio(); return; }
        const d = buildLocStudioData();
        Object.assign(loc, d, {
            image: lsLastRenderedDataUrl || loc.image,
            imagePrompt: document.getElementById('lsOutImage')?.value || d.imagePrompt,
            videoPrompt: document.getElementById('lsOutVideo')?.value || d.videoPrompt
        });
        saveData();
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Lieu « ${loc.name} » mis à jour avec son rendu réaliste !`);
    };

    createLocFromStudio = function() {
        const d = buildLocStudioData();
        d.image = lsLastRenderedDataUrl || '';
        d.imagePrompt = document.getElementById('lsOutImage')?.value || d.imagePrompt;
        d.videoPrompt = document.getElementById('lsOutVideo')?.value || d.videoPrompt;
        const loc = createNewLocation(d);
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        showToast(`📍 Nouveau lieu « ${loc.name} » créé dans la Bible !`);
    };

    function createAndOpenLocIn3D() {
        const d = buildLocStudioData();
        d.image = lsLastRenderedDataUrl || '';
        d.imagePrompt = document.getElementById('lsOutImage')?.value || d.imagePrompt;
        d.videoPrompt = document.getElementById('lsOutVideo')?.value || d.videoPrompt;
        const loc = createNewLocation(d);
        closeLocStudioModal();
        switchView('characters');
        setBibleSection('locations');
        openShot3DStudioForLocation(loc.id);
    }

    function downloadLocStudioPNG() {
        const d = buildLocStudioData();
        const hd = renderLocRealisticCanvas(d, 1280, 720);
        const a = document.createElement('a');
        a.href = hd;
        a.download = `${(d.name || 'lieu').toLowerCase().replace(/[^a-z0-9]+/gi, '_')}_decor.jpg`;
        a.click();
        showToast("⬇️ Rendu du lieu (1280×720) téléchargé !");
    }

