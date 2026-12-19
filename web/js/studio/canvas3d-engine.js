// HappyScenar — studio/canvas3d-engine.js : moteur 3D Canvas hors-ligne, zéro dépendance, projection perspective (ex-05 §3b)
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
