// HappyScenar — theater/decors-3d.js : moteur décors 3D unifié ultra-réaliste, 14 décors + bump maps (ex-08b §2)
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

