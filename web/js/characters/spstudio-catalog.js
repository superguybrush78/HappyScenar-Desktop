// HappyScenar — characters/spstudio-catalog.js : catalogues SP-Studio — catégories, items & préréglages d'expression (ex-04 §3a)
    // =========================================================================
    // V34 : CRÉATEUR DE PERSONNAGE MODÈLE SP-STUDIO (CALQUES SVG + COULEURS)
    // =========================================================================
    

    let spState = { ...SP_DEFAULT_STATE };
    let spActiveCategory = 'hair';

    const SP_CATEGORIES = [
        { id: 'body',     label: 'Corps & Peau',    icon: '🧍', colorKey: 'skinColor',    colorLabel: 'Teinte de peau',              swatches: ['#fde2c8', '#f6cfa6', '#e8be96', '#d49d6e', '#b57849', '#8c5332', '#5c341d', '#cbd5e1', '#86efac', '#93c5fd'] },
        { id: 'eyes',     label: 'Yeux',            icon: '👀', colorKey: 'eyeColor',     colorLabel: 'Couleur des yeux / pupilles', swatches: ['#0f172a', '#451a03', '#78350f', '#1e3a8a', '#0369a1', '#065f46', '#10b981', '#f59e0b', '#94a3b8', '#06b6d4', '#ef4444', '#a855f7'] },
        { id: 'eyebrows', label: 'Sourcils',        icon: '🤨', colorKey: 'hairColor',    colorLabel: 'Couleur des sourcils',        swatches: ['#14161a', '#3b2416', '#7c4a26', '#d9a441', '#c2410c', '#e2e8f0', '#ec4899', '#8b5cf6'] },
        { id: 'mouth',    label: 'Bouche',          icon: '👄', colorKey: null },
        { id: 'hair',     label: 'Cheveux',         icon: '💇', colorKey: 'hairColor',    colorLabel: 'Couleur des cheveux',         swatches: ['#14161a', '#3b2416', '#7c4a26', '#b45309', '#d9a441', '#c2410c', '#991b1b', '#e2e8f0', '#94a3b8', '#ec4899', '#8b5cf6', '#0ea5e9', '#10b981'] },
        { id: 'facial',   label: 'Barbe & Visage',  icon: '🧔', colorKey: 'hairColor',    colorLabel: 'Couleur pilosité',            swatches: ['#14161a', '#3b2416', '#7c4a26', '#d9a441', '#c2410c', '#e2e8f0', '#94a3b8'] },
        { id: 'glasses',  label: 'Lunettes & Masq.',icon: '👓', colorKey: 'outfitAccent', colorLabel: 'Couleur monture / accent',    swatches: ['#111827', '#d4af37', '#ef4444', '#38bdf8', '#f8fafc', '#a855f7', '#10b981', '#f59e0b'] },
        { id: 'hat',      label: 'Chapeau & Coiffe',icon: '🎩', colorKey: 'hatColor',     colorLabel: 'Couleur de la coiffe',        swatches: ['#1e293b', '#78350f', '#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#ec4899', '#f8fafc', '#0f172a'] },
        { id: 'outfit',   label: 'Tenue',           icon: '👕', colorKey: 'outfitColor',  colorLabel: 'Couleur principale tenue',    swatches: ['#1e293b', '#0f172a', '#e11d48', '#2563eb', '#059669', '#d97706', '#7c3aed', '#0891b2', '#78350f', '#f472b6', '#f8fafc', '#4d7c0f'] },
        { id: 'neck',     label: 'Cou & Détails',   icon: '🧣', colorKey: 'outfitAccent', colorLabel: 'Couleur accessoire / accent', swatches: ['#fbbf24', '#ef4444', '#38bdf8', '#10b981', '#a855f7', '#f8fafc', '#1e293b', '#f97316', '#ec4899'] },
        { id: 'prop',     label: 'Objet en main',   icon: '🗡️', colorKey: 'outfitAccent', colorLabel: 'Couleur d\'accent objet',     swatches: ['#fbbf24', '#ef4444', '#38bdf8', '#10b981', '#a855f7', '#f8fafc', '#94a3b8', '#f97316'] },
        { id: 'aura',     label: 'Ambiance & Effet',icon: '✨', colorKey: 'outfitAccent', colorLabel: 'Couleur de l\'effet',         swatches: ['#38bdf8', '#fbbf24', '#a855f7', '#ef4444', '#10b981', '#ec4899', '#f8fafc'] },
        { id: 'bg',       label: 'Décor',           icon: '🌄', colorKey: 'bgColor',      colorLabel: 'Teinte du décor',             swatches: ['#38bdf8', '#1e293b', '#0f172a', '#065f46', '#b45309', '#4c1d95', '#831843', '#334155', '#f59e0b', '#0c4a6e'] }
    ];

    const SP_ITEMS = {
        body: [
            { id: 'standard', label: 'Classique' },
            { id: 'slim',     label: 'Élancé' },
            { id: 'athletic', label: 'Athlétique' },
            { id: 'broad',    label: 'Robuste' },
            { id: 'elder',    label: 'Âgé / Sage' },
            { id: 'kid',      label: 'Enfant' }
        ],
        eyes: [
            { id: 'normal',     label: 'Classiques' },
            { id: 'determined', label: 'Déterminés' },
            { id: 'happy',      label: 'Joyeux' },
            { id: 'serious',    label: 'Sérieux' },
            { id: 'angry',      label: 'En colère' },
            { id: 'sad',        label: 'Tristes / Émus' },
            { id: 'skeptic',    label: 'Sceptiques' },
            { id: 'tired',      label: 'Fatigués' },
            { id: 'wink',       label: 'Clin d\'œil' },
            { id: 'wide',       label: 'Surpris' },
            { id: 'closed',     label: 'Fermés (Zen)' },
            { id: 'cyber',      label: 'Cyber' }
        ],
        eyebrows: [
            { id: 'natural',   label: 'Naturels' },
            { id: 'none',      label: 'Aucun' },
            { id: 'angry',     label: 'Froncés' },
            { id: 'worried',   label: 'Inquiets' },
            { id: 'raised',    label: 'Haussés' },
            { id: 'thick',     label: 'Épais' },
            { id: 'skeptic',   label: 'Asymétriques' }
        ],
        mouth: [
            { id: 'smile',     label: 'Sourire' },
            { id: 'neutral',   label: 'Neutre' },
            { id: 'shy',       label: 'Sourire timide' },
            { id: 'laugh',     label: 'Grand rire' },
            { id: 'smirk',     label: 'En coin' },
            { id: 'surprised', label: 'Surpris' },
            { id: 'frown',     label: 'Contrarié' },
            { id: 'pout',      label: 'Moue' },
            { id: 'shout',     label: 'Cri / Colère' },
            { id: 'grit',      label: 'Dents serrées' },
            { id: 'whistle',   label: 'Sifflement' }
        ],
        hair: [
            { id: 'none',      label: 'Chauve' },
            { id: 'short',     label: 'Courts' },
            { id: 'spiky',     label: 'Ébouriffés' },
            { id: 'undercut',  label: 'Undercut' },
            { id: 'slick',     label: 'Gominés / Rétro' },
            { id: 'fringe',    label: 'Mèche' },
            { id: 'wavy',      label: 'Ondulés' },
            { id: 'bob',       label: 'Carré' },
            { id: 'long',      label: 'Longs' },
            { id: 'ponytail',  label: 'Queue de cheval' },
            { id: 'bun',       label: 'Chignon' },
            { id: 'pigtails',  label: 'Couettes' },
            { id: 'curly',     label: 'Afro / Bouclés' },
            { id: 'dreads',    label: 'Tresses / Dreads' },
            { id: 'mohawk',    label: 'Crête Punk' },
            { id: 'sage',      label: 'Cheveux de sage' }
        ],
        facial: [
            { id: 'none',      label: 'Aucun' },
            { id: 'stubble',   label: 'Barbe 3j' },
            { id: 'goatee',    label: 'Bouc' },
            { id: 'fullbeard', label: 'Grande barbe' },
            { id: 'longbeard', label: 'Barbe de sage' },
            { id: 'mustache',  label: 'Moustache' },
            { id: 'freckles',  label: 'Taches rouss.' },
            { id: 'scar',      label: 'Cicatrice' },
            { id: 'bandaid',   label: 'Pansement' },
            { id: 'blush',     label: 'Joues roses' },
            { id: 'makeup',    label: 'Fard sombre' },
            { id: 'earrings',  label: 'Boucles oreilles' },
            { id: 'tattoo',    label: 'Tatouage' }
        ],
        glasses: [
            { id: 'none',       label: 'Aucune' },
            { id: 'round',      label: 'Rondes' },
            { id: 'square',     label: 'Carrées' },
            { id: 'aviator',    label: 'Aviateur' },
            { id: 'sunglasses', label: 'Soleil' },
            { id: 'monocle',    label: 'Monocle' },
            { id: 'eyepatch',   label: 'Bandeau' },
            { id: 'heromask',   label: 'Masque Héros' },
            { id: 'cybermask',  label: 'Masque Cyber' },
            { id: 'visor',      label: 'Visière SF' }
        ],
        hat: [
            { id: 'none',      label: 'Aucun' },
            { id: 'beanie',    label: 'Bonnet' },
            { id: 'cap',       label: 'Casquette' },
            { id: 'fedora',    label: 'Fedora Noir' },
            { id: 'cowboy',    label: 'Cowboy' },
            { id: 'tophat',    label: 'Haut-de-forme' },
            { id: 'beret',     label: 'Béret' },
            { id: 'headband',  label: 'Bandeau front' },
            { id: 'hood',      label: 'Capuche' },
            { id: 'wizard',    label: 'Sorcier' },
            { id: 'crown',     label: 'Couronne' },
            { id: 'tiara',     label: 'Diadème' },
            { id: 'knight',    label: 'Casque Médiéval' },
            { id: 'helmet',    label: 'Casque SF' }
        ],
        outfit: [
            { id: 'hoodie',     label: 'Sweat' },
            { id: 'tshirt',     label: 'T-Shirt' },
            { id: 'turtleneck', label: 'Col roulé' },
            { id: 'jacket',     label: 'Blouson' },
            { id: 'western',    label: 'Western / Cuir' },
            { id: 'suit',       label: 'Costume' },
            { id: 'trench',     label: 'Manteau Noir' },
            { id: 'labcoat',    label: 'Blouse Sci./Méd.' },
            { id: 'uniform',    label: 'Uniforme / Pilote' },
            { id: 'scifi',      label: 'Combi SF' },
            { id: 'armor',      label: 'Armure Médiévale' },
            { id: 'mage',       label: 'Robe de Mage' },
            { id: 'kimono',     label: 'Kimono' },
            { id: 'cape',       label: 'Cape Héros' },
            { id: 'dress',      label: 'Robe / Tunique' },
            { id: 'gala',       label: 'Tenue de Soirée' }
        ],
        neck: [
            { id: 'none',      label: 'Aucun' },
            { id: 'scarf',     label: 'Écharpe' },
            { id: 'bandana',   label: 'Bandana' },
            { id: 'tie',       label: 'Cravate' },
            { id: 'bowtie',    label: 'Nœud papillon' },
            { id: 'pendant',   label: 'Collier / Gemme' },
            { id: 'choker',    label: 'Tour de cou' },
            { id: 'medal',     label: 'Médaille / Badge' }
        ],
        prop: [
            { id: 'none',       label: 'Aucun' },
            { id: 'sword',      label: 'Épée' },
            { id: 'shield',     label: 'Bouclier' },
            { id: 'blaster',    label: 'Blaster SF' },
            { id: 'wand',       label: 'Baguette' },
            { id: 'potion',     label: 'Fiole / Potion' },
            { id: 'flashlight', label: 'Lampe torche' },
            { id: 'key',        label: 'Clé ancienne' },
            { id: 'scroll',     label: 'Parchemin / Carte' },
            { id: 'book',       label: 'Carnet / Livre' },
            { id: 'briefcase',  label: 'Mallette' },
            { id: 'satchel',    label: 'Sacoche cuir' },
            { id: 'camera',     label: 'App. Photo' },
            { id: 'phone',      label: 'Smartphone' },
            { id: 'guitar',     label: 'Guitare' },
            { id: 'mic',        label: 'Micro' },
            { id: 'coffee',     label: 'Café' },
            { id: 'locket',     label: 'Médaillon' },
            { id: 'headphones', label: 'Casque audio' }
        ],
        aura: [
            { id: 'none',     label: 'Aucun' },
            { id: 'rain',     label: 'Pluie cinéma' },
            { id: 'magic',    label: 'Halo magique' },
            { id: 'embers',   label: 'Braises / Feu' },
            { id: 'holo',     label: 'Scan Holo SF' },
            { id: 'noir',     label: 'Vignettage Noir' },
            { id: 'hearts',   label: 'Cœurs / Comédie' }
        ],
        bg: [
            { id: 'transparent', label: 'Transparent' },
            { id: 'solid',       label: 'Uni' },
            { id: 'studio',      label: 'Halo Studio' },
            { id: 'sky',         label: 'Ciel & Nuages' },
            { id: 'sunset',      label: 'Coucher Soleil' },
            { id: 'city',        label: 'Ville Nuit' },
            { id: 'noir_street', label: 'Rue Pluvieuse' },
            { id: 'forest',      label: 'Forêt' },
            { id: 'castle',      label: 'Château / Donjon' },
            { id: 'desert',      label: 'Western' },
            { id: 'space',       label: 'Espace SF' },
            { id: 'lab',         label: 'Labo SF' },
            { id: 'stage',       label: 'Scène Concert' }
        ]
    };

    const SP_EXPRESSION_PRESETS = [
        { id: 'neutral',    label: '😊 Neutre',    eyes: 'normal',     eyebrows: 'natural', mouth: 'smile' },
        { id: 'determined', label: '😤 Déterminé', eyes: 'determined', eyebrows: 'angry',   mouth: 'grit' },
        { id: 'shocked',    label: '😱 Choqué',    eyes: 'wide',       eyebrows: 'raised',  mouth: 'surprised' },
        { id: 'emotional',  label: '😢 Ému',       eyes: 'sad',        eyebrows: 'worried', mouth: 'frown' },
        { id: 'ironic',     label: '😏 Ironique',  eyes: 'skeptic',    eyebrows: 'skeptic', mouth: 'smirk' },
        { id: 'furious',    label: '😠 Furieux',   eyes: 'angry',      eyebrows: 'angry',   mouth: 'shout' }
    ];

    window.applySpExpressionPreset = function (presetId) {
        const pr = SP_EXPRESSION_PRESETS.find(x => x.id === presetId);
        if (!pr) return;
        spState.eyes = pr.eyes;
        spState.eyebrows = pr.eyebrows;
        spState.mouth = pr.mouth;
        renderSpStudioUI();
    };

