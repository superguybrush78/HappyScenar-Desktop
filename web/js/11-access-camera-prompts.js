// HappyScenar — 11-access-camera-prompts.js : Portail Double Accès, Tiroir Projet, Plans Caméra, Studio Prompts IA Pro & Masques 2.39:1

    // =========================================================================
    // V82 : DOUBLE ACCÈS (SIMPLIFIÉ ESSENTIEL vs COMPLET STUDIO PRO)
    // =========================================================================
    const HJ_ACCESS_MODE_KEY = 'hj_app_access_mode_v82';
    const HJ_ACCESS_SKIP_PORTAL_KEY = 'hj_app_skip_portal_v82';
    let currentAppAccessMode = 'full';

    function openAccessPortalModal() {
        const modal = document.getElementById('appAccessPortalModal');
        const chk = document.getElementById('accessPortalRememberChk');
        if (chk) {
            try { chk.checked = localStorage.getItem(HJ_ACCESS_SKIP_PORTAL_KEY) === '1'; } catch (_) {}
        }
        if (modal) modal.classList.remove('hidden');
    }

    function closeAccessPortalModal() {
        const modal = document.getElementById('appAccessPortalModal');
        if (modal) modal.classList.add('hidden');
    }

    function choosePortalAccessMode(mode) {
        const chk = document.getElementById('accessPortalRememberChk');
        try {
            if (chk && chk.checked) localStorage.setItem(HJ_ACCESS_SKIP_PORTAL_KEY, '1');
            else localStorage.removeItem(HJ_ACCESS_SKIP_PORTAL_KEY);
        } catch (_) {}
        closeAccessPortalModal();
        setAppAccessMode(mode, true);
    }

    function setAppAccessMode(mode, notify = false) {
        const m = (mode === 'simple') ? 'simple' : 'full';
        currentAppAccessMode = m;
        document.body.classList.toggle('app-mode-simple', m === 'simple');
        try { localStorage.setItem(HJ_ACCESS_MODE_KEY, m); } catch (_) {}

        const btnS = document.getElementById('btnAccessSimple');
        const btnF = document.getElementById('btnAccessFull');
        if (btnS) btnS.classList.toggle('active', m === 'simple');
        if (btnF) btnF.classList.toggle('active', m === 'full');

        if (m === 'simple') {
            const keepFullBible = document.body.classList.contains('wf-keep-full-bible');
            const isStructuredWf = document.body.classList.contains('wf-structured');
            // Si la vue active est réservée au mode Complet, basculer proprement sur Écriture
            const vStruct = document.getElementById('viewStructure');
            const vAnalyt = document.getElementById('viewAnalytics');
            if ((vStruct && !vStruct.classList.contains('hidden')) || (!isStructuredWf && vAnalyt && !vAnalyt.classList.contains('hidden'))) {
                switchView('write');
            }
            // Si on est sur Frise dans Mode Écriture (hors workflow structuré), revenir sur Scénario
            const vTim = document.getElementById('wsViewTimeline');
            if (!isStructuredWf && vTim && !vTim.classList.contains('hidden') && typeof setWsSubView === 'function') {
                setWsSubView('script');
            }
            // Si on est sur Objets ou Faits dans la Bible (et que le workflow ne garde pas la Bible complète), revenir sur Personnages
            const vItems = document.getElementById('bibleItemsMainPane');
            const vFacts = document.getElementById('bibleFactsMainPane');
            if (!keepFullBible && ((vItems && !vItems.classList.contains('hidden')) || (vFacts && !vFacts.classList.contains('hidden'))) && typeof setBibleSection === 'function') {
                setBibleSection('characters');
            }
            // Si la Carte des Relations perso est affichée, revenir sur la Fiche
            const vMap = document.getElementById('characterRelationMapArea');
            if (vMap && !vMap.classList.contains('hidden') && typeof setCharacterSubView === 'function') {
                setCharacterSubView('sheet');
            }
            // Forcer les scènes en mode cartes épurées si on revient plus tard
            if (typeof setSceneWorkspaceMode === 'function') {
                try { setSceneWorkspaceMode('write'); } catch (_) {}
            }
        }

        if (notify) {
            showToast(m === 'simple'
                ? "🌱 Mode Auteur activé — Interface d'écriture épurée (vos données complètes restent préservées)."
                : "🚀 Mode Prod activé — Tous les ateliers du Studio sont visibles.");
        }
    }

    // Initialisation du Double Accès (paramètre URL ?workflow=... ou ?mode=simple|full prioritaire)
    (function initDoubleAccessV82() {
        let urlMode = null;
        let hasUrlWorkflow = false;
        try {
            const params = new URLSearchParams(window.location.search || '');
            const qw = (params.get('workflow') || params.get('wf') || '').toLowerCase();
            if (['ideas', 'freewrite', 'structured', 'prod'].includes(qw)) hasUrlWorkflow = true;
            const qm = (params.get('mode') || '').toLowerCase();
            const hm = (window.location.hash || '').replace(/^#/, '').toLowerCase();
            if (qm === 'simple' || qm === 'essentiel' || hm === 'simple' || hm === 'essentiel') urlMode = 'simple';
            else if (qm === 'full' || qm === 'complet' || qm === 'pro' || hm === 'full' || hm === 'complet' || hm === 'pro') urlMode = 'full';
        } catch (_) {}

        let savedMode = 'full';
        let skipPortal = false;
        try {
            savedMode = localStorage.getItem(HJ_ACCESS_MODE_KEY) || 'full';
            skipPortal = localStorage.getItem(HJ_ACCESS_SKIP_PORTAL_KEY) === '1';
        } catch (_) {}

        if (hasUrlWorkflow) return;
        if (urlMode) {
            setAppAccessMode(urlMode, false);
            return;
        }
        setAppAccessMode(savedMode, false);
        if (!skipPortal) {
            setTimeout(() => { openAccessPortalModal(); }, 120);
        }
    })();


    // =========================================================================
    // V82.1 : BANDEAU DE RÉASSURANCE 0% PERTE SUR FICHES ÉPURÉES
    // =========================================================================
    function _v821AppendReassureBanner(containerId, label) {
        const el = document.getElementById(containerId);
        if (!el || el.querySelector('.simple-mode-reassure-bar')) return;
        const bar = document.createElement('div');
        bar.className = 'simple-mode-reassure-bar';
        bar.innerHTML = `
            <span>🌱 <strong>Accès Simplifié :</strong> ${label} sont masqués sans aucune perte de données.</span>
            <button type="button" class="btn-mini" style="border-color:var(--accent); color:#fde68a;" onclick="setAppAccessMode('full', true)">🚀 Voir tous les champs</button>
        `;
        el.appendChild(bar);
    }

    const _v821PrevRenderCharEd = renderCharacterEditor;
    renderCharacterEditor = function() {
        _v821PrevRenderCharEd();
        if (appState.characters && appState.characters.length > 0) {
            _v821AppendReassureBanner('characterEditorArea', 'les champs avancés (psychologie approfondie, voix IA, prompts)');
        }
    };

    const _v821PrevRenderLocEd = renderLocationEditor;
    renderLocationEditor = function() {
        _v821PrevRenderLocEd();
        if (typeof getActiveLocation === 'function' && getActiveLocation()) {
            _v821AppendReassureBanner('locationEditorArea', 'les champs techniques (son par défaut, accessoires, prompts IA, 3D)');
        }
    };


    // =========================================================================
    // V83 : TIROIR LATÉRAL GAUCHE PROJET & FICHIERS (☰)
    // =========================================================================
    function openProjectDrawer() {
        const d = document.getElementById('projectDrawer');
        const b = document.getElementById('projectDrawerBackdrop');
        const btn = document.getElementById('projectMenuToggleBtn');
        if (d) d.classList.remove('hidden');
        if (b) b.classList.remove('hidden');
        if (btn) { btn.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    }

    function closeProjectDrawer() {
        const d = document.getElementById('projectDrawer');
        const b = document.getElementById('projectDrawerBackdrop');
        const btn = document.getElementById('projectMenuToggleBtn');
        if (d) d.classList.add('hidden');
        if (b) b.classList.add('hidden');
        if (btn) { btn.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    }

    function toggleProjectDrawer() {
        const d = document.getElementById('projectDrawer');
        if (!d || d.classList.contains('hidden')) openProjectDrawer();
        else closeProjectDrawer();
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const d = document.getElementById('projectDrawer');
            if (d && !d.classList.contains('hidden')) closeProjectDrawer();
        }
    });


    // =========================================================================
    // V83.2 : SYNCHRO LANGUETTE LATÉRALE « 🧭 PLAN & SCÈNES »
    // =========================================================================
    const _v832PrevApplyWsPane = applyWsPaneVisibility;
    applyWsPaneVisibility = function() {
        _v832PrevApplyWsPane();
        const tab = document.getElementById('wsBinderEdgeTab');
        if (tab) tab.classList.toggle('hidden', !!wsBinderOpen);
    };
    applyWsPaneVisibility();


    // =========================================================================
    // V84 : SÉLECTEUR DE PLANS DE CAMÉRA PAR ÉMOTION (COACH + STUDIO 3D + PROMPTS)
    // =========================================================================
    const CAMERA_EMOTION_GUIDE = [
        {
            id: 'solitude',
            ico: '🌫️',
            label: 'Solitude / Abandon',
            shotFr: "Plan d'ensemble / Plan général",
            angleFr: 'Plongée légère',
            focal: '24',
            motionFr: 'Fixe ou lent travelling arrière',
            effect: "Le décor avale le personnage ; sensation de vide, d'isolement et de vulnérabilité.",
            tip: "Laissez beaucoup d'espace vide autour du personnage et placez-le sur un bord du cadre (règle des tiers).",
            promptImgEn: 'wide establishing shot, slight high-angle, 24mm wide-angle lens, vast negative space isolating the lone subject',
            promptVidEn: 'slow cinematic pull-back camera movement revealing the vast empty environment, 24mm lens',
            promptImgFr: "plan d'ensemble, légère plongée, objectif grand-angle 24mm, vaste espace vide isolant le personnage",
            promptVidFr: "lent travelling arrière révélant l'immensité du décor autour du personnage solitaire, 24mm",
            s3d: { target: { x: 0, y: 1.15, z: -0.5 }, spherical: { radius: 11.2, theta: 0.22, phi: 1.05 }, dutchRoll: 0, focal: '24', presetLabel: 'Solitude (Plan Large)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#0b1220"/><line x1="0" y1="42" x2="96" y2="42" stroke="#334155" stroke-width="1"/><circle cx="70" cy="36" r="2.2" fill="#fde68a"/><rect x="68.5" y="38.5" width="3" height="6.5" rx="1" fill="#fde68a"/><rect x="4" y="4" width="88" height="52" fill="none" stroke="#38bdf8" stroke-dasharray="3 2" stroke-opacity="0.55"/></svg>'
        },
        {
            id: 'intimite',
            ico: '💛',
            label: 'Intimité / Tendresse',
            shotFr: 'Plan rapproché poitrine / Gros plan',
            angleFr: 'Niveau des yeux',
            focal: '85',
            motionFr: 'Fixe très doux ou léger flottement',
            effect: "Proximité chaleureuse et naturelle ; l'arrière-plan flouté isole le visage et les émotions fines.",
            tip: "Privilégiez une lumière douce latérale et évitez les mouvements brusques pour laisser respirer les regards.",
            promptImgEn: 'intimate medium close-up, eye-level angle, 85mm portrait lens, shallow depth of field, soft warm key light',
            promptVidEn: 'gentle static camera with subtle breathing motion, 85mm shallow depth of field, intimate emotional focus',
            promptImgFr: 'plan rapproché poitrine intime, à hauteur des yeux, objectif 85mm, faible profondeur de champ, lumière douce',
            promptVidFr: 'caméra fixe très douce avec léger flottement organique, focale 85mm, proximité émotionnelle',
            s3d: { target: { x: 0, y: 1.56, z: 0 }, spherical: { radius: 2.6, theta: 0.14, phi: 1.48 }, dutchRoll: 0, focal: '85', presetLabel: 'Intimité (Rapproché)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#17131a"/><circle cx="48" cy="24" r="11" fill="#fde68a" opacity="0.9"/><path d="M26 58 C28 40, 68 40, 70 58 Z" fill="#d4af37" opacity="0.75"/><rect x="10" y="6" width="76" height="48" fill="none" stroke="#fde68a" stroke-opacity="0.45"/></svg>'
        },
        {
            id: 'peur',
            ico: '😨',
            label: 'Peur / Angoisse',
            shotFr: 'Plan rapproché ou Insert (yeux, mains)',
            angleFr: 'Plan cassé (Dutch) ou POV',
            focal: '24',
            motionFr: 'Caméra épaule nerveuse ou travelling avant lent',
            effect: "Instabilité visuelle immédiate ; impression d'étouffement, de menace proche ou d'être traqué.",
            tip: "Inclinez légèrement l'horizon (plan cassé) et placez un élément sombre au premier plan pour oppresser le cadre.",
            promptImgEn: 'tense close-up, tilted dutch angle, 24mm lens close to face, deep chiaroscuro shadows, uneasy atmosphere',
            promptVidEn: 'nervous handheld camera slowly pushing in, subtle dutch tilt, claustrophobic tension',
            promptImgFr: 'plan rapproché tendu, plan cassé incliné, grand-angle 24mm près du visage, ombres marquées',
            promptVidFr: 'caméra épaule nerveuse en lent travelling avant, horizon incliné, tension oppressante',
            s3d: { target: { x: 0, y: 1.52, z: 0 }, spherical: { radius: 3.0, theta: 0.36, phi: 1.44 }, dutchRoll: 0.24, focal: '24', presetLabel: 'Angoisse (Plan Cassé)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#0d0d14"/><g transform="rotate(-10 48 30)"><line x1="0" y1="44" x2="96" y2="44" stroke="#ef4444" stroke-opacity="0.55"/><circle cx="48" cy="24" r="9" fill="#fca5a5"/><path d="M32 54 C34 38, 62 38, 64 54 Z" fill="#ef4444" opacity="0.65"/></g></svg>'
        },
        {
            id: 'colere',
            ico: '🔥',
            label: 'Colère / Confrontation',
            shotFr: 'Plan américain / Plan taille',
            angleFr: 'Contre-plongée légère',
            focal: '35',
            motionFr: 'Caméra épaule vive ou champ/contre-champ serré',
            effect: "Énergie brute, tension physique palpable et montée d'adrénaline entre les personnages.",
            tip: "Rapprochez les deux visages dans le cadre ou alternez des plans de plus en plus courts au fil de la dispute.",
            promptImgEn: 'intense medium shot, slight low-angle, 35mm lens, dynamic confrontation framing, high contrast lighting',
            promptVidEn: 'energetic handheld tracking camera closing in during confrontation, sharp rhythmic framing, 35mm',
            promptImgFr: 'plan taille / américain intense, légère contre-plongée, 35mm, cadrage de confrontation nerveux, fort contraste',
            promptVidFr: 'caméra épaule énergique qui se rapproche pendant la confrontation, rythme tendu, 35mm',
            s3d: { target: { x: 0, y: 1.32, z: 0 }, spherical: { radius: 4.1, theta: -0.58, phi: 1.52 }, dutchRoll: 0.05, focal: '35', presetLabel: 'Confrontation (35mm)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#1b0f10"/><circle cx="30" cy="24" r="8" fill="#fb923c"/><path d="M18 56 C19 38, 41 38, 42 56 Z" fill="#ea580c" opacity="0.75"/><circle cx="68" cy="24" r="8" fill="#38bdf8"/><path d="M56 56 C57 38, 79 38, 80 56 Z" fill="#0284c7" opacity="0.75"/><line x1="42" y1="24" x2="56" y2="24" stroke="#fde047" stroke-width="2" stroke-dasharray="2 2"/></svg>'
        },
        {
            id: 'puissance',
            ico: '👑',
            label: 'Puissance / Héroïsme',
            shotFr: 'Plan moyen / Plan américain',
            angleFr: 'Contre-plongée marquée',
            focal: '24',
            motionFr: 'Travelling avant ou orbite basse',
            effect: "Grandit le personnage, lui donne une stature monumentale, dominante ou héroïque.",
            tip: "Placez la caméra sous la taille du personnage en visant vers le haut pour détacher sa silhouette sur le ciel ou le plafond.",
            promptImgEn: 'heroic medium-wide shot, dramatic low-angle looking up, 24mm wide lens, monumental silhouette, rim lighting',
            promptVidEn: 'low-angle heroic push-in and subtle arc camera movement around the character, 24mm lens',
            promptImgFr: 'plan moyen héroïque, forte contre-plongée vers le haut, grand-angle 24mm, silhouette monumentale, contre-jour',
            promptVidFr: 'travelling avant et légère orbite en contre-plongée autour du personnage, 24mm',
            s3d: { target: { x: 0, y: 1.52, z: 0 }, spherical: { radius: 4.0, theta: 0.32, phi: 1.66 }, dutchRoll: 0, focal: '24', presetLabel: 'Puissance (Contre-plongée)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#111622"/><polygon points="48,8 28,58 68,58" fill="#d4af37" opacity="0.16"/><circle cx="48" cy="18" r="7.5" fill="#fde68a"/><path d="M31 58 L38 28 L58 28 L65 58 Z" fill="#d4af37" opacity="0.85"/></svg>'
        },
        {
            id: 'tristesse',
            ico: '🌧️',
            label: 'Tristesse / Accablement',
            shotFr: 'Gros plan ou Plan taille',
            angleFr: 'Plongée douce',
            focal: '85',
            motionFr: 'Plan fixe prolongé (sans couper)',
            effect: "Écrase subtilement le sujet et oblige le spectateur à rester face à sa peine sans échappatoire.",
            tip: "Ne bougez pas la caméra : la durée du plan fixe crée l'empathie bien plus efficacement qu'un zoom.",
            promptImgEn: 'melancholic close-up, gentle high-angle looking slightly down, 85mm telephoto lens, cool muted tones, soft overcast light',
            promptVidEn: 'long static tripod shot holding on the character, subtle natural motion, 85mm melancholic framing',
            promptImgFr: 'gros plan mélancolique, douce plongée, téléobjectif 85mm, teintes froides et douces, lumière diffuse',
            promptVidFr: 'plan fixe prolongé sur trépied restant sur le visage accablé, focale 85mm',
            s3d: { target: { x: 0, y: 1.15, z: 0 }, spherical: { radius: 4.5, theta: 0.25, phi: 0.92 }, dutchRoll: 0, focal: '85', presetLabel: 'Tristesse (Plongée douce)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#0d1520"/><line x1="18" y1="8" x2="14" y2="20" stroke="#60a5fa" stroke-opacity="0.4"/><line x1="78" y1="10" x2="74" y2="22" stroke="#60a5fa" stroke-opacity="0.4"/><circle cx="48" cy="30" r="8" fill="#93c5fd"/><path d="M34 56 C36 42, 60 42, 62 56 Z" fill="#3b82f6" opacity="0.6"/></svg>'
        },
        {
            id: 'choc',
            ico: '⚡',
            label: 'Choc / Révélation',
            shotFr: 'Très gros plan (regard) ou Plan moyen',
            angleFr: 'Niveau des yeux',
            focal: '50',
            motionFr: 'Dolly Zoom (effet Vertigo) ou arrêt brutal',
            effect: "Le monde semble basculer autour du personnage en une fraction de seconde.",
            tip: "Coupez le son ambiant juste avant l'impact ou figez le mouvement au moment exact de la prise de conscience.",
            promptImgEn: 'dramatic tight close-up on wide eyes, eye-level, 50mm lens, sharp sudden realization, dramatic contrast',
            promptVidEn: 'cinematic dolly zoom vertigo effect pushing in while background warps, sudden revelation beat, 50mm',
            promptImgFr: 'très gros plan sur le regard saisi, niveau des yeux, 50mm, révélation brutale, fort contraste',
            promptVidFr: 'dolly zoom (effet Vertigo) sur le visage au moment du choc, arrêt net sur la révélation, 50mm',
            s3d: { target: { x: 0, y: 1.62, z: 0 }, spherical: { radius: 2.1, theta: 0.05, phi: 1.49 }, dutchRoll: 0, focal: '50', presetLabel: 'Choc (Très Gros Plan)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#15121d"/><ellipse cx="34" cy="30" rx="11" ry="7" fill="#f8fafc"/><circle cx="34" cy="30" r="3.5" fill="#0f172a"/><ellipse cx="62" cy="30" rx="11" ry="7" fill="#f8fafc"/><circle cx="62" cy="30" r="3.5" fill="#0f172a"/><path d="M48 4 L44 14 L50 14 L46 22" stroke="#fde047" stroke-width="1.8" fill="none"/></svg>'
        },
        {
            id: 'emerveillement',
            ico: '🌅',
            label: 'Émerveillement / Liberté',
            shotFr: "Très grand plan d'ensemble",
            angleFr: 'Contre-plongée douce',
            focal: '24',
            motionFr: 'Grue montante ou panoramique ample',
            effect: "Ouverture soudaine de l'espace, souffle épique et sentiment de libération.",
            tip: "Faites précéder ce plan d'un plan serré ou d'un lieu clos : le contraste d'échelle décuple l'émerveillement.",
            promptImgEn: 'breathtaking epic extreme wide shot, gentle low-angle, 24mm wide-angle lens, golden hour light, expansive horizon',
            promptVidEn: 'sweeping crane shot rising up to reveal the breathtaking landscape, slow panoramic majesty, 24mm',
            promptImgFr: "très grand plan d'ensemble épique, douce contre-plongée, grand-angle 24mm, heure dorée, horizon immense",
            promptVidFr: "mouvement de grue ascendant et panoramique ample révélant l'horizon grandiose, 24mm",
            s3d: { target: { x: 0, y: 1.75, z: -1.5 }, spherical: { radius: 10.5, theta: -0.18, phi: 1.56 }, dutchRoll: 0, focal: '24', presetLabel: 'Émerveillement (Épique)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#1c1510"/><circle cx="48" cy="28" r="14" fill="#f59e0b" opacity="0.45"/><polygon points="0,48 26,28 52,44 74,24 96,48 96,60 0,60" fill="#334155"/><circle cx="48" cy="43" r="2" fill="#fef3c7"/><rect x="47" y="45" width="2" height="6" fill="#fef3c7"/></svg>'
        },
        {
            id: 'paranoia',
            ico: '👁️',
            label: 'Paranoïa / Malaise',
            shotFr: 'Plan moyen à travers un obstacle (porte, vitre)',
            angleFr: 'Angle décalé / Sur-cadrage',
            focal: '85',
            motionFr: "Travelling latéral lent (effet d'espionnage)",
            effect: "Donne au spectateur le rôle d'un observateur caché : sensation d'être surveillé ou piégé.",
            tip: "Utilisez une encadrure de porte, des barreaux ou un premier plan flou qui masque 1/3 de l'image.",
            promptImgEn: 'voyeuristic medium shot framed through a doorway foreground obstacle, 85mm telephoto compression, moody shadows',
            promptVidEn: 'slow lateral tracking shot peeking past foreground objects, voyeuristic surveillance feel, 85mm',
            promptImgFr: 'plan moyen sur-cadré à travers une porte ou un obstacle au premier plan, téléobjectif 85mm, ambiance paranoïaque',
            promptVidFr: "lent travelling latéral derrière un premier plan flou donnant l'impression d'espionner, 85mm",
            s3d: { target: { x: 0.35, y: 1.4, z: -0.2 }, spherical: { radius: 6.4, theta: -1.05, phi: 1.42 }, dutchRoll: 0.06, focal: '85', presetLabel: 'Paranoïa (Sur-cadrage)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#0b0f17"/><rect x="0" y="0" width="24" height="60" fill="#020617"/><rect x="78" y="0" width="18" height="60" fill="#020617"/><circle cx="51" cy="26" r="6" fill="#94a3b8"/><path d="M41 52 C42 38, 60 38, 61 52 Z" fill="#64748b"/></svg>'
        },
        {
            id: 'suspens',
            ico: '🔎',
            label: 'Suspens / Indice clé',
            shotFr: 'Insert (objet, serrure, arme, lettre)',
            angleFr: "Niveau de l'objet",
            focal: '50',
            motionFr: 'Fixe ou très léger travelling avant',
            effect: "Focalise toute l'attention sur un détail décisif (Fusil de Tchekhov) sans avoir besoin de l'expliquer par un dialogue.",
            tip: "Montrez l'objet 2 secondes en silence : le public comprendra tout seul qu'il va resservir plus tard.",
            promptImgEn: 'macro insert detail shot focusing sharply on key object, 50mm lens, shallow depth of field, dramatic spotlight',
            promptVidEn: 'very slow subtle push-in onto the key clue object, crisp focus pull, suspenseful stillness, 50mm',
            promptImgFr: "plan insert très serré sur l'objet clé, objectif 50mm, arrière-plan flou, éclairage ciblé sur l'indice",
            promptVidFr: "très lent travelling avant sur l'indice clé avec mise au point nette, suspens silencieux, 50mm",
            s3d: { target: { x: 0, y: 0.95, z: 0.3 }, spherical: { radius: 2.2, theta: 0.25, phi: 1.25 }, dutchRoll: 0, focal: '50', presetLabel: 'Suspens (Insert Objet)' },
            svg: '<svg viewBox="0 0 96 60" width="96" height="60"><rect width="96" height="60" fill="#0f131b"/><circle cx="48" cy="30" r="16" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="3 2"/><rect x="38" y="24" width="20" height="12" rx="2" fill="#fde68a"/><circle cx="44" cy="30" r="2" fill="#121417"/></svg>'
        }
    ];

    let selectedCameraEmotionId = 'solitude';

    function getActiveSceneForCamera() {
        const vw = document.getElementById('viewWrite');
        const isWriteActive = vw && !vw.classList.contains('hidden');
        if (isWriteActive && typeof wsFindScene === 'function' && wsActiveSceneId) {
            const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
            if (sc) return { stepId: wsActiveStepId, scene: sc };
        }
        const stepId = appState.currentStepId || 1;
        const list = appState.scenes[stepId] || [];
        if (list.length) return { stepId, scene: list[list.length - 1] };
        return null;
    }

    // Étendre setCoachDrawerTab pour gérer le 6e onglet 'camera'
    const _v84PrevSetCoachDrawerTab = setCoachDrawerTab;
    setCoachDrawerTab = function(tab) {
        if (tab !== 'camera') {
            const btn = document.getElementById('coachTabBtn_camera');
            const panel = document.getElementById('coachPanel_camera');
            if (btn) btn.classList.remove('active');
            if (panel) panel.classList.add('hidden');
            _v84PrevSetCoachDrawerTab(tab);
            return;
        }
        coachDrawerTab = 'camera';
        ['step', 'examples', 'wheel', 'premise', 'ideas', 'camera'].forEach(t => {
            const b = document.getElementById('coachTabBtn_' + t);
            const p = document.getElementById('coachPanel_' + t);
            if (b) b.classList.toggle('active', t === 'camera');
            if (p) p.classList.toggle('hidden', t !== 'camera');
        });
        const stepBar = document.getElementById('coachStepSelectorBar');
        if (stepBar) stepBar.classList.add('hidden');
        renderCameraEmotionGuide();
    };

    function selectCameraEmotion(id) {
        selectedCameraEmotionId = id;
        renderCameraEmotionGuide();
    }

    function renderCameraEmotionGuide() {
        const grid = document.getElementById('camEmotionGrid');
        const detail = document.getElementById('camEmotionDetailCard');
        if (!grid || !detail) return;

        grid.innerHTML = CAMERA_EMOTION_GUIDE.map(e => `
            <button type="button" class="cam-emo-chip ${e.id === selectedCameraEmotionId ? 'active' : ''}" onclick="selectCameraEmotion('${e.id}')">
                <span>${e.ico}</span>
                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(e.label)}</span>
            </button>
        `).join('');

        const cur = CAMERA_EMOTION_GUIDE.find(e => e.id === selectedCameraEmotionId) || CAMERA_EMOTION_GUIDE[0];
        const ctx = getActiveSceneForCamera();
        const sceneHint = ctx && ctx.scene
            ? `Scène cible : <strong>${escapeHtml(ctx.scene.heading || 'Sans titre')}</strong>`
            : `Aucune scène active — cliquez sur un bouton pour l'appliquer ou la copier.`;

        detail.innerHTML = `
            <div class="cam-emo-detail">
                <div class="cam-emo-head">
                    <div class="cam-emo-svg-box">${cur.svg}</div>
                    <div style="min-width:0; flex:1;">
                        <div style="font-size:0.96rem; font-weight:800; color:#fde68a;">${cur.ico} ${escapeHtml(cur.label)}</div>
                        <div style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">${sceneHint}</div>
                    </div>
                </div>

                <div class="cam-emo-meta-grid">
                    <div class="cam-emo-meta-item">
                        <strong>🎞️ Valeur de plan</strong>
                        ${escapeHtml(cur.shotFr)}
                    </div>
                    <div class="cam-emo-meta-item">
                        <strong>📐 Angle &amp; Focale</strong>
                        ${escapeHtml(cur.angleFr)} • ${cur.focal} mm
                    </div>
                    <div class="cam-emo-meta-item" style="grid-column:1 / -1;">
                        <strong>🎬 Mouvement caméra</strong>
                        ${escapeHtml(cur.motionFr)}
                    </div>
                </div>

                <div class="cam-emo-effect">
                    <strong style="color:#67e8f9;">Effet ressenti :</strong> ${escapeHtml(cur.effect)}<br>
                    <span style="color:#fde68a; font-size:0.76rem; display:inline-block; margin-top:4px;">💡 <em>${escapeHtml(cur.tip)}</em></span>
                </div>

                <div class="cam-emo-actions">
                    <button type="button" class="btn" style="width:100%; justify-content:center; background:var(--ai-cyan); color:#07131c;" onclick="applyCameraEmotionTo3D('${cur.id}', true)">🎥 Appliquer au Studio 3D</button>
                    <div class="cam-emo-actions-row">
                        <button type="button" class="btn btn-secondary" style="justify-content:center; border-color:var(--ai-purple); color:#ddd6fe;" onclick="applyCameraEmotionToActiveScenePrompts('${cur.id}')">✨ Injecter Prompts</button>
                        <button type="button" class="btn btn-secondary" style="justify-content:center;" onclick="insertCameraEmotionNoteInScene('${cur.id}')">📝 Noter dans scène</button>
                    </div>
                </div>
            </div>
        `;
    }

    function applyCameraEmotionTo3D(id, openModal = true) {
        const cur = CAMERA_EMOTION_GUIDE.find(e => e.id === id);
        if (!cur || !cur.s3d) return;

        const applyParams = () => {
            const focusActor = (typeof s3d !== 'undefined' && s3d.actors && s3d.actors[0]) ? s3d.actors[0] : { x: 0, z: 0 };
            s3d.target = {
                x: cur.s3d.target.x + (cur.id === 'choc' || cur.id === 'intimite' ? focusActor.x : 0),
                y: cur.s3d.target.y,
                z: cur.s3d.target.z + (cur.id === 'choc' || cur.id === 'intimite' ? focusActor.z : 0)
            };
            s3d.spherical = { ...cur.s3d.spherical };
            s3d.dutchRoll = cur.s3d.dutchRoll || 0;
            s3d.presetLabel = cur.s3d.presetLabel;
            const focalEl = document.getElementById('s3dFocal');
            if (focalEl) focalEl.value = cur.s3d.focal;
            const emoSel = document.getElementById('s3dEmotionSelect');
            if (emoSel) emoSel.value = cur.id;
            if (typeof updateShot3DFocal === 'function') updateShot3DFocal();
            if (typeof updateShot3DCameraTransform === 'function') updateShot3DCameraTransform();
            showToast(`🎥 Caméra 3D réglée : ${cur.ico} ${cur.label} (${cur.shotFr}, ${cur.focal}mm)`);
        };

        if (openModal) {
            const ctx = getActiveSceneForCamera();
            if (ctx && ctx.stepId) appState.currentStepId = ctx.stepId;
            if (typeof closeCoachDrawer === 'function') closeCoachDrawer();
            openShot3DStudio(ctx && ctx.scene ? ctx.scene.id : null);
            setTimeout(applyParams, 320);
        } else {
            applyParams();
        }
    }

    function applyCameraEmotionToActiveScenePrompts(id) {
        const cur = CAMERA_EMOTION_GUIDE.find(e => e.id === id);
        if (!cur) return;
        const lang = (typeof getGlobalPromptLang === 'function') ? getGlobalPromptLang() : (appState.promptLang || 'fr');
        const imgTag = (lang === 'en') ? cur.promptImgEn : cur.promptImgFr;
        const vidTag = (lang === 'en') ? cur.promptVidEn : cur.promptVidFr;

        const ctx = getActiveSceneForCamera();
        if (!ctx || !ctx.scene) {
            copyTextToClipboard(`IMAGE: ${imgTag}\nVIDEO: ${vidTag}`, `Prompts caméra (${cur.label})`);
            return;
        }
        const sc = ctx.scene;
        const baseImg = (sc.imagePrompt || '').trim();
        const baseVid = (sc.videoPrompt || '').trim();
        const headingPart = sc.heading ? `${sc.heading}. ` : '';
        const synPart = sc.synopsis ? `${sc.synopsis.slice(0, 180)} ` : '';
        const styleSuffix = (appState.aiStyle || '').trim();

        sc.cameraEmotion = cur.id;
        sc.imagePrompt = baseImg
            ? `${imgTag}, ${baseImg}`
            : `${imgTag}, ${headingPart}${synPart}${styleSuffix}`.trim();
        sc.videoPrompt = baseVid
            ? `${vidTag}, ${baseVid}`
            : `${vidTag}, ${headingPart}${synPart}${styleSuffix}`.trim();

        saveData();
        if (typeof renderScenes === 'function') renderScenes();
        if (typeof renderWsInspector === 'function' && wsInspectorOpen) renderWsInspector();
        showToast(`✨ Plan « ${cur.label} » injecté dans les prompts Image & Vidéo !`);
    }

    function insertCameraEmotionNoteInScene(id) {
        const cur = CAMERA_EMOTION_GUIDE.find(e => e.id === id);
        if (!cur) return;
        const note = `[🎥 Plan ${cur.label} : ${cur.shotFr} • ${cur.angleFr} • ${cur.focal}mm — ${cur.motionFr}]`;
        const ctx = getActiveSceneForCamera();
        if (!ctx || !ctx.scene) {
            copyTextToClipboard(note, `Note caméra (${cur.label})`);
            return;
        }
        const sc = ctx.scene;
        sc.synopsis = sc.synopsis ? `${note}\n${sc.synopsis}` : note;
        saveData();
        if (typeof renderWsScriptPage === 'function' && wsSubView === 'script') renderWsScriptPage();
        if (typeof renderScenes === 'function') renderScenes();
        showToast(`📝 Indication de plan ajoutée à la scène !`);
    }


    // =========================================================================
    // V84.1 : CORRECTIF BOUTON FERMER (✕) DE LA BARRE FLOTTANTE FEUILLE BLANCHE
    // =========================================================================
    let _fwSelectionBarDismissedAt = 0;

    function dismissFwSelectionBar(ev) {
        if (ev) {
            ev.preventDefault();
            ev.stopPropagation();
        }
        _fwSelectionBarDismissedAt = Date.now();
        hideFwSelectionBar();
        const ta = document.getElementById('freeDraftTextarea');
        if (ta && typeof ta.setSelectionRange === 'function') {
            const pos = ta.selectionEnd || 0;
            ta.setSelectionRange(pos, pos);
        }
        fwLastSelection = { text: '', start: 0, end: 0 };
        if (typeof fwSyncSelectionStatusUI === 'function') fwSyncSelectionStatusUI('');
    }

    const _v841PrevShowFwSelectionBar = showFwSelectionBar;
    showFwSelectionBar = function(clientX, clientY) {
        if (Date.now() - _fwSelectionBarDismissedAt < 300) {
            hideFwSelectionBar();
            return;
        }
        _v841PrevShowFwSelectionBar(clientX, clientY);
    };


    // =========================================================================
    // V85 : PROMPTS IA ULTRA-COMPLETS (TOUTES INFOS BIBLE, SCÈNE & CAMÉRA)
    // =========================================================================
    function buildFullCharacterPromptData(char, lang) {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const appearance = (char.appearance || '').trim() || (lang === 'fr' ? `${char.name}, archétype ${char.archetype}` : `${char.name}, ${char.archetype} archetype`);
        const psychPartsFr = [
            char.trait ? `tempérament : ${char.trait}` : '',
            char.wound ? `blessure intérieure : ${char.wound}` : '',
            char.lie ? `illusion/mensonge : ${char.lie}` : '',
            char.want ? `désir : ${char.want}` : '',
            char.need ? `besoin profond : ${char.need}` : '',
            char.fear ? `peur : ${char.fear}` : '',
            char.defense ? `défense : ${char.defense}` : '',
            char.moral ? `ligne morale : ${char.moral}` : '',
            char.secret ? `secret : ${char.secret}` : '',
            (char.arcStart || char.arcEnd) ? `évolution : ${char.arcStart || 'début'} -> ${char.arcEnd || 'fin'}` : ''
        ].filter(Boolean);

        const psychPartsEn = [
            char.trait ? `temperament: ${char.trait}` : '',
            char.wound ? `inner wound: ${char.wound}` : '',
            char.lie ? `inner lie: ${char.lie}` : '',
            char.want ? `desire: ${char.want}` : '',
            char.need ? `deep need: ${char.need}` : '',
            char.fear ? `fear: ${char.fear}` : '',
            char.defense ? `defense mechanism: ${char.defense}` : '',
            char.moral ? `moral code: ${char.moral}` : '',
            char.secret ? `hidden secret: ${char.secret}` : '',
            (char.arcStart || char.arcEnd) ? `character arc: ${char.arcStart || 'start'} -> ${char.arcEnd || 'end'}` : ''
        ].filter(Boolean);

        const voiceNoteFr = char.voice ? ` Voix & posture : ${char.voice}.` : '';
        const voiceNoteEn = char.voice ? ` Voice & presence: ${char.voice}.` : '';
        const themeNoteFr = appState.theme ? ` Thème du film : ${appState.theme}.` : '';
        const themeNoteEn = appState.theme ? ` Film theme: ${appState.theme}.` : '';

        if (lang === 'fr') {
            const psychBlock = psychPartsFr.length ? ` Psychologie visible dans le regard et la posture (${psychPartsFr.join(' ; ')}).` : '';
            return {
                imagePrompt: `[${genreProfile.label}] Portrait cinématographique ultra-détaillé / Character Sheet de ${char.name} (${char.archetype}). Apparence : ${appearance}.${psychBlock}${voiceNoteFr}${themeNoteFr} Cadrage plan rapproché poitrine 85mm, éclairage volumétrique sculptant le visage, textures hyper-réalistes, profondeur de champ cinéma. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Screen test vidéo cinématographique de ${char.name} (${char.archetype}). Apparence : ${appearance}.${psychBlock}${voiceNoteFr} Travelling avant très lent, respiration subtile, micro-expressions authentiques, regard qui se tourne lentement vers la caméra, éclairage dramatique, grain cinéma 24 ips. ${styleSuffix}`
            };
        } else {
            const psychBlock = psychPartsEn.length ? ` Psychological depth visible in eyes and posture (${psychPartsEn.join('; ')}).` : '';
            return {
                imagePrompt: `[${genreProfile.label}] Ultra-detailed cinematic character portrait / character sheet of ${char.name} (${char.archetype}). Appearance: ${appearance}.${psychBlock}${voiceNoteEn}${themeNoteEn} Medium close-up 85mm lens, volumetric sculptural lighting, rich realistic textures, shallow depth of field. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Cinematic video screen test of ${char.name} (${char.archetype}). Appearance: ${appearance}.${psychBlock}${voiceNoteEn} Very slow dolly-in camera movement, subtle breathing, authentic micro-expressions, gaze turning slowly toward camera, dramatic lighting, 24fps film grain. ${styleSuffix}`
            };
        }
    }

    autoGenerateCharPrompts = function(langOverride = null) {
        const char = (appState.characters || []).find(c => c.id === appState.selectedCharId);
        if (!char) return;
        const lang = langOverride || getPromptLang();
        const res = buildFullCharacterPromptData(char, lang);
        char.imagePrompt = res.imagePrompt;
        char.videoPrompt = res.videoPrompt;
        saveData();
        renderCharacterEditor();
        showToast(lang === 'fr' ? '✨ Prompts Personnage ultra-complets générés (FR) !' : '✨ Ultra-detailed Character prompts generated (EN) !');
    };

    function buildFullLocationPromptData(loc, lang) {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const role = loc.narrativeRole || '';
        const desc = loc.description || loc.name;
        const atm = loc.atmosphere || (lang === 'fr' ? 'éclairage cinématographique atmosphérique' : 'atmospheric cinematic lighting');
        const props = loc.props ? (lang === 'fr' ? ` Accessoires & détails clés : ${loc.props}.` : ` Key props & set details: ${loc.props}.`) : '';
        const sound = loc.soundAmbience ? (lang === 'fr' ? ` Ambiance sonore suggérée : ${loc.soundAmbience}.` : ` Suggested soundscape: ${loc.soundAmbience}.`) : '';
        const focal = (loc.s3dPreset && loc.s3dPreset.focal) ? `${loc.s3dPreset.focal}mm` : '24mm';
        const themeNote = appState.theme ? (lang === 'fr' ? ` Thème global : ${appState.theme}.` : ` Film theme: ${appState.theme}.`) : '';

        if (lang === 'fr') {
            return {
                imagePrompt: `[${genreProfile.label}] Plan large d'établissement (${focal}), ${loc.prefix} ${loc.name}${role ? ` (${role})` : ''}. Description du décor : ${desc}. Atmosphère & lumière : ${atm}.${props}${sound}${themeNote} Sans personnage au premier plan, composition architecturale cinéma, textures riches. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Lent travelling cinématographique (${focal}) découvrant ${loc.prefix} ${loc.name}${role ? ` (${role})` : ''}. Décor : ${desc}. Atmosphère : ${atm}.${props}${sound} Mouvement atmosphérique subtil (lumière, poussière, vent), 24 ips. ${styleSuffix}`
            };
        } else {
            return {
                imagePrompt: `[${genreProfile.label}] Wide establishing shot (${focal} lens), ${loc.prefix} ${loc.name}${role ? ` (${role})` : ''}. Set description: ${desc}. Atmosphere & lighting: ${atm}.${props}${sound}${themeNote} No foreground characters, architectural cinematic composition, rich textures. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Slow cinematic tracking shot (${focal} lens) revealing ${loc.prefix} ${loc.name}${role ? ` (${role})` : ''}. Set: ${desc}. Atmosphere: ${atm}.${props}${sound} Subtle environmental motion, 24fps. ${styleSuffix}`
            };
        }
    }

    autoGenerateLocationPrompts = function(langOverride = null) {
        const loc = getActiveLocation();
        if (!loc) return;
        const lang = langOverride || getPromptLang();
        const res = buildFullLocationPromptData(loc, lang);
        loc.imagePrompt = res.imagePrompt;
        loc.videoPrompt = res.videoPrompt;
        saveData();
        renderLocationEditor();
        showToast(lang === 'fr' ? '✨ Prompts Lieu ultra-complets générés (FR) !' : '✨ Ultra-detailed Location prompts generated (EN) !');
    };

    function buildFullScenePromptData(scene, stepId, lang) {
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const stepObj = (typeof HERO_STEPS !== 'undefined') ? HERO_STEPS.find(st => st.id === Number(stepId)) : null;
        const stepTag = stepObj ? `${stepObj.title}` : '';

        // Caméra par émotion (V84)
        const camEmo = (scene.cameraEmotion && typeof CAMERA_EMOTION_GUIDE !== 'undefined')
            ? CAMERA_EMOTION_GUIDE.find(e => e.id === scene.cameraEmotion)
            : null;
        const camImg = camEmo ? (lang === 'fr' ? camEmo.promptImgFr : camEmo.promptImgEn) : (lang === 'fr' ? 'Plan moyen large cinéma 35mm' : 'Cinematic medium wide shot, 35mm lens');
        const camVid = camEmo ? (lang === 'fr' ? camEmo.promptVidFr : camEmo.promptVidEn) : (lang === 'fr' ? 'Mouvement de caméra travelling avant lent 35mm' : 'Slow cinematic dolly-in camera movement, 35mm lens');

        // Lieu complet
        const linkedLoc = scene.locationId ? (appState.locations || []).find(l => l.id === scene.locationId) : null;
        const locDetails = linkedLoc
            ? [linkedLoc.description, linkedLoc.atmosphere, linkedLoc.props ? (lang === 'fr' ? `détails : ${linkedLoc.props}` : `props: ${linkedLoc.props}`) : ''].filter(Boolean).join(' ; ')
            : '';
        const location = (scene.heading || (linkedLoc ? `${linkedLoc.prefix} ${linkedLoc.name}` : (lang === 'fr' ? 'lieu cinématographique' : 'cinematic location')))
            + (locDetails ? ` [${locDetails}]` : '');

        // Personnages complets
        const charsPresent = (scene.characterIds || [])
            .map(id => (appState.characters || []).find(c => c.id === id))
            .filter(Boolean);
        const charDesc = charsPresent.length > 0
            ? charsPresent.map(c => {
                const bits = [
                    c.appearance || c.archetype,
                    c.trait ? (lang === 'fr' ? `attitude : ${c.trait}` : `attitude: ${c.trait}`) : '',
                    (c.arcStart || c.arcEnd) ? (lang === 'fr' ? `arc : ${c.arcStart || 'début'} -> ${c.arcEnd || 'fin'}` : `arc: ${c.arcStart || 'start'} -> ${c.arcEnd || 'end'}`) : ''
                ].filter(Boolean).join(' ; ');
                return `${c.name} [${bits}]`;
            }).join(' | ')
            : (lang === 'fr' ? 'un protagoniste solitaire' : 'a lone protagonist');

        // Objets / Fusils de Tchekhov liés à la scène
        const itemsPresent = (scene.itemIds || [])
            .map(id => (appState.items || []).find(it => it.id === id))
            .filter(Boolean);
        const itemsNote = itemsPresent.length
            ? (lang === 'fr'
                ? ` Objets clés visibles : ${itemsPresent.map(it => `${it.name}${it.description ? ' (' + it.description + ')' : ''}`).join(', ')}.`
                : ` Key visible props: ${itemsPresent.map(it => `${it.name}${it.description ? ' (' + it.description + ')' : ''}`).join(', ')}.`)
            : '';

        const action = (scene.synopsis || '').trim() || (lang === 'fr' ? 'scène dramatique' : 'dramatic confrontation');
        const conflictNote = scene.conflict
            ? (lang === 'fr' ? ` Tension / Enjeu dramatique : ${scene.conflict}.` : ` Dramatic tension / stakes: ${scene.conflict}.`)
            : '';
        const dlgClean = (scene.dialogue || '').trim().replace(/\s+/g, ' ');
        const dlgNote = dlgClean
            ? (lang === 'fr' ? ` Jeu d'acteur & réplique clé : « ${dlgClean.slice(0, 160)}${dlgClean.length > 160 ? '…' : ''} ».` : ` Acting beat / key dialogue: "${dlgClean.slice(0, 160)}${dlgClean.length > 160 ? '...' : ''}".`)
            : '';
        const soundNote = scene.soundAmbience
            ? (lang === 'fr' ? ` Ambiance sonore : ${scene.soundAmbience}.` : ` Soundscape: ${scene.soundAmbience}.`)
            : '';
        const musicNote = (scene.music && scene.music.title)
            ? (lang === 'fr' ? ` Tonalité musicale : ${scene.music.title}.` : ` Musical mood: ${scene.music.title}.`)
            : '';
        const durNote = scene.durationSec
            ? (lang === 'fr' ? ` Durée estimée : ${scene.durationSec}s.` : ` Target duration: ${scene.durationSec}s.`)
            : '';

        if (lang === 'fr') {
            return {
                imagePrompt: `[${genreProfile.label}${stepTag ? ' • ' + stepTag : ''}] ${camImg}. Décor : ${location}. Personnages : ${charDesc}.${itemsNote} Action : ${action}.${conflictNote}${soundNote}${musicNote} Composition cinématographique, profondeur de champ maîtrisée, éclairage dramatique. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}${stepTag ? ' • ' + stepTag : ''}] ${camVid}. Décor : ${location}. Personnages en action : ${charDesc}.${itemsNote} Action : ${action}.${conflictNote}${dlgNote}${soundNote}${musicNote}${durNote} Particules atmosphériques subtiles, expressions faciales naturelles, rendu cinéma fluide 24 ips. ${styleSuffix}`
            };
        } else {
            return {
                imagePrompt: `[${genreProfile.label}${stepTag ? ' • ' + stepTag : ''}] ${camImg}. Setting: ${location}. Characters: ${charDesc}.${itemsNote} Action: ${action}.${conflictNote}${soundNote}${musicNote} Cinematic composition, controlled depth of field, atmospheric lighting. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}${stepTag ? ' • ' + stepTag : ''}] ${camVid}. Setting: ${location}. Characters in motion: ${charDesc}.${itemsNote} Action: ${action}.${conflictNote}${dlgNote}${soundNote}${musicNote}${durNote} Subtle atmospheric particles, natural facial expressions, smooth 24fps cinema look. ${styleSuffix}`
            };
        }
    }

    autoGenerateScenePrompts = function(sceneId, langOverride = null) {
        let foundScene = null;
        let foundStepId = appState.currentStepId;
        for (const sid of Object.keys(appState.scenes || {})) {
            const sc = (appState.scenes[sid] || []).find(s => s.id === sceneId);
            if (sc) { foundScene = sc; foundStepId = sid; break; }
        }
        if (!foundScene) return;

        const lang = langOverride || getPromptLang();
        const res = buildFullScenePromptData(foundScene, foundStepId, lang);
        foundScene.imagePrompt = res.imagePrompt;
        foundScene.videoPrompt = res.videoPrompt;
        saveData();
        if (typeof renderScenes === 'function') renderScenes();
        if (typeof renderWsInspector === 'function' && wsInspectorOpen) renderWsInspector();
        showToast(lang === 'fr' ? '✨ Prompts Scène ultra-complets générés (FR) !' : '✨ Ultra-detailed Scene prompts generated (EN) !');
    };

    function regenerateAllProjectPrompts() {
        const lang = getPromptLang();
        let count = 0;
        (appState.characters || []).forEach(c => {
            const r = buildFullCharacterPromptData(c, lang);
            c.imagePrompt = r.imagePrompt;
            c.videoPrompt = r.videoPrompt;
            count++;
        });
        (appState.locations || []).forEach(l => {
            const r = buildFullLocationPromptData(l, lang);
            l.imagePrompt = r.imagePrompt;
            l.videoPrompt = r.videoPrompt;
            count++;
        });
        Object.keys(appState.scenes || {}).forEach(sid => {
            (appState.scenes[sid] || []).forEach(sc => {
                const r = buildFullScenePromptData(sc, sid, lang);
                sc.imagePrompt = r.imagePrompt;
                sc.videoPrompt = r.videoPrompt;
                count++;
            });
        });
        saveData();
        if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
        if (typeof renderLocationEditor === 'function') renderLocationEditor();
        if (typeof renderScenes === 'function') renderScenes();
        const prev = document.getElementById('imagePromptsPreviewContent');
        if (prev && typeof buildImagePromptsExport === 'function') {
            prev.textContent = buildImagePromptsExport('txt');
        }
        showToast(`✨ ${count} fiches (Persos, Lieux & Scènes) régénérées avec toutes les infos !`);
    }


    // =========================================================================
    // V85.1 : SÉLECTEUR DE DÉTAIL DES PROMPTS IA (CONCIS / STANDARD / ULTRA-COMPLET)
    // =========================================================================
    const PROMPT_DETAIL_LABELS = {
        concise: '⚡ Concis',
        standard: '⚖️ Standard',
        ultra: '💎 Ultra-Complet'
    };

    function getPromptDetailLevel() {
        const val = (appState && appState.promptDetailLevel)
            || localStorage.getItem('hj_prompt_detail_level')
            || 'ultra';
        return ['concise', 'standard', 'ultra'].includes(val) ? val : 'ultra';
    }

    function syncPromptDetailSelectsUI() {
        const level = getPromptDetailLevel();
        document.querySelectorAll('.sync-prompt-detail').forEach(sel => {
            if (sel.value !== level) sel.value = level;
        });
    }

    function setPromptDetailLevel(level, notify = true) {
        const clean = ['concise', 'standard', 'ultra'].includes(level) ? level : 'ultra';
        appState.promptDetailLevel = clean;
        try { localStorage.setItem('hj_prompt_detail_level', clean); } catch (e) {}
        syncPromptDetailSelectsUI();
        saveData();
        if (notify) {
            showToast(`📏 Niveau de détail des prompts : ${PROMPT_DETAIL_LABELS[clean]}`);
        }
    }

    // Override V85 builders to honor Concis / Standard / Ultra-Complet
    const _v851OrigCharPromptData = buildFullCharacterPromptData;
    buildFullCharacterPromptData = function(char, lang) {
        const level = getPromptDetailLevel();
        if (level === 'ultra') return _v851OrigCharPromptData(char, lang);

        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);
        const appearance = (char.appearance || '').trim() || (lang === 'fr' ? `${char.name} (${char.archetype})` : `${char.name} (${char.archetype})`);

        if (level === 'concise') {
            if (lang === 'fr') {
                return {
                    imagePrompt: `Portrait cinéma 85mm de ${char.name}, ${appearance}, éclairage dramatique. ${styleSuffix}`,
                    videoPrompt: `Travelling avant lent sur ${char.name}, ${appearance}, micro-expressions naturelles, 24 ips.`
                };
            }
            return {
                imagePrompt: `85mm cinematic portrait of ${char.name}, ${appearance}, dramatic lighting. ${styleSuffix}`,
                videoPrompt: `Slow dolly-in on ${char.name}, ${appearance}, subtle natural micro-expressions, 24fps.`
            };
        }

        // Standard
        const keyTrait = char.trait || char.lie || char.wound || '';
        const arcNote = (char.arcStart || char.arcEnd)
            ? (lang === 'fr' ? ` Arc : ${char.arcStart || 'début'} -> ${char.arcEnd || 'fin'}.` : ` Arc: ${char.arcStart || 'start'} -> ${char.arcEnd || 'end'}.`)
            : '';
        if (lang === 'fr') {
            return {
                imagePrompt: `[${genreProfile.label}] Portrait cinématographique de ${char.name} (${char.archetype}). ${appearance}.${keyTrait ? ` Regard marqué par : ${keyTrait}.` : ''} Plan rapproché 85mm, éclairage volumétrique. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Screen test vidéo de ${char.name} (${appearance}).${keyTrait ? ` Attitude : ${keyTrait}.` : ''}${arcNote} Travelling avant lent, respiration subtile, regard caméra, 24 ips.`
            };
        }
        return {
            imagePrompt: `[${genreProfile.label}] Cinematic character portrait of ${char.name} (${char.archetype}). ${appearance}.${keyTrait ? ` Expressive gaze reflecting: ${keyTrait}.` : ''} Medium close-up 85mm lens, volumetric lighting. ${styleSuffix}`,
            videoPrompt: `[${genreProfile.label}] Cinematic video screen test of ${char.name} (${appearance}).${keyTrait ? ` Attitude: ${keyTrait}.` : ''}${arcNote} Slow push-in, subtle breathing, gaze toward camera, 24fps.`
        };
    };

    const _v851OrigLocPromptData = buildFullLocationPromptData;
    buildFullLocationPromptData = function(loc, lang) {
        const level = getPromptDetailLevel();
        if (level === 'ultra') return _v851OrigLocPromptData(loc, lang);

        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);
        const desc = loc.description || loc.name;
        const atm = loc.atmosphere || (lang === 'fr' ? 'éclairage atmosphérique' : 'atmospheric lighting');
        const focal = (loc.s3dPreset && loc.s3dPreset.focal) ? `${loc.s3dPreset.focal}mm` : '24mm';

        if (level === 'concise') {
            if (lang === 'fr') {
                return {
                    imagePrompt: `Plan large ${focal}, ${loc.prefix} ${loc.name}, ${desc}, ${atm}. ${styleSuffix}`,
                    videoPrompt: `Travelling lent ${focal} dans ${loc.prefix} ${loc.name}, ${atm}, 24 ips.`
                };
            }
            return {
                imagePrompt: `Wide ${focal} shot, ${loc.prefix} ${loc.name}, ${desc}, ${atm}. ${styleSuffix}`,
                videoPrompt: `Slow ${focal} tracking shot through ${loc.prefix} ${loc.name}, ${atm}, 24fps.`
            };
        }

        // Standard
        const props = loc.props ? (lang === 'fr' ? ` Détails : ${loc.props}.` : ` Details: ${loc.props}.`) : '';
        if (lang === 'fr') {
            return {
                imagePrompt: `[${genreProfile.label}] Plan large d'établissement (${focal}), ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Sans personnage au premier plan. ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] Lent travelling cinématographique (${focal}) découvrant ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Mouvement atmosphérique subtil, 24 ips.`
            };
        }
        return {
            imagePrompt: `[${genreProfile.label}] Wide establishing shot (${focal}), ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} No foreground characters. ${styleSuffix}`,
            videoPrompt: `[${genreProfile.label}] Slow cinematic tracking shot (${focal}) revealing ${loc.prefix} ${loc.name}. ${desc}. ${atm}.${props} Subtle environmental motion, 24fps.`
        };
    };

    const _v851OrigScenePromptData = buildFullScenePromptData;
    buildFullScenePromptData = function(scene, stepId, lang) {
        const level = getPromptDetailLevel();
        if (level === 'ultra') return _v851OrigScenePromptData(scene, stepId, lang);

        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const styleSuffix = lang === 'fr'
            ? translatePromptTextOffline(appState.aiStyle || genreProfile.aiStyle, 'fr')
            : (appState.aiStyle || genreProfile.aiStyle);

        const camEmo = (scene.cameraEmotion && typeof CAMERA_EMOTION_GUIDE !== 'undefined')
            ? CAMERA_EMOTION_GUIDE.find(e => e.id === scene.cameraEmotion)
            : null;
        const camImg = camEmo ? (lang === 'fr' ? camEmo.promptImgFr : camEmo.promptImgEn) : (lang === 'fr' ? 'Plan moyen cinéma 35mm' : 'Cinematic medium shot, 35mm lens');
        const camVid = camEmo ? (lang === 'fr' ? camEmo.promptVidFr : camEmo.promptVidEn) : (lang === 'fr' ? 'Travelling avant lent 35mm' : 'Slow dolly-in, 35mm lens');

        const linkedLoc = scene.locationId ? (appState.locations || []).find(l => l.id === scene.locationId) : null;
        const locName = scene.heading || (linkedLoc ? `${linkedLoc.prefix} ${linkedLoc.name}` : (lang === 'fr' ? 'lieu cinématographique' : 'cinematic location'));
        const charsPresent = (scene.characterIds || [])
            .map(id => (appState.characters || []).find(c => c.id === id))
            .filter(Boolean);
        const actionRaw = (scene.synopsis || '').trim();
        const actionShort = actionRaw ? (actionRaw.length > 140 ? actionRaw.slice(0, 140) + '…' : actionRaw) : (lang === 'fr' ? 'scène dramatique' : 'dramatic scene');

        if (level === 'concise') {
            const who = charsPresent.length ? charsPresent.map(c => c.name).join(', ') : (lang === 'fr' ? 'un personnage' : 'a character');
            if (lang === 'fr') {
                return {
                    imagePrompt: `${camImg}, ${locName}, ${who}. ${actionShort}. ${styleSuffix}`,
                    videoPrompt: `${camVid}, ${locName}, ${who} : ${actionShort}. 24 ips.`
                };
            }
            return {
                imagePrompt: `${camImg}, ${locName}, ${who}. ${actionShort}. ${styleSuffix}`,
                videoPrompt: `${camVid}, ${locName}, ${who}: ${actionShort}. 24fps.`
            };
        }

        // Standard
        const locAtm = linkedLoc && linkedLoc.atmosphere ? ` (${linkedLoc.atmosphere})` : '';
        const whoStd = charsPresent.length
            ? charsPresent.map(c => `${c.name}${c.appearance ? ' (' + c.appearance.slice(0, 90) + ')' : ''}`).join(', ')
            : (lang === 'fr' ? 'un protagoniste solitaire' : 'a lone protagonist');
        const conflictNote = scene.conflict ? (lang === 'fr' ? ` Enjeu : ${scene.conflict}.` : ` Stakes: ${scene.conflict}.`) : '';
        if (lang === 'fr') {
            return {
                imagePrompt: `[${genreProfile.label}] ${camImg}. Lieu : ${locName}${locAtm}. Avec ${whoStd}. Action : ${actionRaw || 'scène dramatique'}.${conflictNote} ${styleSuffix}`,
                videoPrompt: `[${genreProfile.label}] ${camVid}. Lieu : ${locName}${locAtm}. ${whoStd} en action : ${actionRaw || 'scène dramatique'}.${conflictNote} Rendu cinéma fluide 24 ips.`
            };
        }
        return {
            imagePrompt: `[${genreProfile.label}] ${camImg}. Setting: ${locName}${locAtm}. Featuring ${whoStd}. Action: ${actionRaw || 'dramatic scene'}.${conflictNote} ${styleSuffix}`,
            videoPrompt: `[${genreProfile.label}] ${camVid}. Setting: ${locName}${locAtm}. ${whoStd} in motion: ${actionRaw || 'dramatic scene'}.${conflictNote} Smooth 24fps cinema look.`
        };
    };

    // Enhance Studio Prompts modal to also honor detail level
    const _v851OrigGenStudio = generateStudioPrompts;
    generateStudioPrompts = function() {
        _v851OrigGenStudio();
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        const outImg = document.getElementById('psOutImage');
        const outVid = document.getElementById('psOutVideo');
        if (!desc || !outImg || !outVid) return;

        const level = getPromptDetailLevel();
        const lang = getPromptLang();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const shotEl = document.getElementById('psShotType');
        const lightEl = document.getElementById('psLighting');
        const motEl = document.getElementById('psCameraMotion');
        const shot = lang === 'fr' ? shotEl.options[shotEl.selectedIndex].text : shotEl.value;
        const lighting = lang === 'fr' ? lightEl.options[lightEl.selectedIndex].text : lightEl.value;
        const motion = lang === 'fr' ? motEl.options[motEl.selectedIndex].text : motEl.value;
        const rawStyle = (appState.aiStyle || genreProfile.aiStyle || '').trim();
        const baseStyle = lang === 'fr' ? translatePromptTextOffline(rawStyle, 'fr') : rawStyle;

        if (level === 'concise') {
            outImg.value = lang === 'fr'
                ? `${shot}, ${desc}, ${lighting}. ${baseStyle}`
                : `${shot}, ${desc}, ${lighting}. ${baseStyle}`;
            outVid.value = lang === 'fr'
                ? `${motion}, ${desc}, ${lighting}, 24 ips.`
                : `${motion}, ${desc}, ${lighting}, 24fps.`;
        } else if (level === 'ultra') {
            const themeExtra = appState.theme
                ? (lang === 'fr' ? ` Thème du film : ${appState.theme}.` : ` Film theme: ${appState.theme}.`)
                : '';
            const loglineExtra = appState.logline
                ? (lang === 'fr' ? ` Contexte narratif : ${appState.logline.slice(0, 140)}.` : ` Story context: ${appState.logline.slice(0, 140)}.`)
                : '';
            outImg.value = `[${genreProfile.label}] ${outImg.value}${themeExtra}${loglineExtra}`;
            outVid.value = `[${genreProfile.label}] ${outVid.value}${themeExtra}`;
        }
    };

    // Sync detail dropdowns on startup and after importing a project
    const _v851OrigApplyImported = applyImportedState;
    applyImportedState = function(newState) {
        _v851OrigApplyImported(newState);
        syncPromptDetailSelectsUI();
    };
    setTimeout(syncPromptDetailSelectsUI, 120);


    // =========================================================================
    // V86 : STUDIO PROMPTS IA PRO — COMPLET & ERGONOMIQUE
    // =========================================================================
    let psSelectedCharIds = [];
    let psSelectedLocId = null;
    let psSelectedItemIds = [];
    let psActiveEmotionId = '';

    function psCollectAllScenes() {
        const out = [];
        const steps = (typeof HERO_STEPS !== 'undefined') ? HERO_STEPS : [];
        const stepKeys = ['0', ...steps.map(s => String(s.id))];
        stepKeys.forEach(sid => {
            const arr = (appState.scenes && appState.scenes[sid]) || [];
            const stObj = steps.find(s => String(s.id) === sid);
            const stLabel = sid === '0' ? '📥 Non classé' : (stObj ? stObj.title : `Étape ${sid}`);
            arr.forEach((sc, i) => {
                out.push({ stepId: sid, stepLabel: stLabel, index: i + 1, scene: sc });
            });
        });
        return out;
    }

    function psRenderEmotionStrip() {
        const box = document.getElementById('psEmotionStrip');
        if (!box || typeof CAMERA_EMOTION_GUIDE === 'undefined') return;
        box.innerHTML = CAMERA_EMOTION_GUIDE.map(e => `
            <button type="button" class="ps-emo-pill ${psActiveEmotionId === e.id ? 'active' : ''}" onclick="psApplyEmotionPreset('${e.id}')" title="${escapeHtml(e.shotFr)} • ${escapeHtml(e.angleFr)} • ${e.focal}mm">
                ${e.ico} ${escapeHtml(e.label.split('/')[0].trim())}
            </button>
        `).join('');
    }

    function psApplyEmotionPreset(emoId) {
        if (typeof CAMERA_EMOTION_GUIDE === 'undefined') return;
        const cur = CAMERA_EMOTION_GUIDE.find(e => e.id === emoId);
        if (!cur) return;
        psActiveEmotionId = (psActiveEmotionId === emoId) ? '' : emoId;
        psRenderEmotionStrip();

        if (psActiveEmotionId) {
            const shotMap = {
                solitude: 'Extreme wide establishing shot',
                intimite: 'Medium close-up',
                peur: 'Close-up portrait',
                colere: 'Cowboy medium shot',
                puissance: 'Medium wide shot',
                tristesse: 'Close-up portrait',
                choc: 'Extreme close-up on eyes',
                emerveillement: 'Extreme wide establishing shot',
                paranoia: 'Medium wide shot',
                suspens: 'Macro insert detail shot'
            };
            const angleMap = {
                solitude: 'gentle high-angle looking down',
                intimite: 'eye-level angle',
                peur: 'tilted dutch angle',
                colere: 'slight low-angle',
                puissance: 'dramatic low-angle looking up',
                tristesse: 'gentle high-angle looking down',
                choc: 'eye-level angle',
                emerveillement: 'slight low-angle',
                paranoia: 'over-the-shoulder framing',
                suspens: 'eye-level angle'
            };
            const lensMap = {
                '24': '24mm wide-angle lens',
                '35': '35mm anamorphic cinema lens',
                '50': '50mm natural prime lens',
                '85': '85mm portrait telephoto lens, shallow depth of field'
            };
            const motionMap = {
                solitude: 'Gentle slow pull-back revealing the vast environment',
                intimite: 'Static tripod shot with subtle environmental motion',
                peur: 'Subtle handheld camera movement for raw realism',
                colere: 'Subtle handheld camera movement for raw realism',
                puissance: 'Slow 180-degree orbital arc around the subject',
                tristesse: 'Static tripod shot with subtle environmental motion',
                choc: 'Cinematic dolly zoom vertigo effect',
                emerveillement: 'Sweeping crane shot rising upward',
                paranoia: 'Smooth lateral tracking shot following the subject',
                suspens: 'Slow cinematic dolly-in camera movement'
            };
            const sEl = document.getElementById('psShotType');
            const aEl = document.getElementById('psAngle');
            const lEl = document.getElementById('psLens');
            const mEl = document.getElementById('psCameraMotion');
            if (sEl && shotMap[emoId]) sEl.value = shotMap[emoId];
            if (aEl && angleMap[emoId]) aEl.value = angleMap[emoId];
            if (lEl && lensMap[cur.focal]) lEl.value = lensMap[cur.focal];
            if (mEl && motionMap[emoId]) mEl.value = motionMap[emoId];
        }
        generateStudioPrompts();
    }

    function psRenderBibleChips() {
        const box = document.getElementById('psBibleChipsContainer');
        if (!box) return;
        const parts = [];
        (appState.characters || []).forEach(c => {
            const on = psSelectedCharIds.includes(c.id);
            parts.push(`<button type="button" class="ps-chip ${on ? 'active' : ''}" onclick="psToggleBibleChar(${c.id})">👤 ${escapeHtml(c.name)}</button>`);
        });
        (appState.locations || []).forEach(l => {
            const on = psSelectedLocId === l.id;
            parts.push(`<button type="button" class="ps-chip type-loc ${on ? 'active' : ''}" onclick="psToggleBibleLoc(${l.id})">📍 ${escapeHtml(l.name)}</button>`);
        });
        (appState.items || []).forEach(it => {
            const on = psSelectedItemIds.includes(it.id);
            parts.push(`<button type="button" class="ps-chip type-item ${on ? 'active' : ''}" onclick="psToggleBibleItem(${it.id})">🎒 ${escapeHtml(it.name)}</button>`);
        });
        box.innerHTML = parts.length
            ? parts.join('')
            : '<span style="font-size:0.74rem; color:var(--text-muted);">Aucun élément dans la Bible pour le moment.</span>';
    }

    function psToggleBibleChar(id) {
        if (psSelectedCharIds.includes(id)) psSelectedCharIds = psSelectedCharIds.filter(x => x !== id);
        else psSelectedCharIds.push(id);
        psRenderBibleChips();
        generateStudioPrompts();
    }

    function psToggleBibleLoc(id) {
        psSelectedLocId = (psSelectedLocId === id) ? null : id;
        psRenderBibleChips();
        generateStudioPrompts();
    }

    function psToggleBibleItem(id) {
        if (psSelectedItemIds.includes(id)) psSelectedItemIds = psSelectedItemIds.filter(x => x !== id);
        else psSelectedItemIds.push(id);
        psRenderBibleChips();
        generateStudioPrompts();
    }

    function psPopulateSourceItems() {
        const typeEl = document.getElementById('psSourceType');
        const itemEl = document.getElementById('psSourceItem');
        const applyBtn = document.getElementById('psApplyTargetBtn');
        if (!typeEl || !itemEl) return;
        const t = typeEl.value;

        if (t === 'free') {
            itemEl.innerHTML = '<option value="">— Saisie libre ci-dessous —</option>';
            itemEl.disabled = true;
            if (applyBtn) applyBtn.textContent = '💾 Appliquer à la dernière scène';
            return;
        }
        itemEl.disabled = false;
        if (t === 'scene') {
            const all = psCollectAllScenes();
            itemEl.innerHTML = all.length
                ? all.map(x => `<option value="${x.stepId}::${x.scene.id}">${escapeHtml(x.stepLabel)} — ${escapeHtml(x.scene.heading || 'Scène ' + x.index)}</option>`).join('')
                : '<option value="">Aucune scène créée</option>';
            if (applyBtn) applyBtn.textContent = '💾 Appliquer à cette Scène';
        } else if (t === 'character') {
            const chars = appState.characters || [];
            itemEl.innerHTML = chars.length
                ? chars.map(c => `<option value="${c.id}">👤 ${escapeHtml(c.name)} (${escapeHtml(c.archetype || 'Perso')})</option>`).join('')
                : '<option value="">Aucun personnage</option>';
            if (applyBtn) applyBtn.textContent = '💾 Appliquer à ce Personnage';
        } else if (t === 'location') {
            const locs = appState.locations || [];
            itemEl.innerHTML = locs.length
                ? locs.map(l => `<option value="${l.id}">📍 ${escapeHtml(l.prefix || 'INT.')} ${escapeHtml(l.name)}</option>`).join('')
                : '<option value="">Aucun lieu</option>';
            if (applyBtn) applyBtn.textContent = '💾 Appliquer à ce Lieu';
        }
    }

    function psOnSourceTypeChange() {
        psPopulateSourceItems();
        psLoadSelectedSource();
    }

    function psLoadSelectedSource() {
        const type = document.getElementById('psSourceType')?.value || 'free';
        const val = document.getElementById('psSourceItem')?.value || '';
        const descEl = document.getElementById('psDescription');
        if (!descEl) return;

        if (type === 'scene' && val.includes('::')) {
            const [sid, scIdStr] = val.split('::');
            const sc = (appState.scenes[sid] || []).find(s => String(s.id) === scIdStr);
            if (sc) {
                descEl.value = (sc.synopsis || '').trim() || (sc.heading || '');
                psSelectedCharIds = Array.isArray(sc.characterIds) ? [...sc.characterIds] : [];
                psSelectedLocId = sc.locationId || null;
                psSelectedItemIds = Array.isArray(sc.itemIds) ? [...sc.itemIds] : [];
                psActiveEmotionId = sc.cameraEmotion || '';
                if (psActiveEmotionId) {
                    const tmp = psActiveEmotionId;
                    psActiveEmotionId = '';
                    psApplyEmotionPreset(tmp);
                } else {
                    psRenderEmotionStrip();
                }
                psRenderBibleChips();
                generateStudioPrompts();
                return;
            }
        } else if (type === 'character' && val) {
            const c = (appState.characters || []).find(ch => String(ch.id) === val);
            if (c) {
                descEl.value = c.appearance || `${c.name} (${c.archetype})`;
                psSelectedCharIds = [c.id];
                psSelectedLocId = null;
                psSelectedItemIds = [];
                const sEl = document.getElementById('psShotType');
                const lEl = document.getElementById('psLens');
                if (sEl) sEl.value = 'Medium close-up';
                if (lEl) lEl.value = '85mm portrait telephoto lens, shallow depth of field';
                psRenderBibleChips();
                generateStudioPrompts();
                return;
            }
        } else if (type === 'location' && val) {
            const l = (appState.locations || []).find(loc => String(loc.id) === val);
            if (l) {
                descEl.value = [l.description, l.atmosphere].filter(Boolean).join('. ') || l.name;
                psSelectedCharIds = [];
                psSelectedLocId = l.id;
                psSelectedItemIds = [];
                const sEl = document.getElementById('psShotType');
                const lEl = document.getElementById('psLens');
                if (sEl) sEl.value = 'Wide establishing shot';
                if (lEl) lEl.value = '24mm wide-angle lens';
                psRenderBibleChips();
                generateStudioPrompts();
                return;
            }
        }
        psRenderBibleChips();
        generateStudioPrompts();
    }

    openPromptStudioModal = function(presetType = null, presetId = null) {
        const modal = document.getElementById('promptStudioModal');
        if (!modal) return;
        modal.classList.remove('hidden');
        syncPromptDetailSelectsUI();
        syncPromptLangButtonsUI();
        psRenderEmotionStrip();

        const typeEl = document.getElementById('psSourceType');
        const itemEl = document.getElementById('psSourceItem');

        if (presetType && typeEl) {
            typeEl.value = presetType;
        } else if (typeEl) {
            const allScenes = psCollectAllScenes();
            typeEl.value = allScenes.length ? 'scene' : ((appState.characters || []).length ? 'character' : 'free');
        }
        psPopulateSourceItems();

        if (presetId && itemEl) {
            itemEl.value = String(presetId);
        } else if (typeEl && typeEl.value === 'scene' && itemEl) {
            const ctx = (typeof getActiveSceneForCamera === 'function') ? getActiveSceneForCamera() : null;
            if (ctx && ctx.scene) {
                const candidate = `${ctx.stepId}::${ctx.scene.id}`;
                if ([...itemEl.options].some(o => o.value === candidate)) itemEl.value = candidate;
            }
        }
        psLoadSelectedSource();
    };

    function psRandomizeCinemaLook() {
        const pick = (id) => {
            const el = document.getElementById(id);
            if (!el || el.options.length < 2) return;
            el.selectedIndex = Math.floor(Math.random() * el.options.length);
        };
        pick('psShotType');
        pick('psAngle');
        pick('psLens');
        pick('psCameraMotion');
        pick('psLighting');
        pick('psColorGrade');
        pick('psWeather');
        psActiveEmotionId = '';
        psRenderEmotionStrip();
        generateStudioPrompts();
        showToast('🎲 Nouvelle variation cinéma générée !');
    }

    function psUpdateOutputCounters() {
        const countWords = (txt) => (txt || '').trim().split(/\s+/).filter(Boolean).length;
        const imgEl = document.getElementById('psOutImage');
        const vidEl = document.getElementById('psOutVideo');
        const imgB = document.getElementById('psImgLen');
        const vidB = document.getElementById('psVidLen');
        if (imgEl && imgB) imgB.textContent = `${countWords(imgEl.value)} mots • ${imgEl.value.length} car.`;
        if (vidEl && vidB) vidB.textContent = `${countWords(vidEl.value)} mots • ${vidEl.value.length} car.`;
    }

    generateStudioPrompts = function() {
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        const outImg = document.getElementById('psOutImage');
        const outVid = document.getElementById('psOutVideo');
        const outNeg = document.getElementById('psOutNegative');
        const outAud = document.getElementById('psOutAudio');
        if (!outImg || !outVid) return;

        const lang = getPromptLang();
        const level = getPromptDetailLevel();
        const genreProfile = GENRE_PROFILES[appState.genre] || GENRE_PROFILES["sf"];
        const useLock = document.getElementById('psCharLock')?.checked !== false;

        const getOpt = (id) => {
            const el = document.getElementById(id);
            if (!el || el.selectedIndex < 0) return { val: '', text: '' };
            return { val: el.value, text: el.options[el.selectedIndex].text };
        };

        const shot = getOpt('psShotType');
        const angle = getOpt('psAngle');
        const lens = getOpt('psLens');
        const motion = getOpt('psCameraMotion');
        const visStyle = getOpt('psVisualStyle');
        const lighting = getOpt('psLighting');
        const grade = getOpt('psColorGrade');
        const weather = getOpt('psWeather');
        const target = document.getElementById('psTargetAI')?.value || 'mj';
        const ratio = document.getElementById('psAspectRatio')?.value || '16:9';

        const shotStr = lang === 'fr' ? shot.text : shot.val;
        const angleStr = lang === 'fr' ? angle.text : angle.val;
        const lensStr = lang === 'fr' ? lens.text : lens.val;
        const motionStr = lang === 'fr' ? motion.text : motion.val;
        const lightStr = lang === 'fr' ? lighting.text : lighting.val;
        const gradeStr = lang === 'fr' ? grade.text : grade.val;
        const weatherStr = weather.val ? (lang === 'fr' ? weather.text : weather.val) : '';

        const rawProjectStyle = (appState.aiStyle || genreProfile.aiStyle || '').replace(/--ar\s+\S+/g, '').trim();
        const styleStr = visStyle.val === 'project'
            ? (lang === 'fr' ? translatePromptTextOffline(rawProjectStyle, 'fr') : rawProjectStyle)
            : (lang === 'fr' ? visStyle.text : visStyle.val);

        // Bible injections
        const chars = psSelectedCharIds.map(id => (appState.characters || []).find(c => c.id === id)).filter(Boolean);
        const loc = psSelectedLocId ? (appState.locations || []).find(l => l.id === psSelectedLocId) : null;
        const items = psSelectedItemIds.map(id => (appState.items || []).find(it => it.id === id)).filter(Boolean);

        // Context from selected scene if any
        let activeSceneObj = null;
        const srcType = document.getElementById('psSourceType')?.value || 'free';
        const srcVal = document.getElementById('psSourceItem')?.value || '';
        if (srcType === 'scene' && srcVal.includes('::')) {
            const [sid, scId] = srcVal.split('::');
            activeSceneObj = (appState.scenes[sid] || []).find(s => String(s.id) === scId) || null;
        }

        const charBlock = chars.length ? chars.map(c => {
            if (level === 'concise') return c.name;
            if (!useLock) return `${c.name} (${c.archetype})`;
            const bits = [c.appearance || c.archetype];
            if (level === 'ultra') {
                if (c.trait) bits.push(lang === 'fr' ? `tempérament : ${c.trait}` : `temperament: ${c.trait}`);
                if (c.wound) bits.push(lang === 'fr' ? `blessure : ${c.wound}` : `wound: ${c.wound}`);
                if (c.arcStart || c.arcEnd) bits.push(lang === 'fr' ? `arc : ${c.arcStart || 'début'} -> ${c.arcEnd || 'fin'}` : `arc: ${c.arcStart || 'start'} -> ${c.arcEnd || 'end'}`);
            }
            return `${c.name} [${bits.join(' ; ')}]`;
        }).join(' | ') : '';

        const locBlock = loc
            ? (level === 'concise'
                ? `${loc.prefix || ''} ${loc.name}`.trim()
                : `${loc.prefix || ''} ${loc.name}${loc.description ? ' (' + loc.description + ')' : ''}${level === 'ultra' && loc.props ? (lang === 'fr' ? ` ; détails : ${loc.props}` : `; props: ${loc.props}`) : ''}`.trim())
            : '';

        const itemsBlock = items.length
            ? items.map(it => `${it.name}${level === 'ultra' && it.description ? ' (' + it.description + ')' : ''}`).join(', ')
            : '';

        const coreDesc = desc || (locBlock ? (lang === 'fr' ? `Découverte de ${locBlock}` : `Establishing view of ${locBlock}`) : (charBlock || (lang === 'fr' ? 'Scène cinématographique' : 'Cinematic scene')));

        // Build Image Prompt
        const imgParts = [];
        if (level !== 'concise') imgParts.push(`[${genreProfile.label}]`);
        imgParts.push(`${shotStr}, ${angleStr}, ${lensStr}`);
        if (locBlock) imgParts.push(lang === 'fr' ? `Décor : ${locBlock}` : `Setting: ${locBlock}`);
        if (charBlock) imgParts.push(lang === 'fr' ? `Personnages : ${charBlock}` : `Characters: ${charBlock}`);
        if (itemsBlock) imgParts.push(lang === 'fr' ? `Objets clés : ${itemsBlock}` : `Key props: ${itemsBlock}`);
        imgParts.push(lang === 'fr' ? `Action / Sujet : ${coreDesc}` : `Subject / Action: ${coreDesc}`);
        imgParts.push(lang === 'fr' ? `Lumière : ${lightStr}` : `Lighting: ${lightStr}`);
        if (level !== 'concise') imgParts.push(lang === 'fr' ? `Étalonnage : ${gradeStr}` : `Color grading: ${gradeStr}`);
        if (weatherStr) imgParts.push(lang === 'fr' ? `Atmosphère : ${weatherStr}` : `Atmosphere: ${weatherStr}`);
        if (level === 'ultra' && activeSceneObj && activeSceneObj.conflict) {
            imgParts.push(lang === 'fr' ? `Tension dramatique : ${activeSceneObj.conflict}` : `Dramatic tension: ${activeSceneObj.conflict}`);
        }
        if (level === 'ultra' && appState.theme) {
            imgParts.push(lang === 'fr' ? `Thème : ${appState.theme}` : `Theme: ${appState.theme}`);
        }
        imgParts.push(styleStr);

        let finalImg = imgParts.filter(Boolean).join('. ').replace(/\.\./g, '.');
        if (target === 'mj') {
            finalImg += ` --ar ${ratio} --style raw`;
        } else if (target === 'vids') {
            finalImg = (lang === 'fr' ? `[Storyboard Google Vids • ${ratio}] ` : `[Google Vids Storyboard • ${ratio}] `) + finalImg;
        } else {
            finalImg += (lang === 'fr' ? ` (Format ${ratio})` : ` (Aspect ratio ${ratio})`);
        }
        outImg.value = finalImg;

        // Build Video Prompt
        const vidParts = [];
        if (target === 'vids') vidParts.push(lang === 'fr' ? `[Prompt Google Vids • ${ratio}]` : `[Google Vids Prompt • ${ratio}]`);
        else if (target === 'veo') vidParts.push(lang === 'fr' ? `[Séquence Veo/Sora • ${ratio}]` : `[Veo/Sora Sequence • ${ratio}]`);
        else if (target === 'runway') vidParts.push(lang === 'fr' ? `[Plan Runway/Kling 24fps • ${ratio}]` : `[Runway/Kling 24fps Shot • ${ratio}]`);
        else if (level !== 'concise') vidParts.push(`[${genreProfile.label} • ${ratio}]`);

        vidParts.push(`${motionStr}, ${shotStr}, ${angleStr}, ${lensStr}`);
        if (locBlock) vidParts.push(lang === 'fr' ? `Décor : ${locBlock}` : `Setting: ${locBlock}`);
        if (charBlock) vidParts.push(lang === 'fr' ? `Personnages en mouvement : ${charBlock}` : `Characters in motion: ${charBlock}`);
        if (itemsBlock) vidParts.push(lang === 'fr' ? `Objets visibles : ${itemsBlock}` : `Visible props: ${itemsBlock}`);
        vidParts.push(lang === 'fr' ? `Action : ${coreDesc}` : `Action: ${coreDesc}`);
        vidParts.push(lang === 'fr' ? `Lumière : ${lightStr}${weatherStr ? ', ' + weatherStr : ''}` : `Lighting: ${lightStr}${weatherStr ? ', ' + weatherStr : ''}`);

        if (level === 'ultra' && activeSceneObj) {
            if (activeSceneObj.dialogue) {
                const dlg = activeSceneObj.dialogue.trim().replace(/\s+/g, ' ').slice(0, 150);
                vidParts.push(lang === 'fr' ? `Jeu d'acteur / Réplique : « ${dlg} »` : `Acting beat / Dialogue: "${dlg}"`);
            }
            if (activeSceneObj.soundAmbience) {
                vidParts.push(lang === 'fr' ? `Son diégétique : ${activeSceneObj.soundAmbience}` : `Diegetic audio: ${activeSceneObj.soundAmbience}`);
            }
            if (activeSceneObj.durationSec) {
                vidParts.push(lang === 'fr' ? `Rythme / Durée : ${activeSceneObj.durationSec}s` : `Pacing / Duration: ${activeSceneObj.durationSec}s`);
            }
        }
        vidParts.push(lang === 'fr'
            ? `Mouvement fluide, physique réaliste, expressions faciales naturelles, rendu cinéma 24 ips. ${styleStr}`
            : `Smooth natural motion, realistic physics, authentic facial micro-expressions, 24fps cinema look. ${styleStr}`);
        outVid.value = vidParts.filter(Boolean).join('. ').replace(/\.\./g, '.');

        // Build Negative Prompt (auto-adapted to style)
        if (outNeg) {
            const is2D = visStyle.val.includes('2D') || visStyle.val.includes('concept art');
            if (lang === 'fr') {
                outNeg.value = is2D
                    ? 'texte, filigrane, signature, logo, flou excessif, anatomie déformée, mains à six doigts, rendu 3D plastique brillant, cadres coupés, basse résolution'
                    : 'texte, filigrane, logo, rendu CGI plastique, aspect dessin animé, anatomie déformée, mains ou visages distordus, sur-saturation artificielle, flou de compression, basse qualité';
            } else {
                outNeg.value = is2D
                    ? 'text, watermark, signature, logo, blurry, deformed anatomy, extra fingers, glossy plastic 3D render, cropped frame, lowres, jpeg artifacts'
                    : 'text, watermark, logo, plastic CGI, cartoon look, deformed anatomy, distorted hands or faces, artificial oversaturation, compression artifacts, low quality, worst quality';
            }
        }

        // Build Audio / Music Prompt
        if (outAud) {
            const emoObj = (psActiveEmotionId && typeof CAMERA_EMOTION_GUIDE !== 'undefined')
                ? CAMERA_EMOTION_GUIDE.find(e => e.id === psActiveEmotionId)
                : null;
            const sfx = (activeSceneObj && activeSceneObj.soundAmbience)
                || (loc && loc.soundAmbience)
                || weatherStr
                || (lang === 'fr' ? 'ambiance spatiale subtile et réaliste' : 'subtle realistic spatial ambience');
            const musicHint = (activeSceneObj && activeSceneObj.music && activeSceneObj.music.title)
                ? activeSceneObj.music.title
                : (emoObj ? emoObj.label : genreProfile.label);
            if (lang === 'fr') {
                outAud.value = `Bande originale cinéma (${genreProfile.label}), tonalité : ${musicHint}. Instrumentation organique et dynamique évolutive sans paroles. Sound design : ${sfx}. Mixage large cinéma.`;
            } else {
                outAud.value = `Cinematic film score (${genreProfile.label}), mood: ${musicHint}. Evolving organic orchestration, instrumental only, no vocals. Sound design: ${sfx}. Wide theatrical mix.`;
            }
        }

        psUpdateOutputCounters();
    };

    function applyStudioPromptsToSelectedSource() {
        const imgP = (document.getElementById('psOutImage')?.value || '').trim();
        const vidP = (document.getElementById('psOutVideo')?.value || '').trim();
        if (!imgP && !vidP) { showToast("Aucun prompt à appliquer."); return; }

        const type = document.getElementById('psSourceType')?.value || 'free';
        const val = document.getElementById('psSourceItem')?.value || '';

        if (type === 'character' && val) {
            const c = (appState.characters || []).find(ch => String(ch.id) === val);
            if (c) {
                if (imgP) c.imagePrompt = imgP;
                if (vidP) c.videoPrompt = vidP;
                saveData();
                if (typeof renderCharacterEditor === 'function') renderCharacterEditor();
                closePromptStudioModal();
                showToast(`✨ Prompts appliqués au personnage « ${c.name} » !`);
                return;
            }
        }
        if (type === 'location' && val) {
            const l = (appState.locations || []).find(loc => String(loc.id) === val);
            if (l) {
                if (imgP) l.imagePrompt = imgP;
                if (vidP) l.videoPrompt = vidP;
                saveData();
                if (typeof renderLocationEditor === 'function') renderLocationEditor();
                closePromptStudioModal();
                showToast(`✨ Prompts appliqués au lieu « ${l.name} » !`);
                return;
            }
        }
        if (type === 'scene' && val.includes('::')) {
            const [sid, scId] = val.split('::');
            const sc = (appState.scenes[sid] || []).find(s => String(s.id) === scId);
            if (sc) {
                if (imgP) sc.imagePrompt = imgP;
                if (vidP) sc.videoPrompt = vidP;
                if (psActiveEmotionId) sc.cameraEmotion = psActiveEmotionId;
                saveData();
                if (typeof renderScenes === 'function') renderScenes();
                if (typeof renderWsInspector === 'function' && wsInspectorOpen) renderWsInspector();
                closePromptStudioModal();
                showToast(`✨ Prompts appliqués à la scène « ${sc.heading || 'Sans titre'} » !`);
                return;
            }
        }
        applyStudioPromptsToLastScene();
    }

    function copyAllStudioPromptsPack() {
        const imgP = (document.getElementById('psOutImage')?.value || '').trim();
        const vidP = (document.getElementById('psOutVideo')?.value || '').trim();
        const negP = (document.getElementById('psOutNegative')?.value || '').trim();
        const audP = (document.getElementById('psOutAudio')?.value || '').trim();
        const pack = [
            `=== 🎨 PROMPT IMAGE ===\n${imgP}`,
            negP ? `\n=== 🚫 PROMPT NÉGATIF ===\n${negP}` : '',
            `\n=== 🎬 PROMPT VIDÉO ===\n${vidP}`,
            audP ? `\n=== 🎵 PROMPT AUDIO / MUSIQUE ===\n${audP}` : ''
        ].filter(Boolean).join('\n');
        copyTextToClipboard(pack, 'Pack Complet (4 prompts)');
    }

    downloadSingleStudioPrompts = function() {
        const desc = (document.getElementById('psDescription')?.value || '').trim();
        const imgP = (document.getElementById('psOutImage')?.value || '').trim();
        const vidP = (document.getElementById('psOutVideo')?.value || '').trim();
        const negP = (document.getElementById('psOutNegative')?.value || '').trim();
        const audP = (document.getElementById('psOutAudio')?.value || '').trim();
        if (!imgP && !vidP) { showToast("Aucun prompt à exporter."); return; }
        const content = `PROJET : ${appState.title}\nDESCRIPTION :\n${desc}\n\n--- 🎨 PROMPT IMAGE ---\n${imgP}\n\n--- 🚫 PROMPT NÉGATIF ---\n${negP}\n\n--- 🎬 PROMPT VIDÉO ---\n${vidP}\n\n--- 🎵 PROMPT AUDIO / MUSIQUE ---\n${audP}\n`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${sanitizeFileSlug(appState.title)}_studio_prompts_pro.txt`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        showToast("⬇️ Pack Prompts Pro exporté (.txt) !");
    };

    // Raccourci clavier Ctrl+Shift+P pour ouvrir le Studio Prompts IA Pro de partout
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key && e.key.toLowerCase() === 'p') {
            e.preventDefault();
            openPromptStudioModal();
        }
    });


    // =========================================================================
    // V87 : SYNCHRO AUTOMATIQUE DES PROMPTS IA + EXEMPLES VISUELS DE PLANS
    // =========================================================================
    function isAutoPromptSyncEnabled() {
        if (typeof appState.autoSyncPrompts === 'boolean') return appState.autoSyncPrompts;
        const stored = localStorage.getItem('hj_auto_sync_prompts');
        return stored === null ? true : (stored === 'true');
    }

    function updateAutoPromptSyncUI() {
        const btn = document.getElementById('btnAutoPromptSync');
        const on = isAutoPromptSyncEnabled();
        if (btn) {
            btn.classList.toggle('off', !on);
            btn.textContent = on ? '🔄 Auto' : '⏸️ Manuel';
        }
    }

    function toggleAutoPromptSync() {
        const next = !isAutoPromptSyncEnabled();
        appState.autoSyncPrompts = next;
        try { localStorage.setItem('hj_auto_sync_prompts', String(next)); } catch (e) {}
        updateAutoPromptSyncUI();
        saveData();
        showToast(next
            ? '🔄 Synchro auto des prompts IA activée : vos prompts se mettent à jour en direct !'
            : '⏸️ Synchro auto désactivée : vos prompts ne changent que sur clic manuel.');
        if (next) autoSyncAllUnlockedPrompts(false);
    }

    let _v87AutoSyncTimer = null;
    function scheduleAutoSync(fn) {
        if (!isAutoPromptSyncEnabled()) return;
        clearTimeout(_v87AutoSyncTimer);
        _v87AutoSyncTimer = setTimeout(() => {
            try { fn(); } catch (e) { console.warn('AutoPromptSync:', e); }
        }, 220);
    }

    function syncCharPromptsInPlace(char) {
        if (!char || char._manualPromptLock) return;
        const lang = getPromptLang();
        const res = buildFullCharacterPromptData(char, lang);
        char.imagePrompt = res.imagePrompt;
        char.videoPrompt = res.videoPrompt;
        if (appState.selectedCharId === char.id) {
            const iEl = document.getElementById('charImgPrompt');
            const vEl = document.getElementById('charVidPrompt');
            if (iEl && document.activeElement !== iEl) iEl.value = char.imagePrompt;
            if (vEl && document.activeElement !== vEl) vEl.value = char.videoPrompt;
        }
    }

    function syncLocPromptsInPlace(loc) {
        if (!loc || loc._manualPromptLock) return;
        const lang = getPromptLang();
        const res = buildFullLocationPromptData(loc, lang);
        loc.imagePrompt = res.imagePrompt;
        loc.videoPrompt = res.videoPrompt;
        if (appState.selectedLocId === loc.id) {
            const iEl = document.getElementById('locImgPrompt');
            const vEl = document.getElementById('locVidPrompt');
            if (iEl && document.activeElement !== iEl) iEl.value = loc.imagePrompt;
            if (vEl && document.activeElement !== vEl) vEl.value = loc.videoPrompt;
        }
    }

    function syncScenePromptsInPlace(scene, stepId) {
        if (!scene || scene._manualPromptLock) return;
        const lang = getPromptLang();
        const res = buildFullScenePromptData(scene, stepId, lang);
        scene.imagePrompt = res.imagePrompt;
        scene.videoPrompt = res.videoPrompt;
        const iEl = document.getElementById(`imgPrompt_${scene.id}`);
        const vEl = document.getElementById(`vidPrompt_${scene.id}`);
        if (iEl && document.activeElement !== iEl) iEl.value = scene.imagePrompt;
        if (vEl && document.activeElement !== vEl) vEl.value = scene.videoPrompt;
    }

    function autoSyncAllUnlockedPrompts(notify = false) {
        if (!isAutoPromptSyncEnabled()) return;
        let updated = 0;
        (appState.characters || []).forEach(c => {
            if (!c._manualPromptLock) { syncCharPromptsInPlace(c); updated++; }
        });
        (appState.locations || []).forEach(l => {
            if (!l._manualPromptLock) { syncLocPromptsInPlace(l); updated++; }
        });
        Object.keys(appState.scenes || {}).forEach(sid => {
            (appState.scenes[sid] || []).forEach(sc => {
                if (!sc._manualPromptLock) { syncScenePromptsInPlace(sc, sid); updated++; }
            });
        });
        saveData();
        const prev = document.getElementById('imagePromptsPreviewContent');
        if (prev && !document.getElementById('imagePromptsModal')?.classList.contains('hidden') && typeof buildImagePromptsExport === 'function') {
            prev.textContent = buildImagePromptsExport('txt');
        }
        if (notify && updated > 0) {
            showToast(`🔄 ${updated} prompts mis à jour automatiquement !`);
        }
    }

    // Hook updateCharacterField -> auto-update char prompts + linked scenes
    const _v87PrevUpdateCharField = updateCharacterField;
    updateCharacterField = function(field, value) {
        _v87PrevUpdateCharField(field, value);
        const char = (appState.characters || []).find(c => c.id === appState.selectedCharId);
        if (!char) return;
        if (field === 'imagePrompt' || field === 'videoPrompt') {
            char._manualPromptLock = true;
            saveData();
            return;
        }
        scheduleAutoSync(() => {
            syncCharPromptsInPlace(char);
            Object.keys(appState.scenes || {}).forEach(sid => {
                (appState.scenes[sid] || []).forEach(sc => {
                    if ((sc.characterIds || []).includes(char.id)) syncScenePromptsInPlace(sc, sid);
                });
            });
            saveData();
        });
    };

    // Hook updateLocationField -> auto-update loc prompts + linked scenes
    const _v87PrevUpdateLocField = updateLocationField;
    updateLocationField = function(field, value) {
        _v87PrevUpdateLocField(field, value);
        const loc = getActiveLocation();
        if (!loc) return;
        if (field === 'imagePrompt' || field === 'videoPrompt') {
            loc._manualPromptLock = true;
            saveData();
            return;
        }
        scheduleAutoSync(() => {
            syncLocPromptsInPlace(loc);
            Object.keys(appState.scenes || {}).forEach(sid => {
                (appState.scenes[sid] || []).forEach(sc => {
                    if (sc.locationId === loc.id) syncScenePromptsInPlace(sc, sid);
                });
            });
            saveData();
        });
    };

    // Hook updateScene -> auto-update scene prompts
    const _v87PrevUpdateScene = updateScene;
    updateScene = function(sceneId, field, value) {
        _v87PrevUpdateScene(sceneId, field, value);
        let foundScene = null, foundSid = appState.currentStepId;
        for (const sid of Object.keys(appState.scenes || {})) {
            const sc = (appState.scenes[sid] || []).find(s => s.id === sceneId);
            if (sc) { foundScene = sc; foundSid = sid; break; }
        }
        if (!foundScene) return;
        if (field === 'imagePrompt' || field === 'videoPrompt') {
            foundScene._manualPromptLock = true;
            saveData();
            return;
        }
        scheduleAutoSync(() => {
            syncScenePromptsInPlace(foundScene, foundSid);
            saveData();
        });
    };

    // Clicking manual "Auto-générer" or "Tout régénérer" unlocks manual edits
    const _v87PrevAutoChar = autoGenerateCharPrompts;
    autoGenerateCharPrompts = function(langOverride = null) {
        const c = (appState.characters || []).find(ch => ch.id === appState.selectedCharId);
        if (c) c._manualPromptLock = false;
        _v87PrevAutoChar(langOverride);
    };
    const _v87PrevAutoLoc = autoGenerateLocationPrompts;
    autoGenerateLocationPrompts = function(langOverride = null) {
        const l = getActiveLocation();
        if (l) l._manualPromptLock = false;
        _v87PrevAutoLoc(langOverride);
    };
    const _v87PrevAutoScene = autoGenerateScenePrompts;
    autoGenerateScenePrompts = function(sceneId, langOverride = null) {
        for (const sid of Object.keys(appState.scenes || {})) {
            const sc = (appState.scenes[sid] || []).find(s => s.id === sceneId);
            if (sc) { sc._manualPromptLock = false; break; }
        }
        _v87PrevAutoScene(sceneId, langOverride);
    };
    const _v87PrevRegenAll = regenerateAllProjectPrompts;
    regenerateAllProjectPrompts = function() {
        (appState.characters || []).forEach(c => c._manualPromptLock = false);
        (appState.locations || []).forEach(l => l._manualPromptLock = false);
        Object.keys(appState.scenes || {}).forEach(sid => (appState.scenes[sid] || []).forEach(sc => sc._manualPromptLock = false));
        _v87PrevRegenAll();
    };

    // Hook global language, detail level & genre changes -> auto-sync unlocked prompts immediately
    const _v87PrevSetLang = setGlobalPromptLang;
    setGlobalPromptLang = function(lang) {
        _v87PrevSetLang(lang);
        scheduleAutoSync(() => autoSyncAllUnlockedPrompts(false));
    };
    const _v87PrevSetDetail = setPromptDetailLevel;
    setPromptDetailLevel = function(level, notify = true) {
        _v87PrevSetDetail(level, notify);
        scheduleAutoSync(() => autoSyncAllUnlockedPrompts(false));
    };
    const _v87PrevChangeGenre = changeProjectGenre;
    changeProjectGenre = function(newGenre) {
        _v87PrevChangeGenre(newGenre);
        scheduleAutoSync(() => autoSyncAllUnlockedPrompts(false));
    };

    // Hook global style input (#projectAiStyle)
    const _v87StyleEl = document.getElementById('projectAiStyle');
    if (_v87StyleEl) {
        _v87StyleEl.addEventListener('change', () => scheduleAutoSync(() => autoSyncAllUnlockedPrompts(true)));
    }

    // =========================================================================
    // GALERIE VISUELLE D'EXEMPLES DE PLANS & ANGLES (ILLUSTRATIONS SVG 16:9)
    // =========================================================================
    const SHOT_VISUAL_EXAMPLES = [
        {
            value: 'Extreme wide establishing shot',
            label: "Très grand plan d'ensemble",
            short: "Immense décor, silhouette minuscule — solitude ou souffle épique.",
            svg: '<svg viewBox="0 0 160 90"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="65%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0b1018"/></linearGradient></defs><rect width="160" height="90" fill="url(#g1)"/><polygon points="0,66 36,36 74,58 112,28 160,64 160,90 0,90" fill="#1e293b"/><line x1="0" y1="64" x2="160" y2="64" stroke="#38bdf8" stroke-opacity="0.35" stroke-dasharray="3 2"/><circle cx="106" cy="61" r="2.1" fill="#fde68a"/><rect x="104.8" y="63.2" width="2.4" height="5.5" rx="1" fill="#fde68a"/><line x1="53" y1="0" x2="53" y2="90" stroke="#fff" stroke-opacity="0.08"/><line x1="107" y1="0" x2="107" y2="90" stroke="#fff" stroke-opacity="0.08"/></svg>'
        },
        {
            value: 'Wide establishing shot',
            label: 'Plan large / Ensemble',
            short: "Personnage entier dans son décor — situe l'action et l'espace.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#101826"/><rect x="0" y="64" width="160" height="26" fill="#1e293b"/><rect x="14" y="22" width="24" height="42" fill="#0f172a" stroke="#334155"/><rect x="122" y="18" width="28" height="46" fill="#0f172a" stroke="#334155"/><circle cx="80" cy="40" r="5" fill="#fde68a"/><rect x="75" y="46" width="10" height="16" rx="3" fill="#d4af37"/><line x1="77" y1="62" x2="76" y2="74" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/><line x1="83" y1="62" x2="84" y2="74" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/></svg>'
        },
        {
            value: 'Medium wide shot',
            label: 'Plan moyen',
            short: "De la tête aux pieds — équilibre entre corps, gestes et décor.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#111827"/><rect x="0" y="74" width="160" height="16" fill="#1f2937"/><circle cx="80" cy="22" r="7.5" fill="#fde68a"/><path d="M68 32 Q80 28 92 32 L90 58 L70 58 Z" fill="#d4af37"/><line x1="75" y1="58" x2="73" y2="80" stroke="#d4af37" stroke-width="5" stroke-linecap="round"/><line x1="85" y1="58" x2="87" y2="80" stroke="#d4af37" stroke-width="5" stroke-linecap="round"/></svg>'
        },
        {
            value: 'Cowboy medium shot',
            label: 'Plan américain',
            short: "Coupé à mi-cuisse — idéal pour duels, posture et attitude.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#171210"/><circle cx="80" cy="22" r="9.5" fill="#fde68a"/><path d="M63 35 Q80 30 97 35 L95 72 L65 72 Z" fill="#d97706"/><rect x="66" y="72" width="11" height="18" fill="#b45309"/><rect x="83" y="72" width="11" height="18" fill="#b45309"/><line x1="0" y1="86" x2="160" y2="86" stroke="#38bdf8" stroke-dasharray="4 2" stroke-opacity="0.7"/></svg>'
        },
        {
            value: 'Medium waist shot',
            label: 'Plan taille',
            short: "Coupé à la ceinture — dialogues actifs et gestuelle des mains.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#121722"/><circle cx="80" cy="24" r="11.5" fill="#fde68a"/><path d="M58 41 Q80 34 102 41 L100 90 L60 90 Z" fill="#38bdf8" opacity="0.82"/><line x1="0" y1="87" x2="160" y2="87" stroke="#fde68a" stroke-dasharray="4 2" stroke-opacity="0.65"/></svg>'
        },
        {
            value: 'Medium close-up',
            label: 'Plan rapproché poitrine',
            short: "Épaules et visage — intimité, conversation et émotions fines.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#171320"/><circle cx="80" cy="34" r="17" fill="#fde68a"/><path d="M44 90 C48 60, 112 60, 116 90 Z" fill="#a855f7" opacity="0.78"/></svg>'
        },
        {
            value: 'Close-up portrait',
            label: 'Gros plan',
            short: "Visage plein cadre — tension dramatique et empathie directe.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#11141c"/><ellipse cx="80" cy="46" rx="28" ry="34" fill="#fde68a"/><circle cx="70" cy="40" r="3" fill="#0f172a"/><circle cx="90" cy="40" r="3" fill="#0f172a"/><path d="M71 58 Q80 63 89 58" stroke="#0f172a" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>'
        },
        {
            value: 'Extreme close-up on eyes',
            label: 'Très gros plan (regard)',
            short: "Uniquement les yeux — choc, révélation ou secret intense.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#1a1518"/><rect x="0" y="12" width="160" height="66" fill="#d6b492" opacity="0.28"/><ellipse cx="52" cy="45" rx="22" ry="12" fill="#f8fafc"/><circle cx="52" cy="45" r="7" fill="#0ea5e9"/><circle cx="52" cy="45" r="3.2" fill="#020617"/><ellipse cx="108" cy="45" rx="22" ry="12" fill="#f8fafc"/><circle cx="108" cy="45" r="7" fill="#0ea5e9"/><circle cx="108" cy="45" r="3.2" fill="#020617"/></svg>'
        },
        {
            value: 'Macro insert detail shot',
            label: 'Insert (objet / indice)',
            short: "Détail clé isolé (clé, arme, lettre) — Fusil de Tchekhov.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0e121a"/><circle cx="80" cy="45" r="28" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="64" cy="45" r="10" fill="none" stroke="#fde68a" stroke-width="4"/><line x1="74" y1="45" x2="108" y2="45" stroke="#fde68a" stroke-width="4" stroke-linecap="round"/><line x1="96" y1="45" x2="96" y2="54" stroke="#fde68a" stroke-width="3.5"/><line x1="104" y1="45" x2="104" y2="52" stroke="#fde68a" stroke-width="3.5"/></svg>'
        }
    ];

    const ANGLE_VISUAL_EXAMPLES = [
        {
            value: 'eye-level angle',
            label: 'Niveau des yeux',
            short: "Neutre, naturel et égalitaire — le spectateur est à hauteur du sujet.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0f1520"/><line x1="22" y1="42" x2="138" y2="42" stroke="#38bdf8" stroke-dasharray="4 3"/><rect x="14" y="34" width="18" height="14" rx="2" fill="#38bdf8"/><circle cx="116" cy="36" r="10" fill="#fde68a"/><rect x="106" y="48" width="20" height="28" rx="4" fill="#d4af37"/></svg>'
        },
        {
            value: 'dramatic low-angle looking up',
            label: 'Contre-plongée marquée',
            short: "Caméra basse vers le haut — puissance, héroïsme ou menace écrasante.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#14131f"/><polygon points="24,78 96,14 136,78" fill="#d4af37" opacity="0.16"/><rect x="14" y="68" width="18" height="12" rx="2" fill="#38bdf8" transform="rotate(-24 23 74)"/><line x1="34" y1="68" x2="102" y2="26" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/><circle cx="112" cy="22" r="10" fill="#fde68a"/><path d="M92 84 L102 35 L122 35 L132 84 Z" fill="#d4af37"/></svg>'
        },
        {
            value: 'slight low-angle',
            label: 'Contre-plongée légère',
            short: "Donne subtilement de la prestance sans exagérer.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#121622"/><rect x="16" y="54" width="18" height="12" rx="2" fill="#38bdf8" transform="rotate(-10 25 60)"/><line x1="36" y1="56" x2="102" y2="36" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="112" cy="30" r="10" fill="#fde68a"/><rect x="100" y="43" width="24" height="36" rx="5" fill="#d4af37"/></svg>'
        },
        {
            value: 'gentle high-angle looking down',
            label: 'Plongée douce',
            short: "Caméra au-dessus — fragilité, tristesse ou isolement.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0d1522"/><rect x="16" y="14" width="18" height="12" rx="2" fill="#38bdf8" transform="rotate(24 25 20)"/><line x1="34" y1="24" x2="102" y2="60" stroke="#38bdf8" stroke-width="2" stroke-dasharray="3 2"/><circle cx="112" cy="56" r="7" fill="#93c5fd"/><rect x="105" y="64" width="14" height="18" rx="3" fill="#3b82f6"/></svg>'
        },
        {
            value: "top-down bird's-eye view",
            label: 'Zénithal (vue du dessus)',
            short: "À la verticale 90° — effet carte, destin ou surveillance.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0b111c"/><circle cx="80" cy="45" r="32" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-dasharray="3 3"/><ellipse cx="80" cy="45" rx="18" ry="8" fill="#64748b"/><circle cx="80" cy="45" r="9" fill="#fde68a"/></svg>'
        },
        {
            value: 'tilted dutch angle',
            label: 'Plan cassé (Dutch)',
            short: "Horizon incliné — malaise, folie, paranoïa ou danger imminent.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#170f14"/><g transform="rotate(-13 80 45)"><line x1="-10" y1="62" x2="170" y2="62" stroke="#ef4444" stroke-width="1.8"/><circle cx="80" cy="34" r="11" fill="#fca5a5"/><rect x="67" y="47" width="26" height="34" rx="5" fill="#ef4444" opacity="0.75"/></g></svg>'
        },
        {
            value: 'over-the-shoulder framing',
            label: "Par-dessus l'épaule (OTS)",
            short: "Place le spectateur dans le dialogue face à l'interlocuteur.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#111622"/><path d="M0 90 C4 48, 48 48, 56 90 Z" fill="#020617"/><circle cx="24" cy="40" r="16" fill="#020617"/><circle cx="108" cy="34" r="12" fill="#fde68a"/><path d="M88 84 C91 56, 125 56, 128 84 Z" fill="#d4af37"/></svg>'
        },
        {
            value: 'first-person POV shot',
            label: 'Vue subjective (POV)',
            short: "À travers les yeux du personnage — immersion totale.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0d131d"/><rect x="8" y="8" width="144" height="74" rx="14" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-opacity="0.5"/><circle cx="80" cy="40" r="9" fill="#fde68a"/><path d="M66 74 C68 54, 92 54, 94 74 Z" fill="#64748b"/><path d="M22 90 L44 68" stroke="#fde68a" stroke-width="7" stroke-linecap="round"/><path d="M138 90 L116 68" stroke="#fde68a" stroke-width="7" stroke-linecap="round"/></svg>'
        }
    ];

    let psShotGalleryTab = 'shots';
    let coachShotGalleryTab = 'shots';

    function renderPsShotLivePreview() {
        const box = document.getElementById('psShotLivePreview');
        if (!box) return;
        const shotVal = document.getElementById('psShotType')?.value || 'Medium wide shot';
        const angleVal = document.getElementById('psAngle')?.value || 'eye-level angle';
        const lensEl = document.getElementById('psLens');
        const lensTxt = lensEl && lensEl.selectedIndex >= 0 ? lensEl.options[lensEl.selectedIndex].text.split('—')[0].trim() : '35 mm';

        const shotObj = SHOT_VISUAL_EXAMPLES.find(s => s.value === shotVal) || SHOT_VISUAL_EXAMPLES[2];
        const angleObj = ANGLE_VISUAL_EXAMPLES.find(a => a.value === angleVal) || ANGLE_VISUAL_EXAMPLES[0];

        box.innerHTML = `
            <div class="shot-live-svg">${shotObj.svg}</div>
            <div style="min-width:0;">
                <div style="font-size:0.82rem; font-weight:800; color:#fde68a;">🎞️ ${escapeHtml(shotObj.label)}</div>
                <div style="font-size:0.74rem; color:#67e8f9; margin-top:2px;">📐 ${escapeHtml(angleObj.label)} • 📷 ${escapeHtml(lensTxt)}</div>
                <div style="font-size:0.72rem; color:var(--text-muted); margin-top:4px; line-height:1.35;">
                    ${escapeHtml(shotObj.short)}<br><em>${escapeHtml(angleObj.short)}</em>
                </div>
            </div>
        `;
    }

    function togglePsShotGallery() {
        const panel = document.getElementById('psShotGalleryPanel');
        if (!panel) return;
        const open = panel.classList.toggle('hidden') === false;
        if (open) renderPsShotGalleryGrid();
    }

    function setPsShotGalleryTab(tab) {
        psShotGalleryTab = (tab === 'angles') ? 'angles' : 'shots';
        document.getElementById('psGalTab_shots')?.classList.toggle('active', psShotGalleryTab === 'shots');
        document.getElementById('psGalTab_angles')?.classList.toggle('active', psShotGalleryTab === 'angles');
        renderPsShotGalleryGrid();
    }

    function renderPsShotGalleryGrid() {
        const grid = document.getElementById('psShotGalleryGrid');
        if (!grid) return;
        const isShots = psShotGalleryTab === 'shots';
        const items = isShots ? SHOT_VISUAL_EXAMPLES : ANGLE_VISUAL_EXAMPLES;
        const currentVal = document.getElementById(isShots ? 'psShotType' : 'psAngle')?.value || '';

        grid.innerHTML = items.map(it => `
            <button type="button" class="shot-thumb-card ${it.value === currentVal ? 'active' : ''}" onclick="selectVisualShotInStudio('${isShots ? 'shot' : 'angle'}', '${it.value.replace(/'/g, "\\'")}')">
                <div class="shot-thumb-svg">${it.svg}</div>
                <div class="shot-thumb-name">${escapeHtml(it.label)}</div>
                <div class="shot-thumb-desc">${escapeHtml(it.short)}</div>
            </button>
        `).join('');
    }

    function selectVisualShotInStudio(kind, val) {
        const sel = document.getElementById(kind === 'shot' ? 'psShotType' : 'psAngle');
        if (sel) sel.value = val;
        psActiveEmotionId = '';
        if (typeof psRenderEmotionStrip === 'function') psRenderEmotionStrip();
        renderPsShotLivePreview();
        renderPsShotGalleryGrid();
        generateStudioPrompts();
    }

    // Coach drawer camera sub-tabs (Par Émotion vs Exemples visuels de plans)
    function setCoachCameraSubTab(tab) {
        const isGal = tab === 'gallery';
        document.getElementById('camSubBtn_emotion')?.classList.toggle('active', !isGal);
        document.getElementById('camSubBtn_gallery')?.classList.toggle('active', isGal);
        document.getElementById('camSubPanel_emotion')?.classList.toggle('hidden', isGal);
        document.getElementById('camSubPanel_gallery')?.classList.toggle('hidden', !isGal);
        if (isGal) renderCoachShotGalleryGrid();
    }

    function setCoachShotGalleryTab(tab) {
        coachShotGalleryTab = (tab === 'angles') ? 'angles' : 'shots';
        document.getElementById('coachGalTab_shots')?.classList.toggle('active', coachShotGalleryTab === 'shots');
        document.getElementById('coachGalTab_angles')?.classList.toggle('active', coachShotGalleryTab === 'angles');
        renderCoachShotGalleryGrid();
    }

    function renderCoachShotGalleryGrid() {
        const grid = document.getElementById('coachShotGalleryGrid');
        if (!grid) return;
        const isShots = coachShotGalleryTab === 'shots';
        const items = isShots ? SHOT_VISUAL_EXAMPLES : ANGLE_VISUAL_EXAMPLES;
        grid.innerHTML = items.map(it => `
            <button type="button" class="shot-thumb-card" onclick="openStudioWithVisualShot('${isShots ? 'shot' : 'angle'}', '${it.value.replace(/'/g, "\\'")}')">
                <div class="shot-thumb-svg">${it.svg}</div>
                <div class="shot-thumb-name">${escapeHtml(it.label)}</div>
                <div class="shot-thumb-desc">${escapeHtml(it.short)}</div>
            </button>
        `).join('');
    }

    function openStudioWithVisualShot(kind, val) {
        if (typeof closeCoachDrawer === 'function') closeCoachDrawer();
        openPromptStudioModal('scene');
        setTimeout(() => {
            selectVisualShotInStudio(kind, val);
            showToast(`🎞️ Exemple de plan appliqué dans le Studio Prompts !`);
        }, 60);
    }

    // Keep live preview synced whenever generateStudioPrompts runs
    const _v87PrevGenStudio = generateStudioPrompts;
    generateStudioPrompts = function() {
        _v87PrevGenStudio();
        renderPsShotLivePreview();
        const galPanel = document.getElementById('psShotGalleryPanel');
        if (galPanel && !galPanel.classList.contains('hidden')) {
            renderPsShotGalleryGrid();
        }
    };

    // Init UI state on load
    setTimeout(() => {
        updateAutoPromptSyncUI();
        renderPsShotLivePreview();
    }, 150);


    // =========================================================================
    // V87.1 : EXEMPLES VISUELS DES 9 MOUVEMENTS DE CAMÉRA (STUDIO + COACH)
    // =========================================================================
    const MOTION_VISUAL_EXAMPLES = [
        {
            value: 'Slow cinematic dolly-in camera movement',
            label: 'Travelling avant lent',
            short: "La caméra s'approche doucement — monte la tension ou l'émotion.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0d1320"/><circle cx="118" cy="40" r="10" fill="#fde68a"/><rect x="108" y="52" width="20" height="24" rx="4" fill="#d4af37"/><rect x="14" y="38" width="20" height="14" rx="2" fill="#38bdf8"/><line x1="40" y1="45" x2="92" y2="45" stroke="#38bdf8" stroke-width="2.5"/><polygon points="98,45 88,39 88,51" fill="#38bdf8"/></svg>'
        },
        {
            value: 'Gentle slow pull-back revealing the vast environment',
            label: 'Travelling arrière lent',
            short: "La caméra recule — dévoile le décor et accentue la solitude.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0d1320"/><circle cx="122" cy="42" r="8" fill="#fde68a"/><rect x="114" y="51" width="16" height="22" rx="3" fill="#d4af37"/><rect x="74" y="38" width="20" height="14" rx="2" fill="#38bdf8"/><line x1="68" y1="45" x2="22" y2="45" stroke="#38bdf8" stroke-width="2.5"/><polygon points="16,45 26,39 26,51" fill="#38bdf8"/></svg>'
        },
        {
            value: 'Smooth lateral tracking shot following the subject',
            label: 'Travelling latéral / Suivi',
            short: "Accompagne le personnage en marche — fluidité et immersion.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0f1724"/><line x1="14" y1="74" x2="146" y2="74" stroke="#64748b" stroke-width="2" stroke-dasharray="5 3"/><circle cx="80" cy="30" r="9" fill="#fde68a"/><rect x="71" y="40" width="18" height="24" rx="4" fill="#d4af37"/><rect x="28" y="64" width="18" height="10" rx="2" fill="#38bdf8"/><line x1="52" y1="69" x2="122" y2="69" stroke="#38bdf8" stroke-width="2.4"/><polygon points="128,69 118,64 118,74" fill="#38bdf8"/></svg>'
        },
        {
            value: 'Subtle handheld camera movement for raw realism',
            label: 'Caméra épaule nerveuse',
            short: "Légères secousses organiques — urgence, peur ou réalisme brut.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#171016"/><path d="M14,50 L30,36 L44,54 L60,34 L76,52 L92,38 L108,50" fill="none" stroke="#f87171" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="128" cy="38" r="10" fill="#fca5a5"/><rect x="118" y="50" width="20" height="24" rx="4" fill="#ef4444" opacity="0.8"/></svg>'
        },
        {
            value: 'Static tripod shot with subtle environmental motion',
            label: 'Plan fixe atmosphérique',
            short: "Caméra immobile sur trépied — calme, poids dramatique ou malaise.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0d141c"/><rect x="22" y="14" width="116" height="62" rx="4" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4 3"/><circle cx="80" cy="38" r="9" fill="#fde68a"/><rect x="71" y="49" width="18" height="22" rx="4" fill="#d4af37"/><circle cx="34" cy="24" r="3" fill="#10b981"/></svg>'
        },
        {
            value: 'Slow panoramic pan across the scene',
            label: 'Panoramique ample',
            short: "Rotation horizontale sur axe — balaye un paysage ou relie deux sujets.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#0f1622"/><path d="M26,34 Q80,14 134,34" fill="none" stroke="#38bdf8" stroke-width="2.4"/><polygon points="138,36 128,28 126,38" fill="#38bdf8"/><polygon points="22,36 32,28 34,38" fill="#38bdf8"/><rect x="70" y="52" width="20" height="14" rx="2" fill="#d4af37"/><line x1="80" y1="66" x2="72" y2="82" stroke="#94a3b8" stroke-width="2"/><line x1="80" y1="66" x2="88" y2="82" stroke="#94a3b8" stroke-width="2"/></svg>'
        },
        {
            value: 'Sweeping crane shot rising upward',
            label: 'Grue ascendante épique',
            short: "La caméra s'élève dans les airs — souffle épique, fin de scène grandiose.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#101524"/><path d="M26,74 Q54,68 78,24" fill="none" stroke="#38bdf8" stroke-width="2.6"/><polygon points="81,18 71,24 81,29" fill="#38bdf8"/><rect x="16" y="66" width="18" height="12" rx="2" fill="#38bdf8" opacity="0.5"/><rect x="74" y="12" width="18" height="12" rx="2" fill="#38bdf8"/><circle cx="122" cy="54" r="7" fill="#fde68a"/><rect x="116" y="62" width="12" height="16" rx="3" fill="#d4af37"/></svg>'
        },
        {
            value: 'Slow 180-degree orbital arc around the subject',
            label: 'Orbite lente autour du sujet',
            short: "La caméra tourne autour du personnage — héroïsme ou moment suspendu.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#131222"/><ellipse cx="80" cy="52" rx="52" ry="20" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 3"/><polygon points="132,52 124,46 124,58" fill="#38bdf8"/><circle cx="80" cy="34" r="9" fill="#fde68a"/><rect x="71" y="45" width="18" height="22" rx="4" fill="#d4af37"/><rect x="20" y="46" width="16" height="11" rx="2" fill="#38bdf8"/></svg>'
        },
        {
            value: 'Cinematic dolly zoom vertigo effect',
            label: 'Dolly Zoom (Vertigo)',
            short: "Recul + zoom simultané — choc psychologique et vertige immédiat.",
            svg: '<svg viewBox="0 0 160 90"><rect width="160" height="90" fill="#18101c"/><rect x="14" y="10" width="132" height="70" fill="none" stroke="#a855f7" stroke-opacity="0.4" stroke-width="1.5"/><rect x="30" y="18" width="100" height="54" fill="none" stroke="#a855f7" stroke-opacity="0.7" stroke-width="1.5"/><circle cx="80" cy="38" r="10" fill="#fde68a"/><rect x="70" y="50" width="20" height="22" rx="4" fill="#d4af37"/><polygon points="44,45 54,40 54,50" fill="#38bdf8"/><polygon points="116,45 106,40 106,50" fill="#38bdf8"/></svg>'
        }
    ];

    // Enhance live preview to include active camera motion
    renderPsShotLivePreview = function() {
        const box = document.getElementById('psShotLivePreview');
        if (!box) return;
        const shotVal = document.getElementById('psShotType')?.value || 'Medium wide shot';
        const angleVal = document.getElementById('psAngle')?.value || 'eye-level angle';
        const motionVal = document.getElementById('psCameraMotion')?.value || 'Slow cinematic dolly-in camera movement';
        const lensEl = document.getElementById('psLens');
        const lensTxt = lensEl && lensEl.selectedIndex >= 0 ? lensEl.options[lensEl.selectedIndex].text.split('—')[0].trim() : '35 mm';

        const shotObj = SHOT_VISUAL_EXAMPLES.find(s => s.value === shotVal) || SHOT_VISUAL_EXAMPLES[2];
        const angleObj = ANGLE_VISUAL_EXAMPLES.find(a => a.value === angleVal) || ANGLE_VISUAL_EXAMPLES[0];
        const motionObj = MOTION_VISUAL_EXAMPLES.find(m => m.value === motionVal) || MOTION_VISUAL_EXAMPLES[0];
        const previewSvg = (psShotGalleryTab === 'motions')
            ? motionObj.svg
            : (psShotGalleryTab === 'angles' ? angleObj.svg : shotObj.svg);

        box.innerHTML = `
            <div class="shot-live-svg">${previewSvg}</div>
            <div style="min-width:0;">
                <div style="font-size:0.82rem; font-weight:800; color:#fde68a;">🎞️ ${escapeHtml(shotObj.label)}</div>
                <div style="font-size:0.73rem; color:#67e8f9; margin-top:2px;">📐 ${escapeHtml(angleObj.label)} • 📷 ${escapeHtml(lensTxt)}</div>
                <div style="font-size:0.73rem; color:#d8b4fe; margin-top:2px;">🎬 ${escapeHtml(motionObj.label)}</div>
                <div style="font-size:0.7rem; color:var(--text-muted); margin-top:3px; line-height:1.3;">
                    ${escapeHtml(psShotGalleryTab === 'motions' ? motionObj.short : (psShotGalleryTab === 'angles' ? angleObj.short : shotObj.short))}
                </div>
            </div>
        `;
    };

    setPsShotGalleryTab = function(tab) {
        psShotGalleryTab = ['shots', 'angles', 'motions'].includes(tab) ? tab : 'shots';
        document.getElementById('psGalTab_shots')?.classList.toggle('active', psShotGalleryTab === 'shots');
        document.getElementById('psGalTab_angles')?.classList.toggle('active', psShotGalleryTab === 'angles');
        document.getElementById('psGalTab_motions')?.classList.toggle('active', psShotGalleryTab === 'motions');
        renderPsShotLivePreview();
        renderPsShotGalleryGrid();
    };

    renderPsShotGalleryGrid = function() {
        const grid = document.getElementById('psShotGalleryGrid');
        if (!grid) return;
        const kind = psShotGalleryTab === 'angles' ? 'angle' : (psShotGalleryTab === 'motions' ? 'motion' : 'shot');
        const items = kind === 'angle' ? ANGLE_VISUAL_EXAMPLES : (kind === 'motion' ? MOTION_VISUAL_EXAMPLES : SHOT_VISUAL_EXAMPLES);
        const selId = kind === 'angle' ? 'psAngle' : (kind === 'motion' ? 'psCameraMotion' : 'psShotType');
        const currentVal = document.getElementById(selId)?.value || '';

        grid.innerHTML = items.map(it => `
            <button type="button" class="shot-thumb-card ${it.value === currentVal ? 'active' : ''}" onclick="selectVisualShotInStudio('${kind}', '${it.value.replace(/'/g, "\\'")}')">
                <div class="shot-thumb-svg">${it.svg}</div>
                <div class="shot-thumb-name">${escapeHtml(it.label)}</div>
                <div class="shot-thumb-desc">${escapeHtml(it.short)}</div>
            </button>
        `).join('');
    };

    selectVisualShotInStudio = function(kind, val) {
        const selId = kind === 'angle' ? 'psAngle' : (kind === 'motion' ? 'psCameraMotion' : 'psShotType');
        const sel = document.getElementById(selId);
        if (sel) sel.value = val;
        psActiveEmotionId = '';
        if (typeof psRenderEmotionStrip === 'function') psRenderEmotionStrip();
        renderPsShotLivePreview();
        renderPsShotGalleryGrid();
        generateStudioPrompts();
    };

    setCoachShotGalleryTab = function(tab) {
        coachShotGalleryTab = ['shots', 'angles', 'motions'].includes(tab) ? tab : 'shots';
        document.getElementById('coachGalTab_shots')?.classList.toggle('active', coachShotGalleryTab === 'shots');
        document.getElementById('coachGalTab_angles')?.classList.toggle('active', coachShotGalleryTab === 'angles');
        document.getElementById('coachGalTab_motions')?.classList.toggle('active', coachShotGalleryTab === 'motions');
        renderCoachShotGalleryGrid();
    };

    renderCoachShotGalleryGrid = function() {
        const grid = document.getElementById('coachShotGalleryGrid');
        if (!grid) return;
        const kind = coachShotGalleryTab === 'angles' ? 'angle' : (coachShotGalleryTab === 'motions' ? 'motion' : 'shot');
        const items = kind === 'angle' ? ANGLE_VISUAL_EXAMPLES : (kind === 'motion' ? MOTION_VISUAL_EXAMPLES : SHOT_VISUAL_EXAMPLES);
        grid.innerHTML = items.map(it => `
            <button type="button" class="shot-thumb-card" onclick="openStudioWithVisualShot('${kind}', '${it.value.replace(/'/g, "\\'")}')">
                <div class="shot-thumb-svg">${it.svg}</div>
                <div class="shot-thumb-name">${escapeHtml(it.label)}</div>
                <div class="shot-thumb-desc">${escapeHtml(it.short)}</div>
            </button>
        `).join('');
    };


    // =========================================================================
    // V88 : MASQUES DE CADRAGE CINÉMA (2.39:1, 1.85:1, 4:3, 9:16, 1:1)
    // =========================================================================
    const S3D_ASPECT_RATIOS = {
        '16:9':   { ratio: 16 / 9,  label: '16:9 Standard' },
        '2.39:1': { ratio: 2.39,    label: '2.39:1 Cinémascope' },
        '1.85:1': { ratio: 1.85,    label: '1.85:1 Cinéma Flat' },
        '4:3':    { ratio: 4 / 3,   label: '4:3 Rétro / A24' },
        '9:16':   { ratio: 9 / 16,  label: '9:16 Vertical / Shorts' },
        '1:1':    { ratio: 1,       label: '1:1 Carré' }
    };

    function getShot3DAspectMask() {
        const val = document.getElementById('s3dAspectMaskSelect')?.value
            || (appState && appState.s3dAspectMask)
            || '16:9';
        return S3D_ASPECT_RATIOS[val] ? val : '16:9';
    }

    function computeMaskInsets(ratioKey) {
        const base = 16 / 9;
        const target = (S3D_ASPECT_RATIOS[ratioKey] || S3D_ASPECT_RATIOS['16:9']).ratio;
        if (Math.abs(target - base) < 0.01) {
            return { topPct: 0, sidePct: 0 };
        }
        if (target > base) {
            // Wider than 16:9 -> letterbox (top & bottom black bars)
            const visibleH = base / target;
            const barPct = ((1 - visibleH) / 2) * 100;
            return { topPct: barPct, sidePct: 0 };
        } else {
            // Narrower than 16:9 -> pillarbox (left & right black bars)
            const visibleW = target / base;
            const barPct = ((1 - visibleW) / 2) * 100;
            return { topPct: 0, sidePct: barPct };
        }
    }

    function renderShot3DAspectMaskOverlays() {
        const key = getShot3DAspectMask();
        const info = S3D_ASPECT_RATIOS[key] || S3D_ASPECT_RATIOS['16:9'];
        const { topPct, sidePct } = computeMaskInsets(key);
        const layers = [document.getElementById('s3dMask3D'), document.getElementById('s3dMaskStill')];

        layers.forEach(layer => {
            if (!layer) return;
            if (topPct === 0 && sidePct === 0) {
                layer.innerHTML = '';
                return;
            }
            const bars = topPct > 0
                ? `<div class="s3d-mask-bar top" style="height:${topPct.toFixed(2)}%;"></div>
                   <div class="s3d-mask-bar bottom" style="height:${topPct.toFixed(2)}%;"></div>`
                : `<div class="s3d-mask-bar left" style="width:${sidePct.toFixed(2)}%;"></div>
                   <div class="s3d-mask-bar right" style="width:${sidePct.toFixed(2)}%;"></div>`;
            layer.innerHTML = `
                ${bars}
                <div class="s3d-mask-frame" style="top:${topPct.toFixed(2)}%; bottom:${topPct.toFixed(2)}%; left:${sidePct.toFixed(2)}%; right:${sidePct.toFixed(2)}%;">
                    <span class="s3d-mask-tag">${escapeHtml(info.label)}</span>
                </div>
            `;
        });
    }

    function setShot3DAspectMask(ratioKey, notify = true) {
        const clean = S3D_ASPECT_RATIOS[ratioKey] ? ratioKey : '16:9';
        appState.s3dAspectMask = clean;
        const sel = document.getElementById('s3dAspectMaskSelect');
        if (sel && sel.value !== clean) sel.value = clean;
        renderShot3DAspectMaskOverlays();
        if (typeof saveData === 'function') saveData();
        if (notify) {
            showToast(`📐 Masque de cadrage : ${S3D_ASPECT_RATIOS[clean].label}`);
        }
    }

    // Burn active cinema letterbox / pillarbox bars into captured 3D frames
    const _v88OrigRenderShot3DDataURL = renderShot3DDataURL;
    renderShot3DDataURL = function(mime = 'image/jpeg', quality = 0.90) {
        const baseUrl = _v88OrigRenderShot3DDataURL(mime, quality);
        const key = getShot3DAspectMask();
        if (!baseUrl || key === '16:9') return baseUrl;
        const { topPct, sidePct } = computeMaskInsets(key);
        if (topPct === 0 && sidePct === 0) return baseUrl;

        // Draw synchronously onto a 1280x720 canvas using the already-rendered WebGL/Canvas3D
        const out = document.createElement('canvas');
        out.width = 1280; out.height = 720;
        const ctx = out.getContext('2d');
        const mode = document.getElementById('s3dLight')?.value || 'noir';
        if (s3d.mode === 'webgl' && s3d.renderer) {
            if (mode === 'bw1942') ctx.filter = 'grayscale(100%) contrast(1.22)';
            ctx.drawImage(s3d.renderer.domElement, 0, 0, 1280, 720);
            ctx.filter = 'none';
        } else {
            return baseUrl;
        }
        ctx.fillStyle = '#04060a';
        if (topPct > 0) {
            const barH = Math.round((topPct / 100) * 720);
            ctx.fillRect(0, 0, 1280, barH);
            ctx.fillRect(0, 720 - barH, 1280, barH);
        } else if (sidePct > 0) {
            const barW = Math.round((sidePct / 100) * 1280);
            ctx.fillRect(0, 0, barW, 720);
            ctx.fillRect(1280 - barW, 0, barW, 720);
        }
        return out.toDataURL(mime, quality);
    };

    // Restore saved ratio when opening Studio 3D
    const _v88OrigOpenShot3D = openShot3DStudio;
    openShot3DStudio = function(...args) {
        _v88OrigOpenShot3D.apply(this, args);
        const saved = (appState && appState.s3dAspectMask) || '16:9';
        setShot3DAspectMask(saved, false);
    };

    setTimeout(() => {
        const saved = (appState && appState.s3dAspectMask) || '16:9';
        setShot3DAspectMask(saved, false);
    }, 180);


    // =========================================================================
    // V89 : FERMETURE PROPRE DU HUB STUDIOS (CLIC EXTÉRIEUR / ÉCHAP)
    // =========================================================================
    document.addEventListener('click', (e) => {
        const drawer = document.getElementById('headerActionsDrawer');
        const btn = document.getElementById('mobileToolsBtn');
        if (!drawer || !btn || !drawer.classList.contains('mobile-open')) return;
        if (drawer.contains(e.target) || btn.contains(e.target)) return;
        drawer.classList.remove('mobile-open');
        btn.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = '🎬 Studios ▾';
    });


