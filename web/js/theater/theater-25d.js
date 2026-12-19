// HappyScenar — theater/theater-25d.js : Théâtre 2.5D, figurines SP-Studio éclairées en décor 3D (ex-08b §3)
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


