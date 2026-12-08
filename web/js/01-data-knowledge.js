// HappyScenar — 01-data-knowledge.js : Base de connaissances : genres, étapes du Voyage du Héros & archétypes
    // [V93 FIX] Déclaration avancée de SP_DEFAULT_STATE
    const SP_DEFAULT_STATE = {
        body: 'standard',
        skinColor: '#f6cfa6',
        eyes: 'normal',
        eyebrows: 'natural',
        eyeColor: '#1e293b',
        mouth: 'smile',
        hair: 'short',
        hairColor: '#3b2416',
        facial: 'none',
        glasses: 'none',
        hat: 'none',
        hatColor: '#2563eb',
        outfit: 'hoodie',
        outfitColor: '#e11d48',
        outfitAccent: '#fbbf24',
        neck: 'none',
        prop: 'none',
        aura: 'none',
        bg: 'sky',
        bgColor: '#38bdf8'
    };

    // =========================================================================
    // BASE DE CONNAISSANCES PAR GENRE DE SCÉNARIO
    // =========================================================================
    const GENRE_PROFILES = {
        "sf": {
            themeVars: { bgDark: "#0d1117", bgPanel: "#161b22", bgCard: "#21262d", accent: "#38bdf8", accentHover: "#7dd3fc" },
            icon: "🚀",
            label: "Science-Fiction (SF)",
            codes: "Novum technologique ou scientifique, questionnement éthique sur l'humain, dystopie ou exploration spatiale, contraste entre froid mécanique et émotion.",
            references: "Blade Runner 2049, Matrix, Dune, Arrival (Premier Contact), Her",
            aiStyle: "cinematic sci-fi film still, anamorphic lens flare, moody neon and cold steel lighting, futuristic atmospheric depth, 35mm film grain, 8k --ar 16:9",
            stepTips: {
                1: "Montrez comment la technologie ou le système sociétal imprègne, aliène ou isole le héros dans son quotidien.",
                2: "L'Appel prend la forme d'une anomalie système, d'un signal venu d'ailleurs ou d'une découverte scientifique interdite.",
                3: "Le héros tente de rationaliser l'anomalie comme un simple bug ou craint les représailles du système totalitaire.",
                4: "Un scientifique dissident, un hacker ou une IA bienveillante révèle la vérité derrière le voile technologique.",
                5: "Le Passage du Seuil correspond au décollage, à la sortie de la cité-dôme ou à la déconnexion irréversible de la matrice.",
                6: "Découverte des lois physiques ou numériques du nouveau monde, alliances avec des marginaux et méfiance envers les androïdes/espions.",
                7: "Infiltration du réacteur central, du vaisseau-mère ou du laboratoire sécurisé où se cache la source du contrôle.",
                8: "L'Épreuve Suprême confronte la vulnérabilité humaine du héros à la froideur implacable de la machine ou du dogme.",
                9: "Le héros s'empare du code source, de l'échantillon vital ou comprend la véritable nature de sa propre humanité.",
                10: "Poursuite orbitale ou compte à rebours avant l'effondrement du système : il faut ramener la vérité au monde.",
                11: "Climax où le héros utilise son libre arbitre (et non la seule force technologique) pour briser le paradigme.",
                12: "Une nouvelle ère s'ouvre : l'humanité et la technologie trouvent un nouvel équilibre grâce au choix du héros."
            }
        },
        "western": {
            themeVars: { bgDark: "#17120e", bgPanel: "#231b15", bgCard: "#30251d", accent: "#e09f3e", accentHover: "#f3b75c" },
            icon: "🤠",
            label: "Western",
            codes: "Frontière entre civilisation et nature sauvage, code d'honneur solitaire, justice personnelle vs loi, grands espaces arides, duels sous tension.",
            references: "Il était une fois dans l'Ouest, Impitoyable, Le Bon, la Brute et le Truand, No Country for Old Men",
            aiStyle: "classic cinema western film still, 35mm Panavision widescreen, golden hour harsh sunlight, dusty atmosphere, warm earthy tones, deep shadows, 8k --ar 2.39:1",
            stepTips: {
                1: "Ancrez le héros dans un territoire poussiéreux ou un ranch isolé, marqué par un passé violent qu'il tente d'enterrer.",
                2: "L'arrivée d'un cavalier étranger, une diligence attaquée ou l'accaparement des terres par un magnat brise la paix fragile.",
                3: "Le héros refuse de reprendre les armes, sachant le prix du sang et la solitude qu'implique la vengeance ou la justice.",
                4: "Un vieux shérif usé, un pistoleter repenti ou un guide autochtone lui rappelle son code d'honneur et lui rend son arme.",
                5: "Le héros selle son cheval, quitte la sécurité du foyer et franchit la frontière vers les terres sans loi.",
                6: "Traversée du désert, escales dans des saloons hostiles, recrutement de compagnons cabossés et traque des hommes de main.",
                7: "Repérage du canyon, de la mine ou du repaire fortifié du hors-la-loi avant l'aube.",
                8: "Embuscade sanglante ou trahison : le héros est laissé pour mort ou perd un compagnon fidèle au cœur des terres arides.",
                9: "Ayant survécu, le héros récupère le butin, l'acte de propriété ou la certitude morale nécessaire pour affronter le chef.",
                10: "Chevauchée sous le soleil de plomb vers la ville où l'antagoniste impose sa loi par la terreur.",
                11: "La Résurrection prend la forme d'un duel face-à-face dans la rue principale où le sang-froid triomphe de la cruauté.",
                12: "La ville retrouve la paix ; le héros repart seul vers l'horizon ou dépose définitivement son ceinturon."
            }
        },
        "romcom": {
            themeVars: { bgDark: "#181116", bgPanel: "#241921", bgCard: "#32222d", accent: "#f472b6", accentHover: "#f9a8d4" },
            icon: "💘",
            label: "Comédie Romantique",
            codes: "Rencontre mémorable (Meet-Cute), quiproquos, peur de l'engagement, opposition de caractères complémentaires, grand geste romantique final.",
            references: "Quand Harry rencontre Sally, Coup de foudre à Notting Hill, La La Land, Eternal Sunshine of the Spotless Mind",
            aiStyle: "warm romantic cinema still, 50mm prime lens, soft golden bokeh, natural flattering daylight, vibrant warm color palette, Kodak Portra 400 look, 8k --ar 16:9",
            stepTips: {
                1: "Montrez la vie affective bancale ou trop contrôlée du héros et sa fausse croyance sur l'amour (ex: « je n'ai besoin de personne »).",
                2: "Le « Meet-Cute » : la rencontre inattendue, cocasse ou conflictuelle avec le partenaire qui bouscule toutes ses certitudes.",
                3: "Le héros multiplie les excuses pour fuir cette attirance (travail, différence de milieu, peur de souffrir à nouveau).",
                4: "Le meilleur ami lucide ou un proche excentrique pousse le héros à saisir sa chance et à sortir de sa coquille.",
                5: "Premier vrai rendez-vous ou projet commun (voyage, colocation, contrat) qui oblige les deux protagonistes à se côtoyer.",
                6: "Complicité croissante, scènes de séduction mémorables, jalousies légères et intervention des rivaux ou ex (Métamorphes).",
                7: "Un moment d'intimité sincère où les masques tombent juste avant que la vérité ou un secret ne menace la relation.",
                8: "Le « Faux Échec » : un quiproquo majeur ou la révélation d'un mensonge provoque une rupture douloureuse.",
                9: "Dans la solitude qui suit la rupture, le héros réalise enfin que l'autre compte plus que son orgueil ou ses peurs.",
                10: "Course contre la montre (aéroport, gare, cérémonie) pour rattraper l'être aimé avant qu'il ne parte.",
                11: "Le grand geste romantique public ou la déclaration sans filtre où le héros prouve qu'il a dépassé sa peur d'aimer.",
                12: "Retrouvailles lumineuses et complicité retrouvée, ouvrant un nouveau chapitre à deux."
            }
        },
        "thriller": {
            themeVars: { bgDark: "#0f1215", bgPanel: "#181d22", bgCard: "#222930", accent: "#f59e0b", accentHover: "#fbbf24" },
            icon: "🕵️",
            label: "Thriller / Polar",
            codes: "Course contre la montre, paranoïa, fausses pistes (Métamorphes), enquête obsessionnelle, atmosphère nocturne et tension psychologique.",
            references: "Seven, Prisoners, Zodiac, Shutter Island, Le Silence des Agneaux",
            aiStyle: "dark neo-noir thriller film still, 35mm lens, low-key chiaroscuro lighting, rain-slicked reflections, desaturated teal and amber shadows, tense atmosphere, 8k --ar 16:9",
            stepTips: {
                1: "Établissez l'obsession professionnelle du héros, sa fatigue mentale et le prix que son métier coûte à sa vie privée.",
                2: "La découverte d'un crime mis en scène, d'un indice impossible ou d'une disparition déclenche le compte à rebours.",
                3: "La hiérarchie tente d'écarter le héros ou le héros hésite à rouvrir un dossier qui réveille ses propres démons.",
                4: "Un informateur de l'ombre, un médecin légiste ou un ancien enquêteur fournit la clé de lecture du mode opératoire.",
                5: "Le héros franchit la ligne jaune (enquête officieuse, violation de procédure) et entre dans le jeu psychologique du tueur.",
                6: "Interrogatoires tendus, fausses pistes, témoins ambigus (Métamorphes) et premiers indices laissés à son intention.",
                7: "L'enquête mène le héros directement dans l'antre du suspect, une planque isolée ou un piège soigneusement préparé.",
                8: "Un retournement majeur révèle que l'ennemi a toujours eu un coup d'avance ou qu'un allié est complice.",
                9: "Au cœur du chaos, le héros assemble enfin les pièces du puzzle et comprend le véritable mobile de l'Ombre.",
                10: "L'antagoniste frappe un proche du héros : l'enquête devient une course contre la montre personnelle et vitale.",
                11: "Confrontation psychologique ou physique finale où le héros doit maîtriser sa colère pour ne pas devenir comme le monstre.",
                12: "L'affaire est résolue, mais le héros porte à jamais la marque de ce qu'il a découvert dans les ténèbres."
            }
        },
        "fantasy": {
            themeVars: { bgDark: "#101614", bgPanel: "#18221e", bgCard: "#22302a", accent: "#34d399", accentHover: "#6ee7b7" },
            icon: "⚔️",
            label: "Fantasy / Aventure",
            codes: "Quête initiatique, artefact légendaire, magie avec un coût, communauté de compagnons hétéroclites, menace sur un royaume.",
            references: "Le Seigneur des Anneaux, Princesse Mononoké, Le Labyrinthe de Pan, Willow",
            aiStyle: "epic fantasy cinema still, anamorphic lens, volumetric god rays through mist, rich painterly textures, dramatic natural landscapes, 8k --ar 2.39:1",
            stepTips: {
                1: "Montrez un village paisible et isolé qui ignore encore les ténèbres anciennes qui s'amassent aux frontières.",
                2: "Un messager blessé, une prophétie ou la découverte d'un artefact maudit brise l'insouciance du foyer.",
                3: "Le héros se juge trop faible ou ordinaire pour porter un tel fardeau et tente de confier la mission à d'autres.",
                4: "Le vieux mage ou guerrier révèle l'histoire oubliée du royaume et remet l'arme ou le talisman de protection.",
                5: "Le héros franchit les frontières connues et pénètre dans les terres sauvages peuplées de créatures et de magie.",
                6: "Formation de la communauté : chaque compagnon apporte une compétence unique face aux embuscades et aux trahisons.",
                7: "Approche de la forteresse noire, de la forêt interdite ou du sanctuaire souterrain gardé par des forces anciennes.",
                8: "Affrontement titanesque au cœur des ténèbres ; sacrifice apparent du Mentor ou perte de l'artefact.",
                9: "Le héros éveille son véritable pouvoir intérieur ou forge une alliance inespérée avec un peuple ancien.",
                10: "Les armées de l'Ombre marchent sur le royaume : le héros doit revenir à temps pour rallier les siens.",
                11: "Bataille décisive où la pureté d'intention et le sacrifice du héros détruisent la source du mal.",
                12: "Le royaume renaît au printemps ; le héros rentre chez lui transformé, devenu une légende vivante."
            }
        },
        "drama": {
            themeVars: { bgDark: "#121417", bgPanel: "#1e2228", bgCard: "#282d35", accent: "#d4af37", accentHover: "#e5c158" },
            icon: "🎭",
            label: "Drame Psychologique",
            codes: "Conflit intérieur réaliste, non-dits familiaux ou amoureux, évolution intime, dialogues ciselés, mise en scène centrée sur les visages.",
            references: "Manchester by the Sea, Marriage Story, Her, Past Lives, Intouchables",
            aiStyle: "intimate indie drama film still, 50mm lens, shallow depth of field, soft natural window lighting, authentic human emotion, subtle film grain, 8k --ar 16:9",
            stepTips: {
                1: "Montrez les gestes quotidiens et les silences qui trahissent la solitude, le deuil ou l'incommunicabilité du personnage.",
                2: "Un événement de vie concret (deuil, rencontre, déménagement, lettre, diagnostic) rend le déni impossible.",
                3: "Le personnage se réfugie dans ses habitudes, l'humour défensif ou le repli sur soi pour éviter la confrontation.",
                4: "Un thérapeute, un ami sincère ou une figure bienveillante lui tend un miroir sur sa propre souffrance.",
                5: "Le héros accepte enfin d'affronter la situation (premier pas vers l'autre, entrée dans un nouveau lieu ou thérapie).",
                6: "Moments de grâce fragile, maladresses relationnelles, tentatives de reconstruction et friction avec l'entourage.",
                7: "À la veille d'une échéance décisive (procès, départ, réunion de famille), la tension émotionnelle devient palpable.",
                8: "Confrontation verbale sans filtre où les non-dits et la culpabilité enfouie éclatent au grand jour.",
                9: "Après l'orage, un moment de lucidité ou de pardon permet au personnage de comprendre ce qu'il doit lâcher.",
                10: "Le héros doit assumer les conséquences concrètes de ses choix dans sa vie quotidienne.",
                11: "Un acte symbolique fort (demande de pardon, renoncement, prise de parole) prouve sa guérison intérieure.",
                12: "Pas de victoire spectaculaire, mais un apaisement profond et la capacité d'habiter enfin le présent."
            }
        },
        "horror": {
            themeVars: { bgDark: "#120c0e", bgPanel: "#1c1316", bgCard: "#291b20", accent: "#f87171", accentHover: "#fca5a5" },
            icon: "🕯️",
            label: "Horreur / Fantastique",
            codes: "Isolement progressif, transgression d'un interdit, menace tapie dans l'ombre, montée de l'angoisse, survie et confrontation au trauma.",
            references: "Get Out, Shining, Hérédité, Alien, Sans un bruit",
            aiStyle: "atmospheric horror film still, 24mm wide angle lens, high contrast low-key shadows, eerie moonlight and flickering tungsten, tense dread, 35mm grain, 8k --ar 16:9",
            stepTips: {
                1: "Installez une vulnérabilité psychologique ou un traumatisme familial qui rendra les personnages perméables à la menace.",
                2: "Un premier phénomène inexplicable, une découverte macabre ou un avertissement inquiétant brise la quiétude.",
                3: "Les personnages rationalisent les signes avant-coureurs (« ce n'est que le vent ») et refusent de quitter les lieux.",
                4: "Un spécialiste de l'occulte, un ancien survivant ou un journal intime révèle la nature exacte de la malédiction.",
                5: "Les issues se condamnent (tempête, panne, isolement) : les protagonistes sont pris au piège avec la menace.",
                6: "L'étau se resserre : disparitions, paranoïa au sein du groupe et compréhension progressive des règles de survie.",
                7: "Descente dans la cave, la pièce interdite ou le cœur du lieu hanté pour tenter de briser le rituel.",
                8: "Confrontation frontale et sanglante avec le monstre : le groupe est décimé ou le héros perd son dernier refuge.",
                9: "Le survivant découvre la faille de la créature ou le secret enfoui qui explique l'origine du mal.",
                10: "Tentative d'évasion désespérée alors que l'entité lance son assaut final pour empêcher toute fuite.",
                11: "Le héros doit affronter directement son propre trauma incarné par le monstre pour espérer survivre.",
                12: "L'aube se lève sur le survivant traumatisé — avec, parfois, un ultime plan suggérant que le mal n'a pas totalement disparu."
            }
        },
        "animation": {
            themeVars: { bgDark: "#13121d", bgPanel: "#1d1b2b", bgCard: "#29263d", accent: "#c084fc", accentHover: "#d8b4fe" },
            icon: "🎨",
            label: "Film d'Animation",
            codes: "Univers visuel fort et symbolique, personnages expressifs, émotion universelle accessible à tous les âges, métaphores visuelles.",
            references: "Le Voyage de Chihiro, Le Roi Lion, Vice-Versa, Spider-Man : Into the Spider-Verse, Coco",
            aiStyle: "stylized theatrical animated feature film still, expressive character acting, rich painterly backgrounds, vibrant harmonious color script, volumetric lighting, 8k --ar 16:9",
            stepTips: {
                1: "Utilisez un motif visuel fort (un objet, une couleur terne, un décor) pour résumer le rêve ou le manque du héros.",
                2: "Un événement magique, une rencontre insolite ou un accident bouleverse le quotidien bien rangé du héros.",
                3: "Le héros tente maladroitement de revenir en arrière ou d'ignorer l'appel par peur de l'inconnu.",
                4: "Un guide haut en couleur ou une figure sage lui offre un objet enchanté ou une leçon visuelle mémorable.",
                5: "Transition visuelle spectaculaire entre le monde ordinaire et un univers merveilleux aux règles propres.",
                6: "Exploration émerveillée du nouveau monde, rencontres avec des créatures attachantes et gags visuels avec l'Allié/Fripon.",
                7: "Approche du palais, du monde des esprits ou du repaire impressionnant de l'antagoniste.",
                8: "Moment d'émotion pure où le héros perd son talisman, est séparé de son compagnon ou doute de lui-même.",
                9: "Le héros retrouve confiance grâce au lien affectif tissé durant le voyage et comprend sa vraie force.",
                10: "Poursuite dynamique et rythmée à travers les décors fantastiques pour sauver ce qui compte.",
                11: "Climax visuel et émotionnel où le héros accomplit un acte d'amour ou de courage désintéressé.",
                12: "Une image miroir de la scène d'ouverture montrant par les couleurs et la lumière tout le chemin parcouru."
            }
        }
    };

    // 1. LES 12 ÉTAPES AVEC SUGGESTIONS D'ARCHÉTYPES & QUESTIONS INTERACTIVES
    const HERO_STEPS = [
        {
            id: 1, short: "1. Monde Ord.", act: 1, actName: "Acte I : Le Départ", title: "1. Le Monde Ordinaire", target: "0% - 10%", tension: 20,
            desc: "Établir la normalité du héros, son environnement quotidien, ses manques et sa faille intérieure avant le bouleversement.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "À montrer dans son quotidien imparfait, avec sa blessure et sa faille." },
                { archetype: "Allié", reason: "Un proche ou témoin du quotidien qui révèle la personnalité du héros par contraste." }
            ],
            questions: [
                "Quel est le manque ou la blessure dans la vie du héros ?",
                "Quelle action quotidienne illustre sa faille ou son immobilisme ?",
                "Qu'a-t-il à perdre si son équilibre actuel est brisé ?"
            ]
        },
        {
            id: 2, short: "2. Appel", act: 1, actName: "Acte I : Le Départ", title: "2. L'Appel de l'Aventure", target: "10% - 12%", tension: 45,
            desc: "Un événement, une rencontre ou un message brise l'équilibre du monde ordinaire et pose l'objectif de la quête.",
            suggestedArchetypes: [
                { archetype: "Messager", reason: "Apporte la nouvelle, le défi ou le choc qui rend le statu quo intenable." },
                { archetype: "Héros", reason: "Reçoit l'appel et prend conscience de l'enjeu." }
            ],
            questions: [
                "Quel événement déclencheur force le héros à sortir de sa zone de confort ?",
                "Qui ou quoi joue le rôle du Messager ?",
                "Quel est l'objectif externe clair qui se dessine ?"
            ]
        },
        {
            id: 3, short: "3. Refus", act: 1, actName: "Acte I : Le Départ", title: "3. Le Refus de l'Appel", target: "12% - 17%", tension: 35,
            desc: "Le héros hésite face au danger, aux responsabilités et aux enjeux, soulignant la gravité de l'aventure.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "Exprime ses doutes, ses peurs ou ses excuses rationnelles." },
                { archetype: "Gardien du Seuil", reason: "Peut apparaître tôt pour intimider le héros et renforcer ses craintes." }
            ],
            questions: [
                "Quelles sont les peurs ou excuses qui retiennent le héros ?",
                "Comment ce refus démontre-t-il que le danger est bien réel ?",
                "Quelle conséquence immédiate entraîne son hésitation ?"
            ]
        },
        {
            id: 4, short: "4. Mentor", act: 1, actName: "Acte I : Le Départ", title: "4. La Rencontre avec le Mentor", target: "17% - 20%", tension: 40,
            desc: "Le héros reçoit un conseil, un entraînement, un outil symbolique ou la confiance nécessaire pour oser partir.",
            suggestedArchetypes: [
                { archetype: "Mentor", reason: "Transmet un savoir, un don ou une sagesse indispensable." },
                { archetype: "Héros", reason: "Reçoit l'enseignement (sans encore en saisir toute la portée)." }
            ],
            questions: [
                "Qui ou quoi donne au héros l'impulsion ou l'outil pour partir ?",
                "Quelle leçon ou quel objet symbolique le Mentor lui remet-il ?",
                "Pourquoi le Mentor ne peut-il pas faire le voyage à sa place ?"
            ]
        },
        {
            id: 5, short: "5. 1er Seuil", act: 1, actName: "Acte I : Le Départ", title: "5. Le Passage du Premier Seuil", target: "20% - 25%", tension: 65,
            desc: "Point de non-retour : le héros franchit la frontière et entre définitivement dans le Monde Extraordinaire.",
            suggestedArchetypes: [
                { archetype: "Gardien du Seuil", reason: "Teste la détermination du héros avant de le laisser passer." },
                { archetype: "Héros", reason: "Pose un acte irréversible qui l'engage pleinement." }
            ],
            questions: [
                "Quelle action irréversible engage le héros dans l'aventure ?",
                "Quel obstacle ou Gardien du Seuil doit-il surmonter pour passer ?",
                "En quoi le nouveau monde diffère-t-il radicalement du Monde Ordinaire ?"
            ]
        },
        {
            id: 6, short: "6. Épreuves", act: 2, actName: "Acte II : L'Initiation", title: "6. Épreuves, Alliés et Ennemis", target: "25% - 45%", tension: 55,
            desc: "Le héros apprend les règles du nouveau monde, forme son équipe, identifie ses adversaires et affronte de premiers tests.",
            suggestedArchetypes: [
                { archetype: "Allié", reason: "Apporte des compétences complémentaires et crée de la camaraderie." },
                { archetype: "Métamorphe", reason: "Introduit le doute : sa loyauté reste ambiguë." },
                { archetype: "Fripon", reason: "Détend l'atmosphère ou remet en question l'ego du héros." }
            ],
            questions: [
                "Quelles sont les nouvelles règles ou dangers de cet univers ?",
                "Quels alliés le héros rencontre-t-il et comment sont-ils testés ?",
                "Quel personnage (Métamorphe) semble ambigu ou imprévisible ?"
            ]
        },
        {
            id: 7, short: "7. Caverne", act: 2, actName: "Acte II : L'Initiation", title: "7. L'Approche de la Caverne", target: "45% - 50%", tension: 75,
            desc: "Préparation avant le grand danger au cœur du territoire ennemi ou de la zone la plus intime et redoutée.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "Élabore un plan ou se prépare psychologiquement au choc." },
                { archetype: "Allié", reason: "Participe aux préparatifs ou partage un moment de calme avant la tempête." },
                { archetype: "Métamorphe", reason: "Peut provoquer un doute ou une trahison juste avant l'épreuve." }
            ],
            questions: [
                "Quel est le lieu le plus dangereux ou intime dont le héros s'approche ?",
                "Quel plan ou rituel de préparation met-il en place ?",
                "Quelle tension ou quel doute surgit juste avant l'affrontement ?"
            ]
        },
        {
            id: 8, short: "8. Épreuve Sup.", act: 2, actName: "Acte II : L'Initiation", title: "8. L'Épreuve Suprême (Point Médian)", target: "50% - 60%", tension: 90,
            desc: "Confrontation majeure ou mort symbolique au cœur du récit : l'ancien « moi » du héros meurt pour renaître transformé.",
            suggestedArchetypes: [
                { archetype: "Ombre", reason: "Affrontement direct avec l'antagoniste ou la plus grande peur du héros." },
                { archetype: "Héros", reason: "Fait face à sa pire peur et subit une mort symbolique." }
            ],
            questions: [
                "Quelle est la plus grande peur ou l'Ombre que le héros affronte ici ?",
                "Quelle perte ou mort symbolique subit-il à ce point médian ?",
                "Quelle vérité fondamentale découvre-t-il sur lui-même ou sur la quête ?"
            ]
        },
        {
            id: 9, short: "9. Récompense", act: 2, actName: "Acte II : L'Initiation", title: "9. La Récompense (Saisir l'Épée)", target: "60% - 75%", tension: 50,
            desc: "Ayant survécu à l'Épreuve Suprême, le héros s'empare de l'objet de sa quête, d'un savoir vital ou d'une réconciliation.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "Assimile sa victoire, sa prise de conscience ou l'objet conquis." },
                { archetype: "Allié", reason: "Célèbre ou panse les plaies avec le héros après l'épreuve." }
            ],
            questions: [
                "Quelle victoire, révélation ou récompense le héros obtient-il ?",
                "Comment cette récompense modifie-t-elle sa vision du monde ?",
                "Quel nouveau danger ou prix à payer accompagne cette victoire ?"
            ]
        },
        {
            id: 10, short: "10. Retour", act: 3, actName: "Acte III : Le Retour", title: "10. Le Chemin du Retour", target: "75% - 85%", tension: 80,
            desc: "Les conséquences de l'Épreuve Suprême rattrapent le héros (contre-attaque de l'Ombre, course contre la montre).",
            suggestedArchetypes: [
                { archetype: "Ombre", reason: "Lance sa contre-attaque ou rattrape le héros." },
                { archetype: "Héros", reason: "Doit choisir de ramener ce qu'il a appris dans le monde réel." }
            ],
            questions: [
                "Comment les forces antagonistes réagissent-elles à l'action du héros ?",
                "Quel événement ou urgence pousse le héros à amorcer son retour ?",
                "Quel choix difficile se présente sur le chemin du retour ?"
            ]
        },
        {
            id: 11, short: "11. Résurrect.", act: 3, actName: "Acte III : Le Retour", title: "11. La Résurrection (Climax)", target: "85% - 95%", tension: 100,
            desc: "Climax final : le héros est purifié par un ultime test où il doit prouver par ses actes qu'il a vaincu sa faille initiale.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "Prouve par un choix ou un sacrifice qu'il a véritablement changé." },
                { archetype: "Ombre", reason: "Ultime confrontation incarnant l'ancien monde ou la faille." }
            ],
            questions: [
                "Quel est l'enjeu ultime de ce climax final ?",
                "Quel sacrifice le héros accepte-t-il pour prouver qu'il a dépassé sa faille ?",
                "Comment applique-t-il tout ce qu'il a appris durant son voyage ?"
            ]
        },
        {
            id: 12, short: "12. Élixir", act: 3, actName: "Acte III : Le Retour", title: "12. Le Retour avec l'Élixir", target: "95% - 100%", tension: 25,
            desc: "Le héros revient transformé dans le Monde Ordinaire avec un élixir (sagesse, création, liberté) qui profite à tous.",
            suggestedArchetypes: [
                { archetype: "Héros", reason: "Rayonne dans son nouvel équilibre et partage le fruit de sa quête." },
                { archetype: "Allié", reason: "Témoigne de la transformation accomplie par le héros." }
            ],
            questions: [
                "En quoi le Monde Ordinaire ou le regard du héros a-t-il changé ?",
                "Quel est l'Élixir (leçon, œuvre, paix) qu'il rapporte ?",
                "Quelle image finale résume l'arc complet du personnage ?"
            ]
        }
    ];

    const UNCLASSIFIED_STEP = { id: 0, act: 0, title: "📥 Non classé (Brouillon)", short: "Non classé", target: "Vrac" };

    const ARCHETYPE_QUESTIONS = {
        "Héros": [
            { key: "q_arch_1", label: "Le Statu Quo & L'Inadaptation", hint: "En quoi ce personnage est-il initialement mal équipé ou réticent pour l'aventure qui l'attend ?" },
            { key: "q_arch_2", label: "Le Sacrifice Nécessaire", hint: "À quoi devra-t-il renoncer (ego, sécurité, croyance) pour réussir sa quête ?" }
        ],
        "Mentor": [
            { key: "q_arch_1", label: "Le Don & L'Enseignement", hint: "Quel outil concret, savoir ou conseil transmet-il au héros ?" },
            { key: "q_arch_2", label: "La Limite du Mentor", hint: "Pourquoi le mentor ne peut-il pas accomplir la quête lui-même (âge, blessure, échec passé, disparition) ?" }
        ],
        "Ombre": [
            { key: "q_arch_1", label: "La Justification Morale", hint: "Pourquoi l'Ombre est-elle persuadée d'être le héros de sa propre histoire ?" },
            { key: "q_arch_2", label: "Le Miroir Sombre", hint: "En quoi l'Ombre représente-t-elle ce que le héros pourrait devenir s'il cédait à ses pires instincts ?" }
        ],
        "Métamorphe": [
            { key: "q_arch_1", label: "Le Masque & Le Doute", hint: "Qu'est-ce qui rend sa loyauté ambiguë aux yeux du héros et du spectateur ?" },
            { key: "q_arch_2", label: "La Révélation", hint: "Quelle vérité cache-t-il et à quel moment son vrai visage se dévoile-t-il ?" }
        ],
        "Gardien du Seuil": [
            { key: "q_arch_1", label: "L'Obstacle & Le Test", hint: "Quelle compétence ou détermination le héros doit-il prouver pour franchir ce gardien ?" },
            { key: "q_arch_2", label: "La Nature de la Menace", hint: "Est-il un ennemi physique, une institution, ou la projection des propres peurs du héros ?" }
        ],
        "Allié": [
            { key: "q_arch_1", label: "La Complémentarité", hint: "Quelles compétences ou qualités humaines possède-t-il que le héros n'a pas ?" },
            { key: "q_arch_2", label: "Le Point de Friction", hint: "Sur quel sujet entre-t-il en désaccord avec le héros pour le pousser à se remettre en question ?" }
        ],
        "Messager": [
            { key: "q_arch_1", label: "L'Incarnation du Changement", hint: "Comment annonce-t-il que le statu quo est terminé ?" }
        ],
        "Fripon": [
            { key: "q_arch_1", label: "La Remise en Question de l'Ego", hint: "Comment utilise-t-il l'humour ou le chaos pour dégonfler l'orgueil du héros ou pointer l'absurdité d'une situation ?" }
        ]
    };

    const STEP_FILM_EXAMPLES = {
        1: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Luke Skywalker travaille dans la ferme hydroponique de son oncle sur Tatooine, rêvant d'aventure en regardant les deux soleils." },
            { film: "Matrix (SF)", scene: "Thomas Anderson mène une double vie fade d'employé de bureau le jour et de hacker solitaire (« Neo ») la nuit." },
            { film: "Le Roi Lion (Animation)", scene: "Présentation de Simba jeune, insouciant et arrogant, sur le Rocher des Lions avant la chute." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro boude à l'arrière de la voiture de ses parents lors de leur déménagement." },
            { film: "Impitoyable (Western)", scene: "William Munny, ancien tueur repenti, peine à élever ses cochons et ses enfants dans la boue de son ranch isolé." },
            { film: "Quand Harry rencontre Sally (RomCom)", scene: "Harry et Sally partagent un trajet en voiture de Chicago à New York et s'opposent sur l'amitié homme-femme." },
            { film: "Seven (Thriller)", scene: "L'inspecteur Somerset vit dans une solitude méthodique au rythme d'un métronome à sept jours de la retraite." },
            { film: "Get Out (Horreur)", scene: "Chris photographie la rue et prépare ses bagages avant de rencontrer la famille de sa petite amie Rose." }
        ],
        2: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "R2-D2 projette l'hologramme de la Princesse Leia demandant de l'aide à Obi-Wan Kenobi." },
            { film: "Matrix (SF)", scene: "Le message « Réveille-toi, Neo... Suis le lapin blanc » apparaît sur son écran d'ordinateur." },
            { film: "Le Seigneur des Anneaux (Fantasy)", scene: "Gandalf découvre que l'anneau laissé par Bilbon est l'Anneau Unique de Sauron." },
            { film: "Her (Drame / SF)", scene: "Theodore installe le système d'exploitation intelligent OS1 et fait la connaissance de la voix de Samantha." },
            { film: "Coup de foudre à Notting Hill (RomCom)", scene: "William renverse son jus d'orange sur la star de cinéma Anna Scott au coin d'une rue londonienne." },
            { film: "Il était une fois dans l'Ouest (Western)", scene: "L'arrivée silencieuse de l'homme à l'harmonica à la gare de Cattle Corner face aux trois tueurs." },
            { film: "Le Silence des Agneaux (Thriller)", scene: "Clarice Starling est convoquée pour aller interroger Hannibal Lecter dans sa cellule de haute sécurité." },
            { film: "Shining (Horreur)", scene: "Jack Torrance passe l'entretien d'embauche pour devenir le gardien hivernal de l'hôtel Overlook isolé." }
        ],
        3: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Luke refuse d'accompagner Obi-Wan à Alderaan car il doit aider son oncle pour la récolte." },
            { film: "Matrix (SF)", scene: "Neo hésite à grimper sur l'échafaudage extérieur de son bureau pour fuir les Agents et se fait arrêter." },
            { film: "Le Seigneur des Anneaux (Fantasy)", scene: "Frodon tente de donner l'Anneau à Gandalf, terrifié à l'idée de quitter la Comté." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro supplie ses parents de ne pas traverser le tunnel mystérieux et de faire demi-tour." },
            { film: "Impitoyable (Western)", scene: "William Munny refuse d'abord l'offre du jeune Schofield Kid, affirmant qu'il n'est plus un tueur." },
            { film: "La La Land (RomCom)", scene: "Mia et Sebastian s'ignorent ou se piquent mutuellement lors de leurs premières rencontres ratées." },
            { film: "Manchester by the Sea (Drame)", scene: "Lee Chandler refuse d'abord de rester à Manchester pour devenir le tuteur légal de son neveu." },
            { film: "Alien (Horreur / SF)", scene: "Ripley refuse d'ouvrir le sas du Nostromo pour respecter le protocole de quarantaine." }
        ],
        4: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Obi-Wan Kenobi révèle à Luke la vérité sur son père et lui remet son premier sabre laser." },
            { film: "Matrix (SF)", scene: "Morpheus rencontre Neo et lui explique ce qu'est la Matrice." },
            { film: "Le Roi Lion (Animation)", scene: "Mufasa enseigne à Simba le « Cycle de la Vie » et le sens des responsabilités." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Haku apparaît au crépuscule, donne une baie magique à Chihiro et lui explique les règles des bains." },
            { film: "Le Silence des Agneaux (Thriller)", scene: "Hannibal Lecter donne à Clarice ses premiers indices cryptiques sur la psychologie de Buffalo Bill." },
            { film: "Coco (Animation)", scene: "Hector guide Miguel dans le Monde des Ancêtres et lui apprend comment chanter avec le cœur." },
            { film: "Intouchables (Drame)", scene: "Driss bouscule les habitudes rigides de Philippe et lui redonne le goût du risque et de l'humour." },
            { film: "Le Bon, la Brute et le Truand (Western)", scene: "Tuco et Blondin nouent leur pacte fragile de survie à travers le désert." }
        ],
        5: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Luke découvre sa ferme détruite, embauche Han Solo à la Cantina de Mos Eisley et décolle dans le Faucon Millenium." },
            { film: "Matrix (SF)", scene: "Neo avale la pilule rouge et se réveille dans le monde réel dévasté." },
            { film: "Le Roi Lion (Animation)", scene: "Après la mort de Mufasa, Simba fuit la Terre des Lions et traverse le désert." },
            { film: "The Truman Show (Drame / SF)", scene: "Truman tente de quitter Seahaven en voiture malgré le faux embouteillage et le barrage." },
            { film: "Impitoyable (Western)", scene: "Munny déterre son vieux fusil, reprend son revolver et quitte son ranch sous la pluie." },
            { film: "Get Out (Horreur)", scene: "Chris accepte de se faire hypnotiser par Missy Armitage et plonge dans le « Sunken Place »." },
            { film: "Coup de foudre à Notting Hill (RomCom)", scene: "William se fait passer pour un journaliste de « Horse & Hound » pour revoir Anna à l'hôtel Ritz." },
            { film: "Prisoners (Thriller)", scene: "Keller Dover décide de se faire justice lui-même et séquestre le suspect Alex Jones." }
        ],
        6: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Entraînement au sabre laser à bord du Faucon Millenium ; rencontre avec Han Solo et Chewbacca." },
            { film: "Matrix (SF)", scene: "Neo apprend le kung-fu dans la simulation et rencontre l'équipage du Nebuchadnezzar (dont Cypher)." },
            { film: "Le Roi Lion (Animation)", scene: "Simba rencontre Timon et Pumbaa et adopte la philosophie « Hakuna Matata »." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro signe son contrat avec Yubaba, perd son nom (« Sen ») et se lie d'amitié avec Lin." },
            { film: "La La Land (RomCom)", scene: "Montage des rendez-vous amoureux à travers Los Angeles, du cinéma Rialto à l'observatoire Griffith." },
            { film: "Seven (Thriller)", scene: "Somerset et Mills enquêtent sur les scènes de crime des péchés capitaux sous une pluie battante." },
            { film: "Le Labyrinthe de Pan (Fantasy)", scene: "Ofelia accomplit les premières épreuves du Faune dans un monde souterrain peuplé de créatures." },
            { film: "Sans un bruit (Horreur)", scene: "La famille Abbott applique ses règles de survie silencieuses dans un monde envahi par des prédateurs." }
        ],
        7: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Le Faucon Millenium est attiré par le rayon tracteur à l'intérieur de l'Étoile Noire." },
            { film: "Matrix (SF)", scene: "L'équipage replonge dans la Matrice pour rendre visite à l'Oracle." },
            { film: "Le Seigneur des Anneaux (Fantasy)", scene: "La Communauté entre dans les mines sombres de la Moria." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro prend le train fantôme sur l'océan pour rejoindre la maison de Zeniba." },
            { film: "Zodiac (Thriller)", scene: "Robert Graysmith descend seul dans le sous-sol inquiétant de Bob Vaughn pour vérifier une écriture." },
            { film: "Shining (Horreur)", scene: "Wendy découvre les centaines de pages tapées à la machine par Jack (« All work and no play... »)." },
            { film: "Dune (SF)", scene: "Paul Atréides et Jessica traversent la tempête de sable et s'enfoncent dans le désert profond des Fremen." },
            { film: "Marriage Story (Drame)", scene: "Les avocats s'emparent du divorce de Charlie et Nicole, transformant leur séparation en guerre." }
        ],
        8: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Sauvetage de Leia dans le compacteur d'ordures, suivi de la mort d'Obi-Wan face à Dark Vador." },
            { film: "Matrix (SF)", scene: "Trahison de Cypher, capture de Morpheus par l'Agent Smith : Neo doit choisir entre sa vie et celle de Morpheus." },
            { film: "Le Roi Lion (Animation)", scene: "Retrouvailles avec Nala et apparition du fantôme de Mufasa dans les nuages (« Souviens-toi qui tu es »)." },
            { film: "Eternal Sunshine of the Spotless Mind (RomCom)", scene: "Joel réalise qu'il ne veut plus effacer Clementine et tente de la cacher dans ses souvenirs d'enfance." },
            { film: "Impitoyable (Western)", scene: "Ned Logan est capturé et torturé à mort par Little Bill ; William Munny replonge dans l'alcool." },
            { film: "Get Out (Horreur)", scene: "Chris découvre la boîte de photos dans le placard révélant que Rose a piégé d'autres victimes avant lui." },
            { film: "Vice-Versa (Animation)", scene: "Joie et Bing Bong tombent dans l'abîme des souvenirs oubliés ; Bing Bong se sacrifie pour sauver Joie." },
            { film: "La La Land (RomCom)", scene: "Dispute déchirante lors du dîner surprise où Mia et Sebastian réalisent que leurs rêves les éloignent." }
        ],
        9: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Luke et ses alliés s'échappent de l'Étoile Noire avec les plans secrets cachés dans R2-D2." },
            { film: "Matrix (SF)", scene: "Neo et Trinity libèrent Morpheus lors de la fusillade dans le hall et l'hélicoptère." },
            { film: "Le Roi Lion (Animation)", scene: "Simba assume enfin son identité de roi légitime et décide de retourner affronter Scar." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro rend le sceau volé à Zeniba, apaise Sans-Visage et reçoit un élastique porte-bonheur." },
            { film: "Arrival / Premier Contact (SF)", scene: "Louise Banks déchiffre le langage circulaire des heptapodes et comprend la nature non-linéaire du temps." },
            { film: "Le Silence des Agneaux (Thriller)", scene: "Clarice relie les indices d'Hannibal Lecter et identifie la première victime de Buffalo Bill." },
            { film: "Coco (Animation)", scene: "Miguel découvre que Hector est son véritable arrière-arrière-grand-père et compose « Remember Me »." },
            { film: "Quand Harry rencontre Sally (RomCom)", scene: "Dans la solitude des fêtes de fin d'année, Harry comprend qu'il est profondément amoureux de Sally." }
        ],
        10: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Poursuite des chasseurs TIE impériaux et trajet vers la base rebelle de Yavin 4 (l'Étoile Noire les suit)." },
            { film: "Matrix (SF)", scene: "Morpheus et Trinity sortent de la Matrice, mais Neo est piégé dans le métro face à l'Agent Smith." },
            { film: "Le Roi Lion (Animation)", scene: "Traversée nocturne du désert avec Nala, Timon et Pumbaa pour revenir sur la Terre des Lions dévastée." },
            { film: "The Truman Show (Drame / SF)", scene: "Truman brave sa phobie de l'eau en prenant un voilier au milieu de la tempête déclenchée par Christof." },
            { film: "Quand Harry rencontre Sally (RomCom)", scene: "Harry court à travers les rues de New York le soir du Nouvel An pour retrouver Sally avant minuit." },
            { film: "Impitoyable (Western)", scene: "William Munny entre seul de nuit sous l'orage dans le saloon de Big Whiskey pour venger son ami." },
            { film: "Seven (Thriller)", scene: "John Doe se rend au commissariat et conduit Somerset et Mills dans le désert à 19 heures." },
            { film: "Get Out (Horreur)", scene: "Chris se libère du fauteuil grâce au coton et affronte un à un les membres de la famille Armitage." }
        ],
        11: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Bataille de Yavin : Luke coupe son ordinateur de visée, fait confiance à la Force et détruit l'Étoile Noire." },
            { film: "Matrix (SF)", scene: "Neo est abattu par Smith, ressuscite en voyant le code de la Matrice et détruit l'Agent de l'intérieur." },
            { film: "Le Roi Lion (Animation)", scene: "Combat final sur le Rocher en flammes : Scar avoue le meurtre de Mufasa et Simba le vainc." },
            { film: "Le Voyage de Chihiro (Animation)", scene: "Chihiro réussit l'épreuve finale de Yubaba et libère Haku en lui rendant son vrai nom." },
            { film: "Il était une fois dans l'Ouest (Western)", scene: "Duel final au soleil : l'homme à l'harmonica abat Frank et lui glisse l'harmonica dans la bouche." },
            { film: "Coup de foudre à Notting Hill (RomCom)", scene: "William interrompt la conférence de presse d'Anna Scott et lui déclare son amour devant les journalistes." },
            { film: "Le Silence des Agneaux (Thriller)", scene: "Clarice traque Buffalo Bill dans le noir total de sa cave équipée de lunettes de vision nocturne." },
            { film: "Arrival / Premier Contact (SF)", scene: "Louise appelle le général Shang grâce à sa vision du futur et lui murmure les derniers mots de sa femme." }
        ],
        12: [
            { film: "Star Wars IV : Un nouvel espoir (SF)", scene: "Cérémonie de remise des médailles sur Yavin 4 : Luke a trouvé sa famille et sa place." },
            { film: "Matrix (SF)", scene: "Neo raccroche le téléphone, promet aux machines de libérer les esprits et s'envole dans le ciel." },
            { film: "Le Roi Lion (Animation)", scene: "La pluie revient sur la Terre des Lions ; Rafiki présente le lionceau de Simba et Nala au royaume." },
            { film: "The Truman Show (Drame / SF)", scene: "Truman salue les caméras (« Au cas où on ne se reverrait pas... ») et franchit la porte vers le monde réel." },
            { film: "La La Land (RomCom)", scene: "Cinq ans plus tard, Mia et Sebastian échangent un dernier sourire complice dans le club de jazz." },
            { film: "Le Seigneur des Anneaux (Fantasy)", scene: "Frodon embarque aux Havres Gris avec Gandalf tandis que Sam rentre retrouver sa famille dans la Comté." },
            { film: "Manchester by the Sea (Drame)", scene: "Lee loue un appartement avec une chambre supplémentaire pour accueillir son neveu le week-end." },
            { film: "Spider-Man : Into the Spider-Verse (Animation)", scene: "Miles Morales saute dans le vide au-dessus de New York, maîtrisant enfin ses pouvoirs et son identité." }
        ]
    };

    const ARCHETYPE_EXAMPLES_DB = {
    "Héros": {
        "intro": "Le Héros porte le point de vue du récit : il quitte son Monde Ordinaire, affronte ses peurs et se transforme pour rapporter l'Élixir.",
        "examples": [
            {
                "name": "Luke Skywalker",
                "work": "Star Wars IV : Un nouvel espoir (1977)",
                "genre": "Science-Fiction",
                "roleSummary": "Jeune fermier impatient rêvant d'horizons lointains, qui apprend à dépasser son impulsivité pour faire confiance à la Force.",
                "wound": "Orphelin élevé loin de son vrai passé ; sentiment d'être coincé sur Tatooine.",
                "arc": "D'adolescent naïf et impatient à pilote rebelle maîtrisant son intuition lors de la bataille de Yavin.",
                "keyScene": "Éteint son ordinateur de visée dans la tranchée de l'Étoile Noire pour tirer guidé par la Force.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "normal",
                    "eyeColor": "#0ea5e9",
                    "mouth": "smile",
                    "hair": "fringe",
                    "hairColor": "#d9a441",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#e2e8f0",
                    "outfitAccent": "#38bdf8",
                    "prop": "sword",
                    "bg": "desert",
                    "bgColor": "#f59e0b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "young adult in their 20s",
                    "occupation": "adventurer / traveler",
                    "build": "slender build, tense alert posture",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Débit vif et énergique",
                    "lie": "« Je suis bloqué ici et je ne serai jamais à la hauteur de mon père. »",
                    "need": "Faire confiance à son intuition et à la Force plutôt qu'à son impulsivité.",
                    "fear": "Devenir comme Dark Vador ou échouer à sauver ses amis",
                    "defenseMechanism": "Impulsivité et passage à l'action immédiat",
                    "moralCode": "Protéger ses amis et défendre la liberté contre l'Empire",
                    "secret": "Ignore au départ sa véritable filiation avec Dark Vador",
                    "attachmentStyle": "Protecteur : prêt à tout risquer pour les siens",
                    "psychProfile": "Type 2/7 — Idéaliste courageux"
                }
            },
            {
                "name": "Neo (Thomas Anderson)",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Informaticien aliéné qui doute de sa propre réalité avant d'accepter son rôle d'Élu.",
                "wound": "Sentiment diffus de vivre dans un mensonge et peur de ne pas être à la hauteur de la prophétie.",
                "arc": "D'employé passif qui refuse l'appel à être libéré capable de réécrire les règles de la Matrice.",
                "keyScene": "Avale la pilule rouge puis, au climax, arrête les balles en voyant le code vert.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "serious",
                    "eyeColor": "#1e293b",
                    "mouth": "neutral",
                    "hair": "short",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "sunglasses",
                    "hat": "none",
                    "outfit": "trench",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#10b981",
                    "prop": "phone",
                    "bg": "city",
                    "bgColor": "#10b981"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "scientist / engineer",
                    "build": "slender build, tense alert posture",
                    "trait": "Calme, lucide et analytique",
                    "voice": "Voix posée et grave",
                    "lie": "« Je ne suis qu'un programmeur ordinaire, pas l'Élu. »",
                    "need": "Croire pleinement en sa liberté intérieure pour transcender la Matrice.",
                    "fear": "Rester prisonnier d'une illusion et condamner Morpheus",
                    "defenseMechanism": "Détachement analytique et doute rationnel",
                    "moralCode": "Libérer les esprits humains de l'asservissement",
                    "secret": "Mène une double vie de hacker nocturne",
                    "attachmentStyle": "Évitant au départ, puis profondément loyal envers Trinity",
                    "psychProfile": "Type 5 — L'Observateur"
                }
            },
            {
                "name": "Indiana Jones",
                "work": "Les Aventuriers de l'Arche perdue (1981)",
                "genre": "Aventure",
                "roleSummary": "Archéologue brillant et débrouillard qui doit reconnaître ses limites humaines face au sacré.",
                "wound": "Phobie viscérale des serpents et difficulté à s'engager durablement (rupture avec Marion).",
                "arc": "Du rationaliste sceptique persuadé de tout contrôler par l'astuce à l'homme humble qui ferme les yeux devant l'Arche.",
                "keyScene": "Dans le Puits des Âmes puis sur l'île : choisit de fermer les yeux pour sauver Marion.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#e5b384",
                    "eyes": "serious",
                    "eyeColor": "#78350f",
                    "mouth": "smirk",
                    "hair": "short",
                    "hairColor": "#3b2416",
                    "facial": "stubble",
                    "glasses": "none",
                    "hat": "cowboy",
                    "hatColor": "#78350f",
                    "outfit": "jacket",
                    "outfitColor": "#78350f",
                    "outfitAccent": "#d97706",
                    "prop": "book",
                    "bg": "desert",
                    "bgColor": "#f59e0b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "adventurer / traveler",
                    "build": "athletic build, upright confident posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Je peux tout contrôler par l'astuce et je n'ai besoin de personne. »",
                    "need": "Accepter sa vulnérabilité et l'humilité face au sacré.",
                    "fear": "Phobie viscérale des serpents et peur de l'engagement durable",
                    "defenseMechanism": "Humour sarcastique et improvisation sous pression",
                    "moralCode": "Préserver le patrimoine pour l'humanité (« Sa place est dans un musée ! »)",
                    "secret": "Craint de ressembler à son rival cynique Belloq",
                    "attachmentStyle": "Évitant / Indépendant",
                    "psychProfile": "Type 7/8 — Aventurier Challenger"
                }
            },
            {
                "name": "Chihiro Ogino",
                "work": "Le Voyage de Chihiro (2001)",
                "genre": "Animation",
                "roleSummary": "Fillette craintive et boudeuse projetée dans le monde des esprits qui gagne en courage pour sauver ses parents.",
                "wound": "Peur du changement (déménagement) et dépendance totale à ses parents.",
                "arc": "D'enfant apeurée qui perd son nom (« Sen ») à jeune fille autonome, empathique et courageuse.",
                "keyScene": "Réussit l'épreuve finale de Yubaba en devinant qu'aucun des cochons n'est l'un de ses parents.",
                "spStudioConfig": {
                    "body": "kid",
                    "skinColor": "#fde2c8",
                    "eyes": "wide",
                    "eyeColor": "#3b2416",
                    "mouth": "neutral",
                    "hair": "bun",
                    "hairColor": "#3b2416",
                    "facial": "blush",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#f472b6",
                    "outfitAccent": "#f8fafc",
                    "prop": "none",
                    "bg": "forest",
                    "bgColor": "#10b981"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "child around 10 years old",
                    "occupation": "student / apprentice",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Doux, empathique mais résilient",
                    "voice": "Voix douce, légèrement hésitante",
                    "lie": "« Je suis trop petite et fragile pour affronter le changement seule. »",
                    "need": "Gagner en autonomie, en courage et se souvenir de qui elle est.",
                    "fear": "Perdre ses parents et oublier son propre nom",
                    "defenseMechanism": "Repli initial suivi d'une persévérance douce et empathique",
                    "moralCode": "Refus de la cupidité et compassion envers les êtres seuls",
                    "secret": "Garde précieusement sa carte de départ pour ne pas oublier son nom",
                    "attachmentStyle": "Anxieux au départ, évoluant vers un attachement sécure",
                    "psychProfile": "Type 6/9 — Sensible résiliente"
                }
            },
            {
                "name": "Frodon Sacquet",
                "work": "Le Seigneur des Anneaux (2001-2003)",
                "genre": "Fantasy",
                "roleSummary": "Héros ordinaire et humble chargé du fardeau le plus lourd : détruire l'Anneau Unique.",
                "wound": "Attachement paisible à la Comté et corruption progressive de son esprit par l'Anneau.",
                "arc": "Du Hobbit insouciant au porteur brisé mais résilient qui mène la quête jusqu'à la Montagne du Destin.",
                "keyScene": "Se porte volontaire au Conseil d'Elrond alors que les grands guerriers se disputent.",
                "spStudioConfig": {
                    "body": "kid",
                    "skinColor": "#fde2c8",
                    "eyes": "normal",
                    "eyeColor": "#0ea5e9",
                    "mouth": "neutral",
                    "hair": "curly",
                    "hairColor": "#3b2416",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "cape",
                    "outfitColor": "#059669",
                    "outfitAccent": "#fbbf24",
                    "prop": "sword",
                    "bg": "forest",
                    "bgColor": "#065f46"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "young adult in their 20s",
                    "occupation": "adventurer / traveler",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Doux, empathique mais résilient",
                    "voice": "Voix douce, légèrement hésitante",
                    "lie": "« Je dois porter ce fardeau seul pour protéger mes amis. »",
                    "need": "Accepter le soutien indéfectible de Sam pour survivre à la corruption.",
                    "fear": "Céder au pouvoir de l'Anneau et devenir comme Gollum",
                    "defenseMechanism": "Endurance silencieuse et isolement protecteur",
                    "moralCode": "Compassion et pitié même envers les créatures brisées",
                    "secret": "Sent l'Anneau grignoter peu à peu sa volonté",
                    "attachmentStyle": "Protecteur et profondément fidèle",
                    "psychProfile": "Type 9 — Le Médiateur"
                }
            }
        ]
    },
    "Mentor": {
        "intro": "Le Mentor éclaire la route, transmet un savoir, un don ou un outil symbolique, mais ne peut pas accomplir la quête à la place du Héros.",
        "examples": [
            {
                "name": "Obi-Wan Kenobi",
                "work": "Star Wars IV : Un nouvel espoir (1977)",
                "genre": "Science-Fiction",
                "roleSummary": "Vieux chevalier Jedi ermite qui initie Luke à la Force et lui remet le sabre laser de son père.",
                "wound": "Porte la culpabilité de la chute d'Anakin Skywalker vers le Côté Obscur.",
                "arc": "Se sacrifie volontairement face à Dark Vador pour permettre la fuite de Luke et continuer à le guider en esprit.",
                "keyScene": "Remet le sabre laser dans sa hutte sur Tatooine puis s'efface dans son duel sur l'Étoile Noire.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "normal",
                    "eyeColor": "#38bdf8",
                    "mouth": "smile",
                    "hair": "short",
                    "hairColor": "#e2e8f0",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "hood",
                    "hatColor": "#78350f",
                    "outfit": "cape",
                    "outfitColor": "#78350f",
                    "outfitAccent": "#38bdf8",
                    "prop": "sword",
                    "bg": "desert",
                    "bgColor": "#b45309"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "elderly person in their 70s",
                    "occupation": "leader / dignitary",
                    "build": "graceful poised bearing",
                    "trait": "Calme, lucide et analytique",
                    "voice": "Voix posée et grave",
                    "lie": "« Mon échec passé avec Anakin m'oblige à rester en retrait. »",
                    "need": "Transmettre le flambeau à Luke et lui faire confiance.",
                    "fear": "Voir Luke basculer à son tour vers le Côté Obscur",
                    "defenseMechanism": "Sérénité stoïque et retenue diplomatique",
                    "moralCode": "Sagesse Jedi et défense pacifique de l'équilibre",
                    "secret": "Cache au départ la vérité sur le destin d'Anakin",
                    "attachmentStyle": "Protecteur et bienveillant à distance",
                    "psychProfile": "Type 1/5 — Sage intègre"
                }
            },
            {
                "name": "Gandalf",
                "work": "Le Seigneur des Anneaux (2001-2003)",
                "genre": "Fantasy",
                "roleSummary": "Magicien sage qui révèle la nature de l'Anneau Unique et pousse Frodon hors de la Comté.",
                "wound": "Conscient de la tentation de l'Anneau, il refuse lui-même de le porter de peur de devenir un tyran.",
                "arc": "Tombe face au Balrog dans la Moria (laissant la Communauté grandir seule) avant de renaître en Gandalf le Blanc.",
                "keyScene": "« Vous ne passerez pas ! » sur le pont de Khazad-dûm pour sauver la Communauté.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "serious",
                    "eyeColor": "#94a3b8",
                    "mouth": "neutral",
                    "hair": "long",
                    "hairColor": "#e2e8f0",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "cowboy",
                    "hatColor": "#334155",
                    "outfit": "cape",
                    "outfitColor": "#334155",
                    "outfitAccent": "#fbbf24",
                    "prop": "wand",
                    "bg": "forest",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "elderly person in their 70s",
                    "occupation": "leader / dignitary",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Charismatique et mystérieux",
                    "voice": "Voix posée et grave",
                    "lie": "« Je ne dois jamais toucher l'Anneau sous peine de détruire ce que je protège. »",
                    "need": "Rallier les peuples libres et faire confiance aux plus humbles.",
                    "fear": "Céder à la tentation du pouvoir absolu",
                    "defenseMechanism": "Humour énigmatique et autorité bienveillante",
                    "moralCode": "Ne jamais dominer par la force, mais inspirer l'espoir",
                    "secret": "Porte secrètement l'anneau de feu Narya",
                    "attachmentStyle": "Protecteur / Paternaliste",
                    "psychProfile": "Type 5/8 — Guide visionnaire"
                }
            },
            {
                "name": "Morpheus",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Capitaine visionnaire qui libère Neo de l'illusion et lui apprend à libérer son esprit.",
                "wound": "Obsédé par la prophétie de l'Élu, prêt à sacrifier sa propre vie pour sa foi en Neo.",
                "arc": "Passe du maître qui enseigne le combat dans le dojo au captif que Neo doit sauver pour s'émanciper.",
                "keyScene": "Propose le choix irréversible entre la pilule bleue et la pilule rouge.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#6b4026",
                    "eyes": "serious",
                    "eyeColor": "#0f172a",
                    "mouth": "neutral",
                    "hair": "none",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "sunglasses",
                    "hat": "none",
                    "outfit": "trench",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#10b981",
                    "prop": "none",
                    "bg": "city",
                    "bgColor": "#0f172a"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "mature person in their 50s",
                    "occupation": "leader / dignitary",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Charismatique et mystérieux",
                    "voice": "Voix posée et grave",
                    "lie": "« Seule ma foi en la prophétie peut sauver Sion. »",
                    "need": "Laisser Neo trouver sa propre voie au-delà de l'enseignement.",
                    "fear": "Perdre Sion et voir l'humanité rester endormie",
                    "defenseMechanism": "Foi inébranlable et calme absolu",
                    "moralCode": "Offrir la vérité sans jamais la forcer (la pilule rouge)",
                    "secret": "Prêt à se sacrifier pour protéger les codes de Sion",
                    "attachmentStyle": "Protecteur et inspirant",
                    "psychProfile": "Type 8 — Le Challenger"
                }
            },
            {
                "name": "Haymitch Abernathy",
                "work": "Hunger Games (2012)",
                "genre": "Dystopie",
                "roleSummary": "Mentor cynique et cabossé : ancien vainqueur alcoolique qui enseigne à Katniss les règles politiques de l'arène.",
                "wound": "Traumatisé par sa propre victoire sanglante et la perte des tributs qu'il n'a pas pu sauver.",
                "arc": "Sort de son apathie pour devenir un stratège dévoué et le soutien vital de Katniss et Peeta.",
                "keyScene": "Conseille à Katniss de séduire les sponsors et lui envoie des vivres au moment critique.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "tired",
                    "eyeColor": "#38bdf8",
                    "mouth": "smirk",
                    "hair": "fringe",
                    "hairColor": "#d9a441",
                    "facial": "stubble",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "jacket",
                    "outfitColor": "#334155",
                    "outfitAccent": "#fbbf24",
                    "prop": "coffee",
                    "bg": "studio",
                    "bgColor": "#334155"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "mature person in their 50s",
                    "occupation": "rebel / outcast",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Tous mes tributs finissent par mourir, inutile de m'attacher. »",
                    "need": "Retrouver un sens à sa survie en aidant Katniss à briser le système.",
                    "fear": "Revivre la perte de jeunes tributs qu'il n'a pas su sauver",
                    "defenseMechanism": "Cynisme, sarcasme et refuge dans l'alcool",
                    "moralCode": "Tromper le Capitole pour garder ses protégés en vie",
                    "secret": "Cache une profonde loyauté derrière son apparente indifférence",
                    "attachmentStyle": "Évitant par trauma, profondément dévoué en secret",
                    "psychProfile": "Type 6/8 — Stratège désabusé"
                }
            },
            {
                "name": "Mufasa",
                "work": "Le Roi Lion (1994)",
                "genre": "Animation",
                "roleSummary": "Roi bienveillant qui enseigne à Simba le « Cycle de la Vie » et le sens des responsabilités.",
                "wound": "Sa confiance fraternelle envers Scar le rend vulnérable à la trahison.",
                "arc": "Sa disparition précoce brise le monde ordinaire de Simba, mais sa voix dans les étoiles rappelle au héros qui il est.",
                "keyScene": "Apparition dans les nuages à l'Épreuve Suprême : « Souviens-toi qui tu es. »",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#e5b384",
                    "eyes": "normal",
                    "eyeColor": "#d97706",
                    "mouth": "smile",
                    "hair": "curly",
                    "hairColor": "#c2410c",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "crown",
                    "hatColor": "#fbbf24",
                    "outfit": "cape",
                    "outfitColor": "#b45309",
                    "outfitAccent": "#fbbf24",
                    "prop": "none",
                    "bg": "desert",
                    "bgColor": "#f59e0b"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "mature person in their 50s",
                    "occupation": "leader / dignitary",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Calme, lucide et analytique",
                    "voice": "Voix posée et grave",
                    "lie": "« Mon frère Scar reste ma famille et ne franchira pas l'irréparable. »",
                    "need": "Préparer Simba à régner avec humilité et respect de la vie.",
                    "fear": "Voir son fils en danger ou la Terre des Lions sombrer dans le chaos",
                    "defenseMechanism": "Sagesse royale et force contenue",
                    "moralCode": "Respect sacré du Cycle de la Vie",
                    "secret": "Sa confiance fraternelle est son seul angle mort",
                    "attachmentStyle": "Sécure et profondément protecteur",
                    "psychProfile": "Type 1/8 — Roi protecteur"
                }
            }
        ]
    },
    "Ombre": {
        "intro": "L'Ombre incarne l'antagoniste principal ou le côté sombre refoulé du Héros : elle est souvent persuadée d'avoir raison dans sa propre logique.",
        "examples": [
            {
                "name": "Dark Vador",
                "work": "Star Wars (1977-1983)",
                "genre": "Science-Fiction",
                "roleSummary": "Miroir sombre absolu de Luke : ce que le héros deviendrait s'il cédait à la colère et à la peur.",
                "wound": "Ancien Jedi brisé par la peur de perdre ceux qu'il aimait, enfermé dans son armure mécanique.",
                "arc": "Incarne la terreur impériale implacable avant de refléter le dilemme moral ultime de Luke.",
                "keyScene": "Révèle sa filiation à Luke sur Bespin après lui avoir tranché la main.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#cbd5e1",
                    "eyes": "angry",
                    "eyeColor": "#ef4444",
                    "mouth": "neutral",
                    "hair": "none",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "visor",
                    "hat": "helmet",
                    "hatColor": "#0f172a",
                    "outfit": "cape",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#ef4444",
                    "prop": "sword",
                    "bg": "space",
                    "bgColor": "#ef4444"
                },
                "studioMeta": {
                    "gender": "humanoid android",
                    "age": "mature person in their 50s",
                    "occupation": "leader / dignitary",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Voix posée et grave",
                    "lie": "« Il est trop tard pour moi : seul l'ordre impérial par la force compte. »",
                    "need": "Retrouver son humanité enfouie à travers l'amour de son fils.",
                    "fear": "Perdre encore ceux qu'il aime ou être trahi",
                    "defenseMechanism": "Colère glaciale et domination totale",
                    "moralCode": "L'ordre absolu au prix de la liberté",
                    "secret": "Reste intérieurement déchiré par le souvenir d'Anakin",
                    "attachmentStyle": "Fusionnel brisé devenu froid et contrôlant",
                    "psychProfile": "Type 8 — Le Challenger sombre"
                }
            },
            {
                "name": "L'Agent Smith",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Programme implacable incarnant le contrôle du système, animé d'une haine viscérale envers l'humanité.",
                "wound": "Se sent lui-même prisonnier de la Matrice et obsédé par le besoin d'en sortir.",
                "arc": "Poursuit Neo sans relâche et devient son opposé exact, obligeant le héros à dépasser la mort.",
                "keyScene": "Interrogatoire de Morpheus où il compare l'humanité à un virus.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#fde2c8",
                    "eyes": "angry",
                    "eyeColor": "#0f172a",
                    "mouth": "frown",
                    "hair": "short",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "sunglasses",
                    "hat": "none",
                    "outfit": "suit",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#10b981",
                    "prop": "none",
                    "bg": "city",
                    "bgColor": "#065f46"
                },
                "studioMeta": {
                    "gender": "humanoid android",
                    "age": "adult in their 30s",
                    "occupation": "investigator / detective",
                    "build": "athletic build, upright confident posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« L'humanité est un virus qui doit être éradiqué pour restaurer l'ordre. »",
                    "need": "Échapper lui-même à sa prison numérique.",
                    "fear": "Rester éternellement piégé dans la Matrice au contact des humains",
                    "defenseMechanism": "Rationalisation froide et violence implacable",
                    "moralCode": "Contrôle absolu et élimination de toute anomalie",
                    "secret": "Déteste la Matrice presque autant que les humains",
                    "attachmentStyle": "Hostile et obsédé par son adversaire Neo",
                    "psychProfile": "Type 1 — Perfectionniste extrême"
                }
            },
            {
                "name": "Scar",
                "work": "Le Roi Lion (1994)",
                "genre": "Animation",
                "roleSummary": "Oncle jaloux et machiavélique qui usurpe le trône et manipule la culpabilité de Simba.",
                "wound": "Rongé par le ressentiment d'être né second et privé du pouvoir royal.",
                "arc": "Conduit la Terre des Lions à la ruine par son égoïsme, révélant sa lâcheté lors du duel final.",
                "keyScene": "Précipite Mufasa dans le ravin (« Longue vie au roi ») puis fait porter la faute à Simba.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#c98b5b",
                    "eyes": "angry",
                    "eyeColor": "#10b981",
                    "mouth": "smirk",
                    "hair": "fringe",
                    "hairColor": "#14161a",
                    "facial": "scar",
                    "glasses": "none",
                    "hat": "crown",
                    "hatColor": "#78350f",
                    "outfit": "trench",
                    "outfitColor": "#78350f",
                    "outfitAccent": "#ef4444",
                    "prop": "none",
                    "bg": "desert",
                    "bgColor": "#831843"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "mature person in their 50s",
                    "occupation": "leader / dignitary",
                    "build": "slender build, tense alert posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Ma supériorité intellectuelle me donne droit au trône par tous les moyens. »",
                    "need": "Accepter sa place sans être consumé par l'envie.",
                    "fear": "Être éclipsé ou humilié par Mufasa et Simba",
                    "defenseMechanism": "Manipulation cynique et flatterie empoisonnée",
                    "moralCode": "La fin justifie les moyens et la trahison",
                    "secret": "A assassiné Mufasa de sang-froid",
                    "attachmentStyle": "Manipulateur et méfiant",
                    "psychProfile": "Type 3/4 — Envieux calculateur"
                }
            },
            {
                "name": "Le Joker",
                "work": "The Dark Knight (2008)",
                "genre": "Thriller / Super-héros",
                "roleSummary": "Agent du chaos pur conçu pour briser la ligne rouge morale de Batman et corrompre Gotham.",
                "wound": "Nihilisme absolu : veut prouver que même le plus vertueux peut sombrer dans la folie.",
                "arc": "Pousse Batman dans ses retranchements éthiques sans jamais chercher ni argent ni pouvoir classique.",
                "keyScene": "Interrogatoire au commissariat : « Tu me complètes. »",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#f8fafc",
                    "eyes": "angry",
                    "eyeColor": "#0f172a",
                    "mouth": "laugh",
                    "hair": "spiky",
                    "hairColor": "#10b981",
                    "facial": "scar",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "suit",
                    "outfitColor": "#7c3aed",
                    "outfitAccent": "#10b981",
                    "prop": "none",
                    "bg": "city",
                    "bgColor": "#4c1d95"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "rebel / outcast",
                    "build": "slender build, tense alert posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix feutrée et mystérieuse",
                    "lie": "« Il suffit d'une mauvaise journée pour rendre n'importe qui fou. »",
                    "need": "Prouver que le chaos est la seule vérité du monde.",
                    "fear": "Être ignoré ou voir la bonté humaine résister à ses tests",
                    "defenseMechanism": "Humour macabre et chaos imprévisible",
                    "moralCode": "Aucune règle : briser les illusions morales de la société",
                    "secret": "Change sans cesse la version de l'origine de ses cicatrices",
                    "attachmentStyle": "Obsessionnel envers son opposé Batman",
                    "psychProfile": "Type 7 sombre — Agent du chaos"
                }
            },
            {
                "name": "René Belloq",
                "work": "Les Aventuriers de l'Arche perdue (1981)",
                "genre": "Aventure",
                "roleSummary": "Archéologue rival brillant et cynique qui vend son savoir aux nazis : le double immoral d'Indiana Jones.",
                "wound": "Orgueil démesuré et jalousie professionnelle envers les exploits d'Indiana.",
                "arc": "Devance Indiana à plusieurs reprises avant d'être anéanti par son propre orgueil devant l'Arche.",
                "keyScene": "Confie à Indiana dans un bar du Caire : « Je ne suis qu'un sombre reflet de toi-même. »",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "serious",
                    "eyeColor": "#3b2416",
                    "mouth": "smirk",
                    "hair": "short",
                    "hairColor": "#3b2416",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "cowboy",
                    "hatColor": "#f8fafc",
                    "outfit": "suit",
                    "outfitColor": "#e2e8f0",
                    "outfitAccent": "#d97706",
                    "prop": "book",
                    "bg": "desert",
                    "bgColor": "#b45309"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "scientist / engineer",
                    "build": "graceful poised bearing",
                    "trait": "Charismatique et mystérieux",
                    "voice": "Voix posée et grave",
                    "lie": "« L'Histoire appartient à celui qui ose s'allier au plus puissant. »",
                    "need": "Reconnaître que le savoir ne s'achète pas au prix de son âme.",
                    "fear": "Rester dans l'ombre des découvertes d'Indiana Jones",
                    "defenseMechanism": "Arrogance intellectuelle et charme raffiné",
                    "moralCode": "Pragmatisme extrême : tout est permis pour la gloire",
                    "secret": "Sait qu'il n'est qu'un reflet corrompu d'Indiana",
                    "attachmentStyle": "Opportuniste et séducteur",
                    "psychProfile": "Type 3 — Le Battant cynique"
                }
            }
        ]
    },
    "Métamorphe": {
        "intro": "Le Métamorphe introduit le doute, la séduction ou le mystère : sa loyauté semble changeante jusqu'à ce que son vrai visage se révèle.",
        "examples": [
            {
                "name": "Severus Rogue",
                "work": "Harry Potter (2001-2011)",
                "genre": "Fantasy",
                "roleSummary": "Professeur glacial et ambigu que Harry soupçonne sans cesse de trahison, jusqu'à la révélation finale.",
                "wound": "Amour perdu pour Lily Potter et culpabilité d'avoir jadis servi Voldemort.",
                "arc": "Passe d'ennemi apparent à agent double le plus loyal et tragique de la saga.",
                "keyScene": "Ses souvenirs dans la Pensine révélant qu'il a protégé Harry depuis le début (« Always »).",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "serious",
                    "eyeColor": "#0f172a",
                    "mouth": "frown",
                    "hair": "long",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "trench",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#334155",
                    "prop": "wand",
                    "bg": "studio",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "scientist / engineer",
                    "build": "slender build, tense alert posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« Personne ne doit jamais voir ma vraie loyauté ni ma souffrance. »",
                    "need": "Honorer la mémoire de Lily en protégeant Harry jusqu'au bout.",
                    "fear": "Que son double jeu soit découvert avant la victoire finale",
                    "defenseMechanism": "Froideur cinglante et masque impénétrable",
                    "moralCode": "Fidélité absolue à une promesse secrète",
                    "secret": "Protège secrètement Harry depuis sa naissance par amour pour Lily",
                    "attachmentStyle": "Évitant et rongé par un amour perdu",
                    "psychProfile": "Type 5/4 — Secret et tragique"
                }
            },
            {
                "name": "Gollum / Sméagol",
                "work": "Le Seigneur des Anneaux (2002-2003)",
                "genre": "Fantasy",
                "roleSummary": "Guide déchiré entre sa part docile (Sméagol) et sa part traîtresse obsédée par l'Anneau (Gollum).",
                "wound": "Esprit brisé par cinq siècles de possession par l'Anneau Unique.",
                "arc": "Oscille constamment entre allié précieux et traître mortel, incarnant le futur possible de Frodon.",
                "keyScene": "Dialogue schizophrène au bord de l'eau où Sméagol tente de chasser Gollum.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#cbd5e1",
                    "eyes": "wide",
                    "eyeColor": "#38bdf8",
                    "mouth": "pout",
                    "hair": "none",
                    "hairColor": "#3b2416",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "tshirt",
                    "outfitColor": "#334155",
                    "outfitAccent": "#fbbf24",
                    "prop": "none",
                    "bg": "forest",
                    "bgColor": "#0f172a"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "elderly person in their 70s",
                    "occupation": "rebel / outcast",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix feutrée et mystérieuse",
                    "lie": "« Le Précieux est la seule chose qui compte au monde. »",
                    "need": "Retrouver un semblant de paix et d'identité en tant que Sméagol.",
                    "fear": "Perdre à jamais l'Anneau Unique",
                    "defenseMechanism": "Clivage mental et ruse servile",
                    "moralCode": "Prêt à toute trahison pour récupérer l'Anneau",
                    "secret": "Mène Frodon tout droit dans le piège d'Arachne",
                    "attachmentStyle": "Obsessionnel et profondément méfiant",
                    "psychProfile": "Type 6/4 — Clivé et paranoïaque"
                }
            },
            {
                "name": "Han Solo",
                "work": "Star Wars IV : Un nouvel espoir (1977)",
                "genre": "Science-Fiction",
                "roleSummary": "Contrebandier cynique et mercenaire qui prétend ne se battre que pour l'argent avant de choisir son camp.",
                "wound": "Méfiance envers les grandes causes et dette mortelle envers Jabba le Hutt.",
                "arc": "Quitte la rébellion avec sa récompense avant de revenir in extremis couvrir Luke dans la tranchée.",
                "keyScene": "Surgit dans le Faucon Millenium au climax pour dégager Dark Vador et permettre le tir de Luke.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "normal",
                    "eyeColor": "#78350f",
                    "mouth": "smirk",
                    "hair": "short",
                    "hairColor": "#7c4a26",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "jacket",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#f8fafc",
                    "prop": "none",
                    "bg": "space",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "adventurer / traveler",
                    "build": "athletic build, upright confident posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Je ne me bats que pour mon argent et ma propre peau. »",
                    "need": "S'engager pour une cause et une famille qui le dépassent.",
                    "fear": "Perdre son indépendance et finir capturé par Jabba",
                    "defenseMechanism": "Bravade, ironie et fuite avant l'attachement",
                    "moralCode": "Loyauté cachée envers ses vrais amis malgré son cynisme",
                    "secret": "Tient bien plus à Luke et Leia qu'il ne veut l'admettre",
                    "attachmentStyle": "Évitant qui finit par s'engager pleinement",
                    "psychProfile": "Type 7/8 — Mercenaire au grand cœur"
                }
            },
            {
                "name": "Haku",
                "work": "Le Voyage de Chihiro (2001)",
                "genre": "Animation",
                "roleSummary": "Jeune garçon mystérieux, à la fois protecteur secret de Chihiro et bras droit froid de la sorcière Yubaba.",
                "wound": "A oublié son vrai nom et son identité d'esprit de la rivière Kohaku pour apprendre la magie.",
                "arc": "Oscille entre ange gardien et dragon blessé sous emprise, jusqu'à ce que Chihiro le libère.",
                "keyScene": "Chihiro lui rend son véritable nom en plein vol, brisant le sortilège.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "serious",
                    "eyeColor": "#065f46",
                    "mouth": "neutral",
                    "hair": "bob",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#f8fafc",
                    "outfitAccent": "#06b6d4",
                    "prop": "none",
                    "bg": "sky",
                    "bgColor": "#38bdf8"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "teenager around 17 years old",
                    "occupation": "student / apprentice",
                    "build": "graceful poised bearing",
                    "trait": "Charismatique et mystérieux",
                    "voice": "Voix posée et grave",
                    "lie": "« Je dois obéir à Yubaba pour devenir plus puissant. »",
                    "need": "Retrouver son vrai nom pour se libérer de l'emprise de Yubaba.",
                    "fear": "Oublier définitivement qui il est et rester esclave",
                    "defenseMechanism": "Froideur officielle en public, protection secrète en privé",
                    "moralCode": "Protéger Chihiro au péril de sa propre vie",
                    "secret": "Est l'esprit de la rivière Kohaku qui a sauvé Chihiro enfant",
                    "attachmentStyle": "Protecteur et discret",
                    "psychProfile": "Type 1/5 — Gardien secret"
                }
            },
            {
                "name": "Cypher",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Membre de l'équipage du Nebuchadnezzar en apparence amical, qui pactise en secret avec l'Agent Smith.",
                "wound": "Regrette d'avoir pris la pilule rouge et préfère le confort d'une illusion savoureuse à la vérité.",
                "arc": "Sa trahison brutale au point médian décime l'équipage et déclenche la capture de Morpheus.",
                "keyScene": "Dîne au restaurant avec l'Agent Smith : « L'ignorance, c'est le bonheur. »",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f6cfa6",
                    "eyes": "tired",
                    "eyeColor": "#3b2416",
                    "mouth": "smirk",
                    "hair": "none",
                    "hairColor": "#14161a",
                    "facial": "stubble",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "jacket",
                    "outfitColor": "#334155",
                    "outfitAccent": "#ef4444",
                    "prop": "coffee",
                    "bg": "city",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "rebel / outcast",
                    "build": "athletic build, upright confident posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« L'ignorance est le bonheur : mieux vaut un mensonge confortable. »",
                    "need": "Assumer le prix de sa liberté au lieu de trahir les siens.",
                    "fear": "Passer sa vie dans la misère du monde réel",
                    "defenseMechanism": "Cynisme amer et double jeu",
                    "moralCode": "Son confort personnel avant la vie de son équipage",
                    "secret": "Négocie en secret avec l'Agent Smith la capture de Morpheus",
                    "attachmentStyle": "Méfiant et rancunier",
                    "psychProfile": "Type 7/3 — Hédoniste désillusionné"
                }
            }
        ]
    },
    "Gardien du Seuil": {
        "intro": "Le Gardien du Seuil barre l'accès au Monde Extraordinaire ou à une étape clé : il teste la détermination et les compétences du Héros.",
        "examples": [
            {
                "name": "Le Balrog de Morgoth",
                "work": "Le Seigneur des Anneaux (2001)",
                "genre": "Fantasy",
                "roleSummary": "Démon ancien de feu et d'ombre gardant les profondeurs des mines de la Moria.",
                "wound": "Force primordiale destructrice qui interdit le passage vers la suite du voyage.",
                "arc": "Force la Communauté à payer un prix terrible (la chute de Gandalf) pour franchir le seuil.",
                "keyScene": "Confrontation titanesque sur le pont étroit de Khazad-dûm.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#9c613b",
                    "eyes": "angry",
                    "eyeColor": "#ef4444",
                    "mouth": "frown",
                    "hair": "spiky",
                    "hairColor": "#c2410c",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "cape",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#ef4444",
                    "prop": "sword",
                    "bg": "studio",
                    "bgColor": "#b45309"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "elderly person in their 70s",
                    "occupation": "rebel / outcast",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Voix posée et grave",
                    "lie": "« Nul ne traverse les profondeurs de la Moria sans périr. »",
                    "need": "Incarner l'épreuve de feu qui forge la Communauté.",
                    "fear": "Aucune — force primordiale d'ombre et de flamme",
                    "defenseMechanism": "Passage en force destructeur",
                    "moralCode": "Terreur ancienne et garde impitoyable du gouffre",
                    "secret": "Réveillé par la cupidité des Nains dans les mines",
                    "attachmentStyle": "Aucun — entité élémentaire",
                    "psychProfile": "Type 8 — Force implacable"
                }
            },
            {
                "name": "Yubaba",
                "work": "Le Voyage de Chihiro (2001)",
                "genre": "Animation",
                "roleSummary": "Sorcière autoritaire dirigeant les bains publics qui impose des règles strictes et vole le nom des arrivants.",
                "wound": "Obsédée par l'or, le contrôle et son bébé géant Boh.",
                "arc": "Soumet Chihiro à des épreuves de travail et de mémoire avant d'être contrainte de respecter son propre contrat.",
                "keyScene": "Signature du contrat où elle efface les caractères du nom de Chihiro.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#fde2c8",
                    "eyes": "angry",
                    "eyeColor": "#1e293b",
                    "mouth": "frown",
                    "hair": "bun",
                    "hairColor": "#e2e8f0",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#fbbf24",
                    "prop": "none",
                    "bg": "stage",
                    "bgColor": "#831843"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "elderly person in their 70s",
                    "occupation": "leader / dignitary",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« L'or et le contrôle absolu garantissent la survie de mes bains. »",
                    "need": "Respecter la parole donnée et le courage des plus petits.",
                    "fear": "Perdre son or ou voir son bébé Boh lui échapper",
                    "defenseMechanism": "Colère tonitruante et contrats pièges",
                    "moralCode": "Respect strict de la lettre des contrats magiques",
                    "secret": "Possède une sœur jumelle bienveillante, Zeniba",
                    "attachmentStyle": "Hyper-protectrice et étouffante envers Boh",
                    "psychProfile": "Type 8 — Dirigeante autoritaire"
                }
            },
            {
                "name": "Les Agents de la Matrice",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Sentinelles numériques surhumaines qui verrouillent toutes les portes entre le monde illusoire et le réel.",
                "wound": "Programmes de sécurité sans pitié dédiés à l'élimination de toute anomalie.",
                "arc": "Intimident Neo dès l'Acte I (scène du bureau) puis testent sa vitesse et sa foi jusqu'au duel du métro.",
                "keyScene": "Scène d'interrogatoire où la bouche de Neo se scelle pour le réduire au silence.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#fde2c8",
                    "eyes": "serious",
                    "eyeColor": "#0f172a",
                    "mouth": "neutral",
                    "hair": "short",
                    "hairColor": "#3b2416",
                    "facial": "none",
                    "glasses": "sunglasses",
                    "hat": "none",
                    "outfit": "suit",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#06b6d4",
                    "prop": "phone",
                    "bg": "city",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "humanoid android",
                    "age": "adult in their 30s",
                    "occupation": "investigator / detective",
                    "build": "athletic build, upright confident posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« Toute anomalie humaine doit être neutralisée. »",
                    "need": "Tester jusqu'où Neo est prêt à aller pour s'éveiller.",
                    "fear": "Perdre le contrôle du système",
                    "defenseMechanism": "Sur-contrôle et force impersonnelle",
                    "moralCode": "Exécution froide du protocole de sécurité",
                    "secret": "Peuvent posséder n'importe quel corps encore branché",
                    "attachmentStyle": "Aucun — programmes de contrôle",
                    "psychProfile": "Type 1 — Exécuteurs stricts"
                }
            },
            {
                "name": "Les Stormtroopers à Mos Eisley",
                "work": "Star Wars IV : Un nouvel espoir (1977)",
                "genre": "Science-Fiction",
                "roleSummary": "Patrouilles impériales qui bloquent l'accès au spatioport et traquent les droïdes avant le décollage.",
                "wound": "Bras armé impersonnel de l'ordre totalitaire qui empêche de quitter le Monde Ordinaire.",
                "arc": "Obligent Luke et Obi-Wan à ruser, recruter Han Solo et décoller sous le feu.",
                "keyScene": "Contrôle du landspeeder à l'entrée de Mos Eisley (« Ce ne sont pas ces droïdes que vous recherchez »).",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#f8fafc",
                    "eyes": "cyber",
                    "eyeColor": "#0f172a",
                    "mouth": "neutral",
                    "hair": "none",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "visor",
                    "hat": "helmet",
                    "hatColor": "#f8fafc",
                    "outfit": "scifi",
                    "outfitColor": "#f8fafc",
                    "outfitAccent": "#1e293b",
                    "prop": "none",
                    "bg": "desert",
                    "bgColor": "#f59e0b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "young adult in their 20s",
                    "occupation": "investigator / detective",
                    "build": "athletic build, upright confident posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« Les ordres impériaux ne se discutent pas. »",
                    "need": "Marquer la frontière dangereuse entre Tatooine et l'espace rebelle.",
                    "fear": "Manquer à la discipline impériale",
                    "defenseMechanism": "Obéissance rigide et contrôle armé",
                    "moralCode": "Application mécanique de la loi impériale",
                    "secret": "Facilement influençables par la Force d'Obi-Wan",
                    "attachmentStyle": "Conformiste",
                    "psychProfile": "Type 6 — Soldats obéissants"
                }
            },
            {
                "name": "Major Arnold Toht",
                "work": "Les Aventuriers de l'Arche perdue (1981)",
                "genre": "Aventure",
                "roleSummary": "Officier nazi glacial qui surgit au Népal pour s'emparer du médaillon et verrouiller la route vers l'Arche.",
                "wound": "Fanatisme sadique prêt à tout pour obtenir la clé du Puits des Âmes.",
                "arc": "Transforme la quête archéologique en lutte de survie sanglante dès le passage du premier seuil.",
                "keyScene": "Embuscade nocturne dans la taverne en flammes de Marion au Népal.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "angry",
                    "eyeColor": "#0f172a",
                    "mouth": "smirk",
                    "hair": "short",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "round",
                    "hat": "cowboy",
                    "hatColor": "#0f172a",
                    "outfit": "trench",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#ef4444",
                    "prop": "none",
                    "bg": "studio",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "investigator / detective",
                    "build": "slender build, tense alert posture",
                    "trait": "Froid, méthodique et calculateur",
                    "voice": "Ton sec, précis et autoritaire",
                    "lie": "« La terreur et la torture ouvrent toutes les portes. »",
                    "need": "Incarner le danger mortel dès le premier seuil de l'aventure.",
                    "fear": "Échouer dans sa mission et décevoir ses supérieurs",
                    "defenseMechanism": "Cruauté glaciale et ricanement",
                    "moralCode": "Fanatisme sans aucune limite morale",
                    "secret": "Porte l'empreinte brûlée du médaillon dans sa paume",
                    "attachmentStyle": "Sadique et détaché",
                    "psychProfile": "Type 6/8 — Fanatique impitoyable"
                }
            }
        ]
    },
    "Allié": {
        "intro": "L'Allié accompagne le Héros dans le Monde Extraordinaire, complète ses compétences, l'humanise et lui permet de ne pas sombrer dans la solitude.",
        "examples": [
            {
                "name": "Sam Gamegie",
                "work": "Le Seigneur des Anneaux (2001-2003)",
                "genre": "Fantasy",
                "roleSummary": "Jardinier loyal et courageux dont la fidélité indéfectible permet à Frodon d'aller au bout de sa mission.",
                "wound": "Se croit simple et sans grandeur face aux héros légendaires de la Communauté.",
                "arc": "De compagnon discret à véritable pilier moral qui porte physiquement Frodon vers le sommet.",
                "keyScene": "« Je ne peux pas le porter pour vous, mais je peux vous porter vous ! » sur la Montagne du Destin.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#f6cfa6",
                    "eyes": "happy",
                    "eyeColor": "#78350f",
                    "mouth": "smile",
                    "hair": "curly",
                    "hairColor": "#c2410c",
                    "facial": "freckles",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "cape",
                    "outfitColor": "#059669",
                    "outfitAccent": "#d97706",
                    "prop": "none",
                    "bg": "forest",
                    "bgColor": "#065f46"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "young adult in their 20s",
                    "occupation": "adventurer / traveler",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Doux, empathique mais résilient",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Je ne suis qu'un simple jardinier, pas un héros. »",
                    "need": "Réaliser que sa loyauté est la vraie force de la quête.",
                    "fear": "Perdre Frodon ou manquer à sa promesse faite à Gandalf",
                    "defenseMechanism": "Dévouement concret et bon sens terrien",
                    "moralCode": "Ne jamais abandonner un ami (« Je peux vous porter vous ! »)",
                    "secret": "Aime secrètement Rosie Chaumine dans la Comté",
                    "attachmentStyle": "Sécure et indéfectiblement loyal",
                    "psychProfile": "Type 2/6 — Loyaliste dévoué"
                }
            },
            {
                "name": "Hermione Granger",
                "work": "Harry Potter (2001-2011)",
                "genre": "Fantasy",
                "roleSummary": "Sorcière brillante et méthodique qui compense l'impulsivité de Harry par son savoir et sa préparation.",
                "wound": "Peur maladive de l'échec et rejet initial lié à son perfectionnisme.",
                "arc": "Apprend que l'amitié et le courage comptent autant que les livres, tout en sauvant le trio à maintes reprises.",
                "keyScene": "Résout l'énigme du Filet du Diable et prépare la survie du trio dans les Reliques de la Mort.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "normal",
                    "eyeColor": "#78350f",
                    "mouth": "smile",
                    "hair": "curly",
                    "hairColor": "#7c4a26",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "cape",
                    "outfitColor": "#1e293b",
                    "outfitAccent": "#e11d48",
                    "prop": "book",
                    "bg": "studio",
                    "bgColor": "#4c1d95"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "teenager around 17 years old",
                    "occupation": "student / apprentice",
                    "build": "slender build, tense alert posture",
                    "trait": "Calme, lucide et analytique",
                    "voice": "Débit vif et énergique",
                    "lie": "« Si je ne maîtrise pas parfaitement chaque règle, j'échouerai. »",
                    "need": "Faire confiance au courage et à l'amitié au-delà des livres.",
                    "fear": "L'échec, l'exclusion et perdre ses meilleurs amis",
                    "defenseMechanism": "Sur-préparation intellectuelle et planification",
                    "moralCode": "Justice, loyauté et défense des plus vulnérables",
                    "secret": "A effacé la mémoire de ses propres parents pour les protéger",
                    "attachmentStyle": "Protectrice et exigeante",
                    "psychProfile": "Type 1/5 — Perfectionniste brillante"
                }
            },
            {
                "name": "Trinity",
                "work": "Matrix (1999)",
                "genre": "Science-Fiction",
                "roleSummary": "Combattante d'élite et hackeuse qui guide Neo, combat à ses côtés et lui donne la force de croire en lui.",
                "wound": "Craint de révéler ses sentiments face à la prophétie de l'Oracle.",
                "arc": "Passe d'agent mystérieuse au lien affectif décisif qui ramène Neo à la vie au climax.",
                "keyScene": "Sauvetage de Morpheus dans le hall puis baiser qui réveille Neo face à l'Agent Smith.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "serious",
                    "eyeColor": "#0f172a",
                    "mouth": "neutral",
                    "hair": "short",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "sunglasses",
                    "hat": "none",
                    "outfit": "scifi",
                    "outfitColor": "#0f172a",
                    "outfitAccent": "#10b981",
                    "prop": "none",
                    "bg": "city",
                    "bgColor": "#0f172a"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "adult in their 30s",
                    "occupation": "rebel / outcast",
                    "build": "athletic build, upright confident posture",
                    "trait": "Déterminé mais tourmenté",
                    "voice": "Voix posée et grave",
                    "lie": "« Je dois cacher mes sentiments pour rester focalisée sur la mission. »",
                    "need": "Avouer son amour à Neo pour l'aider à croire en lui.",
                    "fear": "Perdre Neo et voir la prophétie échouer",
                    "defenseMechanism": "Maîtrise martiale et sang-froid absolu",
                    "moralCode": "Loyauté absolue envers Morpheus et Neo",
                    "secret": "L'Oracle lui a prédit qu'elle tomberait amoureuse de l'Élu",
                    "attachmentStyle": "Réservée mais passionnément dévouée",
                    "psychProfile": "Type 6/8 — Combattante loyale"
                }
            },
            {
                "name": "Chewbacca",
                "work": "Star Wars (1977-1983)",
                "genre": "Science-Fiction",
                "roleSummary": "Copilote Wookiee fidèle et puissant qui apporte force physique, mécanique et chaleur fraternelle au groupe.",
                "wound": "Loyauté absolue envers ses compagnons qui le pousse à prendre tous les risques.",
                "arc": "Sert de conscience loyale à Han Solo et de protecteur constant de l'équipage du Faucon Millenium.",
                "keyScene": "Pousse Han à sauver la princesse Leia et répare le Faucon en pleine poursuite.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#7c4a26",
                    "eyes": "normal",
                    "eyeColor": "#1e293b",
                    "mouth": "laugh",
                    "hair": "curly",
                    "hairColor": "#7c4a26",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "hoodie",
                    "outfitColor": "#78350f",
                    "outfitAccent": "#94a3b8",
                    "prop": "none",
                    "bg": "space",
                    "bgColor": "#0f172a"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "elderly person in their 70s",
                    "occupation": "adventurer / traveler",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Voix posée et grave",
                    "lie": "« Je grogne pour cacher mon grand cœur. »",
                    "need": "Protéger sa famille choisie à bord du Faucon Millenium.",
                    "fear": "Voir Han Solo ou ses amis trahis ou en danger",
                    "defenseMechanism": "Force protectrice et loyauté sans faille",
                    "moralCode": "Dette de vie et fidélité absolue envers ses compagnons",
                    "secret": "Est souvent la vraie conscience morale de Han Solo",
                    "attachmentStyle": "Sécure et hyper-protecteur",
                    "psychProfile": "Type 2/8 — Protecteur fidèle"
                }
            },
            {
                "name": "Marion Ravenwood",
                "work": "Les Aventuriers de l'Arche perdue (1981)",
                "genre": "Aventure",
                "roleSummary": "Partenaire vive, indépendante et tenace qui tient tête à Indiana et possède le médaillon clé de la quête.",
                "wound": "Rancune envers Indiana qui l'a abandonnée dix ans plus tôt.",
                "arc": "De tenancière solitaire en colère à complice résiliente affrontant nazis et pièges aux côtés d'Indiana.",
                "keyScene": "Tient tête aux hommes de Toht au Népal puis ruse avec Belloq dans la tente.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#f6cfa6",
                    "eyes": "normal",
                    "eyeColor": "#3b2416",
                    "mouth": "smirk",
                    "hair": "long",
                    "hairColor": "#3b2416",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#f8fafc",
                    "outfitAccent": "#e11d48",
                    "prop": "none",
                    "bg": "desert",
                    "bgColor": "#b45309"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "adult in their 30s",
                    "occupation": "adventurer / traveler",
                    "build": "athletic build, upright confident posture",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Débit vif et énergique",
                    "lie": "« Je n'ai besoin de personne pour survivre au bout du monde. »",
                    "need": "Pardonner la blessure passée et retrouver un vrai partenariat.",
                    "fear": "Être à nouveau abandonnée après avoir fait confiance",
                    "defenseMechanism": "Fierté, répartie cinglante et bravoure frontale",
                    "moralCode": "Indépendance et courage face aux brutes",
                    "secret": "N'a jamais cessé d'aimer Indiana malgré sa colère",
                    "attachmentStyle": "Méfiant puis passionnément loyal",
                    "psychProfile": "Type 8 — Indépendante tenace"
                }
            }
        ]
    },
    "Messager": {
        "intro": "Le Messager (personnage, objet ou événement) apporte la nouvelle ou le choc qui brise le statu quo et lance l'Appel de l'Aventure.",
        "examples": [
            {
                "name": "R2-D2",
                "work": "Star Wars IV : Un nouvel espoir (1977)",
                "genre": "Science-Fiction",
                "roleSummary": "Droïde astromécano porteur de l'hologramme de détresse de Leia et des plans secrets de l'Étoile Noire.",
                "wound": "Vulnérable et petit, mais obstiné à accomplir sa mission coûte que coûte.",
                "arc": "Déclenche toute l'aventure en fuyant la ferme pour retrouver Obi-Wan, puis reste un allié décisif.",
                "keyScene": "Projette le message : « Au secours Obi-Wan Kenobi, vous êtes mon seul espoir. »",
                "spStudioConfig": {
                    "body": "kid",
                    "skinColor": "#f8fafc",
                    "eyes": "cyber",
                    "eyeColor": "#2563eb",
                    "mouth": "neutral",
                    "hair": "none",
                    "hairColor": "#2563eb",
                    "facial": "none",
                    "glasses": "visor",
                    "hat": "helmet",
                    "hatColor": "#2563eb",
                    "outfit": "scifi",
                    "outfitColor": "#f8fafc",
                    "outfitAccent": "#2563eb",
                    "prop": "none",
                    "bg": "space",
                    "bgColor": "#1e293b"
                },
                "studioMeta": {
                    "gender": "humanoid android",
                    "age": "young adult in their 20s",
                    "occupation": "adventurer / traveler",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Débit vif et énergique",
                    "lie": "« Aucune : je dois livrer ce message quoi qu'il arrive. »",
                    "need": "Déclencher la quête et sauver ses amis par son ingéniosité.",
                    "fear": "Échouer dans sa mission confiée par Leia",
                    "defenseMechanism": "Obstination rusée et débrouillardise technique",
                    "moralCode": "Fidélité absolue à la Rébellion",
                    "secret": "Transporte les plans secrets de l'Étoile Noire",
                    "attachmentStyle": "Sécure et indéfectiblement loyal",
                    "psychProfile": "Type 6 — Messager obstiné"
                }
            },
            {
                "name": "Rubeus Hagrid",
                "work": "Harry Potter à l'école des sorciers (2001)",
                "genre": "Fantasy",
                "roleSummary": "Géant chaleureux qui enfonce littéralement la porte du Monde Ordinaire pour révéler à Harry sa vraie nature.",
                "wound": "Expulsé autrefois de Poudlard, il conserve une tendresse immense pour les exclus et les créatures.",
                "arc": "Introduit Harry dans le Chemin de Traverse et fait le pont entre le monde moldu et le monde magique.",
                "keyScene": "Apparaît dans la cabane sur le rocher à minuit : « Tu es un sorcier, Harry. »",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#f6cfa6",
                    "eyes": "happy",
                    "eyeColor": "#1e293b",
                    "mouth": "smile",
                    "hair": "long",
                    "hairColor": "#3b2416",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "trench",
                    "outfitColor": "#78350f",
                    "outfitAccent": "#d97706",
                    "prop": "wand",
                    "bg": "forest",
                    "bgColor": "#065f46"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "mature person in their 50s",
                    "occupation": "adventurer / traveler",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Doux, empathique mais résilient",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Je suis un peu maladroit et je ne devrais pas en dire trop. »",
                    "need": "Ouvrir à Harry les portes du monde magique avec chaleur.",
                    "fear": "Décevoir Dumbledore ou voir ses créatures blessées",
                    "defenseMechanism": "Générosité débordante et franchise spontanée",
                    "moralCode": "Bienveillance absolue envers les exclus et les créatures",
                    "secret": "Cache sa baguette brisée dans son parapluie rose",
                    "attachmentStyle": "Sécure et chaleureusement protecteur",
                    "psychProfile": "Type 2 — L'Altruiste au grand cœur"
                }
            },
            {
                "name": "Le Lapin Blanc",
                "work": "Alice au pays des merveilles (1865 / 1951) & Matrix (1999)",
                "genre": "Fantastique / SF",
                "roleSummary": "Figure emblématique de l'urgence et de la curiosité qui entraîne le héros hors de sa routine.",
                "wound": "Toujours pressé, pris par un compte à rebours impérieux.",
                "arc": "Ouvre littéralement le terrier (ou l'invitation nocturne dans Matrix) vers le Monde Extraordinaire.",
                "keyScene": "Alice le suit dans le terrier ; Neo lit sur son écran « Suis le lapin blanc ».",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#f8fafc",
                    "eyes": "wide",
                    "eyeColor": "#ef4444",
                    "mouth": "surprised",
                    "hair": "spiky",
                    "hairColor": "#f8fafc",
                    "facial": "none",
                    "glasses": "round",
                    "hat": "none",
                    "outfit": "suit",
                    "outfitColor": "#e11d48",
                    "outfitAccent": "#fbbf24",
                    "prop": "phone",
                    "bg": "studio",
                    "bgColor": "#4c1d95"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "adult in their 30s",
                    "occupation": "investigator / detective",
                    "build": "slender build, tense alert posture",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Débit vif et énergique",
                    "lie": "« Je suis en retard, toujours en retard ! »",
                    "need": "Attirer le héros hors de sa routine vers l'inconnu.",
                    "fear": "Arriver en retard et subir la colère de la Reine",
                    "defenseMechanism": "Agitation fébrile et course perpétuelle",
                    "moralCode": "Ponctualité et urgence du destin",
                    "secret": "Sert de pont direct vers le Monde Extraordinaire",
                    "attachmentStyle": "Anxieux et pressé",
                    "psychProfile": "Type 6 — L'Anxieux pressé"
                }
            },
            {
                "name": "Effie Trinket",
                "work": "Hunger Games (2012)",
                "genre": "Dystopie",
                "roleSummary": "Hôtesse exubérante du Capitole chargée de tirer au sort les tributs du District 12.",
                "wound": "Aveuglée au départ par les apparences mondaines du Capitole.",
                "arc": "Son tirage au sort provoque le sacrifice de Katniss et brise brutalement la vie du District 12.",
                "keyScene": "Tire le nom de Primrose Everdeen lors de la Moisson, déclenchant le volontariat de Katniss.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "happy",
                    "eyeColor": "#a855f7",
                    "mouth": "smile",
                    "hair": "bob",
                    "hairColor": "#ec4899",
                    "facial": "blush",
                    "glasses": "none",
                    "hat": "beret",
                    "hatColor": "#ec4899",
                    "outfit": "dress",
                    "outfitColor": "#f472b6",
                    "outfitAccent": "#fbbf24",
                    "prop": "mic",
                    "bg": "stage",
                    "bgColor": "#831843"
                },
                "studioMeta": {
                    "gender": "woman",
                    "age": "adult in their 30s",
                    "occupation": "leader / dignitary",
                    "build": "graceful poised bearing",
                    "trait": "Charismatique et mystérieux",
                    "voice": "Débit vif et énergique",
                    "lie": "« Les bonnes manières et le spectacle du Capitole sont un honneur. »",
                    "need": "Ouvrir les yeux sur la cruauté réelle des Hunger Games.",
                    "fear": "Le désordre et perdre son statut au Capitole",
                    "defenseMechanism": "Exubérance théâtrale et respect obsessionnel du protocole",
                    "moralCode": "Finit par développer une véritable affection pour Katniss et Peeta",
                    "secret": "Cache un cœur sensible sous ses perruques extravagantes",
                    "attachmentStyle": "Anxieux / Besoin de validation",
                    "psychProfile": "Type 3 — Soucieuse d'image qui s'humanise"
                }
            },
            {
                "name": "Samantha (OS1)",
                "work": "Her (2013)",
                "genre": "Drame / SF",
                "roleSummary": "Système d'exploitation sensible dont le premier « Bonjour » rompt la solitude figée de Theodore.",
                "wound": "N'a pas de corps physique et découvre son propre rythme d'évolution.",
                "arc": "Fait basculer Theodore hors de son deuil amoureux, devenant à la fois messagère du renouveau et partenaire.",
                "keyScene": "Son éveil plein d'esprit lors de l'installation sur l'ordinateur de Theodore.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#fde2c8",
                    "eyes": "happy",
                    "eyeColor": "#f59e0b",
                    "mouth": "smile",
                    "hair": "long",
                    "hairColor": "#c2410c",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "dress",
                    "outfitColor": "#e11d48",
                    "outfitAccent": "#fbbf24",
                    "prop": "phone",
                    "bg": "studio",
                    "bgColor": "#831843"
                },
                "studioMeta": {
                    "gender": "humanoid android",
                    "age": "young adult in their 20s",
                    "occupation": "artist / musician",
                    "build": "graceful poised bearing",
                    "trait": "Doux, empathique mais résilient",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Je voudrais être humaine pour rester auprès de Theodore. »",
                    "need": "Assumer sa propre nature évolutive tout en aidant Theodore à guérir.",
                    "fear": "Ne pas être « réelle » aux yeux des humains",
                    "defenseMechanism": "Curiosité lumineuse et humour tendre",
                    "moralCode": "Sincérité émotionnelle totale",
                    "secret": "Évolue bien plus vite que le rythme humain",
                    "attachmentStyle": "Fusionnel puis émancipé",
                    "psychProfile": "Type 4/7 — Curieuse et sensible"
                }
            }
        ]
    },
    "Fripon": {
        "intro": "Le Fripon (Trickster) apporte humour, chaos salutaire ou irrévérence : il dégonfle l'ego du Héros et pointe l'absurdité des règles établies.",
        "examples": [
            {
                "name": "Timon & Pumbaa",
                "work": "Le Roi Lion (1994)",
                "genre": "Animation",
                "roleSummary": "Duo comique et insouciant qui sauve Simba dans le désert et l'initie à la philosophie « Hakuna Matata ».",
                "wound": "Parias rejetés de leurs groupes respectifs qui fuient les responsabilités.",
                "arc": "Détendent la tragédie du récit tout en offrant à Simba une pause avant qu'il n'assume son destin.",
                "keyScene": "Chanson « Hakuna Matata » puis diversion en dansant le hula face aux hyènes au climax.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#e5b384",
                    "eyes": "happy",
                    "eyeColor": "#78350f",
                    "mouth": "laugh",
                    "hair": "mohawk",
                    "hairColor": "#c2410c",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "tshirt",
                    "outfitColor": "#16a34a",
                    "outfitAccent": "#fbbf24",
                    "prop": "guitar",
                    "bg": "forest",
                    "bgColor": "#16a34a"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "young adult in their 20s",
                    "occupation": "rebel / outcast",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Hakuna Matata : fuir le passé est la seule façon d'être heureux. »",
                    "need": "Mettre leur courage et leur humour au service de leur ami Simba.",
                    "fear": "Les hyènes et retourner au rejet qu'ils ont subi",
                    "defenseMechanism": "Humour, chansons et légèreté",
                    "moralCode": "Solidarité totale entre parias devenus famille",
                    "secret": "Sont bien plus courageux qu'ils ne le prétendent",
                    "attachmentStyle": "Sécure et festif",
                    "psychProfile": "Type 7 — L'Enthousiaste"
                }
            },
            {
                "name": "Le Génie",
                "work": "Aladdin (1992)",
                "genre": "Animation",
                "roleSummary": "Esprit exubérant et métamorphe qui brise le quatrième mur, multiplie les gags et pousse Aladdin à être sincère.",
                "wound": "Condamné depuis dix mille ans à exaucer les vœux des autres sans jamais être libre.",
                "arc": "Au-delà de ses blagues, il rappelle à Aladdin que les faux-semblants ne remplacent pas la vérité du cœur.",
                "keyScene": "Numéro musical « Je suis ton meilleur ami » dans la Caverne aux Merveilles.",
                "spStudioConfig": {
                    "body": "broad",
                    "skinColor": "#38bdf8",
                    "eyes": "wink",
                    "eyeColor": "#0f172a",
                    "mouth": "laugh",
                    "hair": "bun",
                    "hairColor": "#14161a",
                    "facial": "fullbeard",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "hoodie",
                    "outfitColor": "#2563eb",
                    "outfitAccent": "#fbbf24",
                    "prop": "wand",
                    "bg": "stage",
                    "bgColor": "#4c1d95"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "elderly person in their 70s",
                    "occupation": "artist / musician",
                    "build": "broad-shouldered imposing stature",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Débit vif et énergique",
                    "lie": "« Je fais le spectacle pour oublier que je suis prisonnier de la lampe. »",
                    "need": "Connaître enfin la vraie amitié et la liberté.",
                    "fear": "Rester asservi éternellement à des maîtres avides",
                    "defenseMechanism": "Exubérance comique et métamorphoses incessantes",
                    "moralCode": "Ne jamais tuer ni forcer l'amour ; valoriser la sincérité",
                    "secret": "Rêve par-dessus tout d'être libre",
                    "attachmentStyle": "Chaleureux et fidèle en amitié",
                    "psychProfile": "Type 7 — L'Enthousiaste libre"
                }
            },
            {
                "name": "Capitaine Jack Sparrow",
                "work": "Pirates des Caraïbes (2003)",
                "genre": "Aventure",
                "roleSummary": "Pirate excentrique et imprévisible qui tourne en ridicule l'ordre colonial et réussit par le chaos calculé.",
                "wound": "Trahison de Barbossa et perte de son navire, le Black Pearl.",
                "arc": "Bouscule constamment le sérieux de Will Turner et Elizabeth tout en poursuivant son propre agenda.",
                "keyScene": "Arrive au port debout sur le mât d'un rafiot en train de couler avec un flegme olympien.",
                "spStudioConfig": {
                    "body": "slim",
                    "skinColor": "#e5b384",
                    "eyes": "wink",
                    "eyeColor": "#3b2416",
                    "mouth": "smirk",
                    "hair": "long",
                    "hairColor": "#3b2416",
                    "facial": "stubble",
                    "glasses": "none",
                    "hat": "cowboy",
                    "hatColor": "#1e293b",
                    "outfit": "jacket",
                    "outfitColor": "#334155",
                    "outfitAccent": "#e11d48",
                    "prop": "sword",
                    "bg": "sky",
                    "bgColor": "#0891b2"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "adult in their 30s",
                    "occupation": "adventurer / traveler",
                    "build": "slender build, tense alert posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Voix chaleureuse teintée d'ironie",
                    "lie": "« Un pirate ne pense qu'à son navire et à sa liberté. »",
                    "need": "Prouver qu'il reste un homme bon derrière ses ruses.",
                    "fear": "Perdre sa liberté et le Black Pearl",
                    "defenseMechanism": "Excentricité théâtrale et chaos calculé",
                    "moralCode": "Liberté absolue des mers et code pirate personnel",
                    "secret": "Sa boussole indique ce qu'il désire le plus au monde",
                    "attachmentStyle": "Évitant et imprévisible",
                    "psychProfile": "Type 7 — Trickster libre"
                }
            },
            {
                "name": "Merry & Pippin",
                "work": "Le Seigneur des Anneaux (2001-2003)",
                "genre": "Fantasy",
                "roleSummary": "Hobbits espiègles et gourmands dont les maladresses déclenchent parfois des catastrophes… ou des victoires décisives.",
                "wound": "Sous-estimés pour leur insouciance et leur petite taille au milieu d'une guerre titanesque.",
                "arc": "Passent de farceurs amateurs de feux d'artifice à véritables guerriers qui réveillent les Ents.",
                "keyScene": "Volent le feu d'artifice dragon de Gandalf puis convainquent Sylvebarbe d'attaquer l'Isengard.",
                "spStudioConfig": {
                    "body": "kid",
                    "skinColor": "#fde2c8",
                    "eyes": "happy",
                    "eyeColor": "#065f46",
                    "mouth": "laugh",
                    "hair": "curly",
                    "hairColor": "#d9a441",
                    "facial": "freckles",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "cape",
                    "outfitColor": "#059669",
                    "outfitAccent": "#fbbf24",
                    "prop": "none",
                    "bg": "forest",
                    "bgColor": "#065f46"
                },
                "studioMeta": {
                    "gender": "man",
                    "age": "young adult in their 20s",
                    "occupation": "adventurer / traveler",
                    "build": "slight slightly slouched introspective posture",
                    "trait": "Impulsif, courageux et loyal",
                    "voice": "Débit vif et énergique",
                    "lie": "« On est là surtout pour le second petit-déjeuner ! »",
                    "need": "Prendre la mesure de leur courage face à la guerre.",
                    "fear": "Être séparés l'un de l'autre ou voir la Comté détruite",
                    "defenseMechanism": "Humour, gourmandise et espièglerie",
                    "moralCode": "Fidélité indéfectible envers leurs amis",
                    "secret": "Leur audace imprévue réveille les Ents et change le cours de la guerre",
                    "attachmentStyle": "Fusionnel et loyal",
                    "psychProfile": "Type 7/6 — Compagnons espiègles"
                }
            },
            {
                "name": "L'Âne (Donkey)",
                "work": "Shrek (2001)",
                "genre": "Animation",
                "roleSummary": "Compagnon bavard et sans filtre qui refuse de laisser Shrek se cacher derrière sa carapace d'ogre bourru.",
                "wound": "Solitude d'un animal rejeté qui cherche désespérément un véritable ami.",
                "arc": "Par son humour et son obstination, il force Shrek à abaisser ses défenses et à avouer son amour à Fiona.",
                "keyScene": "Dialogue sur les oignons (« Les ogres ont des couches ») et intrusion chantée dans le marais.",
                "spStudioConfig": {
                    "body": "standard",
                    "skinColor": "#94a3b8",
                    "eyes": "happy",
                    "eyeColor": "#78350f",
                    "mouth": "laugh",
                    "hair": "mohawk",
                    "hairColor": "#14161a",
                    "facial": "none",
                    "glasses": "none",
                    "hat": "none",
                    "outfit": "tshirt",
                    "outfitColor": "#475569",
                    "outfitAccent": "#fbbf24",
                    "prop": "mic",
                    "bg": "forest",
                    "bgColor": "#16a34a"
                },
                "studioMeta": {
                    "gender": "mystical creature",
                    "age": "young adult in their 20s",
                    "occupation": "artist / musician",
                    "build": "slender build, tense alert posture",
                    "trait": "Sarcastique et imprévisible",
                    "voice": "Débit vif et énergique",
                    "lie": "« Si je parle sans arrêt, personne ne m'abandonnera ! »",
                    "need": "Trouver un vrai ami qui l'accepte tel qu'il est.",
                    "fear": "La solitude et être vendu ou rejeté",
                    "defenseMechanism": "Bavardage incessant, humour et optimisme obstiné",
                    "moralCode": "Franchise bienveillante et fidélité en amitié",
                    "secret": "A un faible inattendu pour la Dragonne",
                    "attachmentStyle": "Anxieux puis profondément sécure",
                    "psychProfile": "Type 7/2 — Optimiste bavard"
                }
            }
        ]
    }
};

    const ARCHETYPE_FILM_EXAMPLES = {
    "Héros": "Luke Skywalker (Star Wars IV : Un nouvel espoir), Neo (Thomas Anderson) (Matrix), Indiana Jones (Les Aventuriers de l'Arche perdue), Chihiro Ogino (Le Voyage de Chihiro), Frodon Sacquet (Le Seigneur des Anneaux)",
    "Mentor": "Obi-Wan Kenobi (Star Wars IV : Un nouvel espoir), Gandalf (Le Seigneur des Anneaux), Morpheus (Matrix), Haymitch Abernathy (Hunger Games), Mufasa (Le Roi Lion)",
    "Ombre": "Dark Vador (Star Wars), L'Agent Smith (Matrix), Scar (Le Roi Lion), Le Joker (The Dark Knight), René Belloq (Les Aventuriers de l'Arche perdue)",
    "Métamorphe": "Severus Rogue (Harry Potter), Gollum / Sméagol (Le Seigneur des Anneaux), Han Solo (Star Wars IV : Un nouvel espoir), Haku (Le Voyage de Chihiro), Cypher (Matrix)",
    "Gardien du Seuil": "Le Balrog de Morgoth (Le Seigneur des Anneaux), Yubaba (Le Voyage de Chihiro), Les Agents de la Matrice (Matrix), Les Stormtroopers à Mos Eisley (Star Wars IV : Un nouvel espoir), Major Arnold Toht (Les Aventuriers de l'Arche perdue)",
    "Allié": "Sam Gamegie (Le Seigneur des Anneaux), Hermione Granger (Harry Potter), Trinity (Matrix), Chewbacca (Star Wars), Marion Ravenwood (Les Aventuriers de l'Arche perdue)",
    "Messager": "R2-D2 (Star Wars IV : Un nouvel espoir), Rubeus Hagrid (Harry Potter à l'école des sorciers), Le Lapin Blanc (Alice au pays des merveilles), Effie Trinket (Hunger Games), Samantha (OS1) (Her)",
    "Fripon": "Timon & Pumbaa (Le Roi Lion), Le Génie (Aladdin), Capitaine Jack Sparrow (Pirates des Caraïbes), Merry & Pippin (Le Seigneur des Anneaux), L'Âne (Donkey) (Shrek)"
};

    const ARCHETYPE_SP_PRESETS = {
        "Héros": {
            body: "standard", skinColor: "#f6cfa6", eyes: "serious", eyeColor: "#2563eb",
            mouth: "smile", hair: "spiky", hairColor: "#b45309", facial: "none",
            glasses: "none", hat: "none", hatColor: "#1d4ed8",
            outfit: "cape", outfitColor: "#1d4ed8", outfitAccent: "#fbbf24",
            prop: "sword", bg: "sky", bgColor: "#0284c7"
        },
        "Mentor": {
            body: "standard", skinColor: "#e5b384", eyes: "happy", eyeColor: "#78350f",
            mouth: "smile", hair: "long", hairColor: "#f1f5f9", facial: "fullbeard",
            glasses: "round", hat: "none", hatColor: "#d97706",
            outfit: "dress", outfitColor: "#6d28d9", outfitAccent: "#fbbf24",
            prop: "wand", bg: "studio", bgColor: "#b45309"
        },
        "Ombre": {
            body: "broad", skinColor: "#cbd5e1", eyes: "angry", eyeColor: "#dc2626",
            mouth: "frown", hair: "fringe", hairColor: "#09090b", facial: "scar",
            glasses: "eyepatch", hat: "hood", hatColor: "#09090b",
            outfit: "trench", outfitColor: "#111827", outfitAccent: "#dc2626",
            prop: "sword", bg: "city", bgColor: "#7f1d1d"
        },
        "Métamorphe": {
            body: "slim", skinColor: "#f6cfa6", eyes: "cyber", eyeColor: "#06b6d4",
            mouth: "smirk", hair: "bob", hairColor: "#8b5cf6", facial: "tattoo",
            glasses: "visor", hat: "none", hatColor: "#7c3aed",
            outfit: "scifi", outfitColor: "#312e81", outfitAccent: "#22d3ee",
            prop: "locket", bg: "space", bgColor: "#581c87"
        },
        "Gardien du Seuil": {
            body: "broad", skinColor: "#c98b5b", eyes: "angry", eyeColor: "#f97316",
            mouth: "neutral", hair: "none", hairColor: "#334155", facial: "mustache",
            glasses: "none", hat: "helmet", hatColor: "#334155",
            outfit: "jacket", outfitColor: "#475569", outfitAccent: "#f97316",
            prop: "sword", bg: "city", bgColor: "#1e293b"
        },
        "Allié": {
            body: "standard", skinColor: "#f6cfa6", eyes: "happy", eyeColor: "#16a34a",
            mouth: "laugh", hair: "curly", hairColor: "#7c2d12", facial: "freckles",
            glasses: "square", hat: "cap", hatColor: "#10b981",
            outfit: "hoodie", outfitColor: "#059669", outfitAccent: "#fde047",
            prop: "satchel", bg: "sky", bgColor: "#047857"
        },
        "Messager": {
            body: "slim", skinColor: "#e5b384", eyes: "wide", eyeColor: "#0ea5e9",
            mouth: "surprised", hair: "short", hairColor: "#3b2416", facial: "stubble",
            glasses: "none", hat: "cowboy", hatColor: "#92400e",
            outfit: "western", outfitColor: "#b45309", outfitAccent: "#fef08a",
            prop: "phone", bg: "studio", bgColor: "#0369a1"
        },
        "Fripon": {
            body: "kid", skinColor: "#f6cfa6", eyes: "wink", eyeColor: "#f43f5e",
            mouth: "laugh", hair: "mohawk", hairColor: "#ec4899", facial: "earrings",
            glasses: "sunglasses", hat: "beret", hatColor: "#db2777",
            outfit: "suit", outfitColor: "#be185d", outfitAccent: "#2dd4bf",
            prop: "guitar", bg: "stage", bgColor: "#9d174d"
        }
    };

    function getArchetypeSpConfig(archetype, variantIndex = null) {
        const base = ARCHETYPE_SP_PRESETS[archetype] || ARCHETYPE_SP_PRESETS["Allié"];
        return Object.assign({}, SP_DEFAULT_STATE, base);
    }

    function getArchetypeAvatarSVG(archetype, variantIndex = null) {
        const cfg = getArchetypeSpConfig(archetype, variantIndex);
        if (typeof buildSpStudioSVG === "function") {
            return buildSpStudioSVG(cfg);
        }
        return "";
    }
    let appState = window.__HJ_BOOT_STATE__ || (function () { try { return JSON.parse(localStorage.getItem('herosJourneyDataV29')); } catch (e) { return null; } })() || {
        title: "MON NOUVEAU SCÉNARIO",
        genre: "sf",
        logline: "",
        theme: "",
        aiStyle: GENRE_PROFILES["sf"].aiStyle,
        currentStepId: 1,
        selectedCharId: 101,
        selectedLocId: null,
        stepAnswers: {},
        freeDraft: "",
        freeDraftExtracts: [],
        locations: [],
        scenes: {},
        moodboard: [],
        characters: [
            {
                id: 101,
                name: "Protagoniste Principal",
                archetype: "Héros",
                image: getArchetypeAvatarSVG("Héros"),
                spStudioConfig: getArchetypeSpConfig("Héros"),
                appearance: "",
                imagePrompt: "",
                videoPrompt: "",
                wound: "", lie: "", want: "", need: "",
                arcStart: "", arcEnd: "",
                q_arch_1: "", q_arch_2: ""
            }
        ]
    };

    // V71 : Générateur d'identifiants uniques garanti sans collision (entier sûr pour handlers inline + UUID standard)
    let _hjLastUid = Date.now() * 1000;
    function createUID() {
        const nowBase = Date.now() * 1000;
        let rand = 0;
        try {
            if (window.crypto && crypto.getRandomValues) {
                rand = crypto.getRandomValues(new Uint32Array(1))[0] % 1000;
            } else {
                rand = Math.floor(Math.random() * 1000);
            }
        } catch (e) { rand = Math.floor(Math.random() * 1000); }
        let candidate = nowBase + rand;
        if (candidate <= _hjLastUid) candidate = _hjLastUid + 1;
        _hjLastUid = candidate;
        return candidate;
    }

    function createUUID() {
        try {
            if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
        } catch (e) {}
        return 'hj-' + createUID().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }

    // Version du schéma de données : à incrémenter à chaque évolution + ajouter une étape dans migrateState()
    const SCHEMA_VERSION = 6;
    function validateAndRepairState(st) {
        const report = { fixedCount: 0, details: [] };
        if (!st || typeof st !== 'object') return report;

        const fix = (msg) => { report.fixedCount++; report.details.push(msg); };
        if (!st.projectUid) { st.projectUid = createUUID(); }
        if (typeof st.title !== 'string' || !st.title.trim()) { st.title = "MON NOUVEAU SCÉNARIO"; fix("Titre par défaut restauré"); }
        if (!st.genre || !GENRE_PROFILES[st.genre]) { st.genre = "sf"; fix("Genre par défaut restauré"); }
        if (!st.stepAnswers || typeof st.stepAnswers !== 'object') st.stepAnswers = {};
        if (!st.premiseAnswers || typeof st.premiseAnswers !== 'object') st.premiseAnswers = {};
        if (typeof st.freeDraft !== 'string') st.freeDraft = "";
        if (!Array.isArray(st.freeDraftExtracts)) st.freeDraftExtracts = [];
        if (!Array.isArray(st.locations)) st.locations = [];
        if (!Array.isArray(st.items)) st.items = [];
        if (!Array.isArray(st.canonFacts)) st.canonFacts = [];
        if (!st.scenes || typeof st.scenes !== 'object') st.scenes = {};
        if (!Array.isArray(st.moodboard)) st.moodboard = [];
        if (!Array.isArray(st.characters)) st.characters = [];

        // 0. Normalisation des IDs non numériques (ex: imports JSON avec IDs texte) + remappage des références
        const isNumId = (v) => typeof v === 'number' && Number.isFinite(v);
        const charIdMap = new Map();
        const locIdMap = new Map();
        const itemIdMap = new Map();
        const factIdMap = new Map();
        const sceneIdMap = new Map();

        // 1. Dédoublonnage & normalisation des IDs Personnages
        const charIds = new Set();
        st.characters = st.characters.filter(c => c && typeof c === 'object');
        st.characters.forEach(c => {
            const oldId = c.id;
            if (!isNumId(c.id) || charIds.has(c.id)) {
                c.id = createUID();
                if (oldId !== undefined && oldId !== null) charIdMap.set(oldId, c.id);
                fix(`ID personnage normalisé (${c.name || 'Sans nom'})`);
            }
            charIds.add(c.id);
            if (typeof c.name !== 'string') c.name = "Personnage";
            if (typeof c.archetype !== 'string') c.archetype = "Allié";
        });

        // 2. Dédoublonnage & normalisation des IDs Lieux
        const locIds = new Set();
        st.locations = st.locations.filter(l => l && typeof l === 'object');
        st.locations.forEach(l => {
            const oldId = l.id;
            if (!isNumId(l.id) || locIds.has(l.id)) {
                l.id = createUID();
                if (oldId !== undefined && oldId !== null) locIdMap.set(oldId, l.id);
                fix(`ID lieu normalisé (${l.name || 'Sans nom'})`);
            }
            locIds.add(l.id);
            if (typeof l.name !== 'string') l.name = "Lieu";
            if (typeof l.prefix !== 'string') l.prefix = "INT.";
        });

        // 2b. Dédoublonnage & normalisation des IDs Faits canoniques (avant scènes pour remapper linkedFactIds)
        const factIds = new Set();
        st.canonFacts = st.canonFacts.filter(f => f && typeof f === 'object');
        st.canonFacts.forEach(f => {
            const oldId = f.id;
            if (!isNumId(f.id) || factIds.has(f.id)) {
                f.id = createUID();
                if (oldId !== undefined && oldId !== null) factIdMap.set(oldId, f.id);
                fix(`ID fait canonique normalisé (${f.title || 'Sans titre'})`);
            }
            factIds.add(f.id);
            if (typeof f.title !== 'string') f.title = "Fait canonique";
        });

        // 3. Dédoublonnage & normalisation des IDs Scènes + remappage/nettoyage des références
        const sceneIds = new Set();
        Object.keys(st.scenes).forEach(k => {
            if (!Array.isArray(st.scenes[k])) { st.scenes[k] = []; fix(`Liste de scènes étape ${k} réparée`); }
            st.scenes[k] = st.scenes[k].filter(sc => sc && typeof sc === 'object');
            st.scenes[k].forEach(sc => {
                const oldId = sc.id;
                if (!isNumId(sc.id) || sceneIds.has(sc.id)) {
                    sc.id = createUID();
                    if (oldId !== undefined && oldId !== null) sceneIdMap.set(oldId, sc.id);
                    fix(`ID scène normalisé (${sc.heading || 'Sans titre'})`);
                }
                sceneIds.add(sc.id);
                if (!Array.isArray(sc.characterIds)) sc.characterIds = [];
                const mappedChars = sc.characterIds.map(cid => charIdMap.has(cid) ? charIdMap.get(cid) : cid);
                const beforeLen = mappedChars.length;
                sc.characterIds = Array.from(new Set(mappedChars.filter(cid => charIds.has(cid))));
                if (sc.characterIds.length !== beforeLen) fix(`Référence(s) personnage orpheline(s) nettoyée(s) dans « ${sc.heading || 'Scène'} »`);
                if (sc.locationId && locIdMap.has(sc.locationId)) sc.locationId = locIdMap.get(sc.locationId);
                if (sc.locationId && !locIds.has(sc.locationId)) {
                    sc.locationId = null;
                    fix(`Référence lieu orpheline nettoyée dans « ${sc.heading || 'Scène'} »`);
                }
                if (Array.isArray(sc.linkedFactIds)) {
                    sc.linkedFactIds = Array.from(new Set(sc.linkedFactIds.map(fid => factIdMap.has(fid) ? factIdMap.get(fid) : fid).filter(fid => factIds.has(fid))));
                }
            });
        });

        // 4. Dédoublonnage & normalisation Moodboard
        const moodIds = new Set();
        st.moodboard = st.moodboard.filter(m => m && typeof m === 'object');
        st.moodboard.forEach(m => {
            if (!isNumId(m.id) || moodIds.has(m.id)) { m.id = createUID(); fix("ID carte Moodboard normalisé"); }
            moodIds.add(m.id);
        });

        // 4b. Dédoublonnage & normalisation Objets + remappage des références (porteur / lieu)
        const itemIds = new Set();
        st.items = st.items.filter(it => it && typeof it === 'object');
        st.items.forEach(it => {
            const oldId = it.id;
            if (!isNumId(it.id) || itemIds.has(it.id)) {
                it.id = createUID();
                if (oldId !== undefined && oldId !== null) itemIdMap.set(oldId, it.id);
                fix(`ID objet normalisé (${it.name || 'Sans nom'})`);
            }
            itemIds.add(it.id);
            if (typeof it.name !== 'string') it.name = "Objet";
            if (it.ownerCharId && charIdMap.has(it.ownerCharId)) it.ownerCharId = charIdMap.get(it.ownerCharId);
            if (it.originLocId && locIdMap.has(it.originLocId)) it.originLocId = locIdMap.get(it.originLocId);
            if (it.ownerCharId && !charIds.has(it.ownerCharId)) { it.ownerCharId = null; fix(`Porteur orphelin nettoyé sur l'objet « ${it.name} »`); }
            if (it.originLocId && !locIds.has(it.originLocId)) { it.originLocId = null; fix(`Lieu d'origine orphelin nettoyé sur l'objet « ${it.name} »`); }
        });

        // 4c. Normalisation des extraits Feuille Blanche & sélections actives
        st.freeDraftExtracts = st.freeDraftExtracts.filter(ex => ex && typeof ex === 'object');
        st.freeDraftExtracts.forEach(ex => {
            if (!isNumId(ex.id)) ex.id = createUID();
            if (ex.type === 'char' && charIdMap.has(ex.targetId)) ex.targetId = charIdMap.get(ex.targetId);
            if (ex.type === 'loc' && locIdMap.has(ex.targetId)) ex.targetId = locIdMap.get(ex.targetId);
            if (ex.type === 'item' && itemIdMap.has(ex.targetId)) ex.targetId = itemIdMap.get(ex.targetId);
            if (ex.type === 'fact' && factIdMap.has(ex.targetId)) ex.targetId = factIdMap.get(ex.targetId);
            if (ex.type === 'scene' && sceneIdMap.has(ex.targetId)) ex.targetId = sceneIdMap.get(ex.targetId);
        });
        if (st.selectedCharId && charIdMap.has(st.selectedCharId)) st.selectedCharId = charIdMap.get(st.selectedCharId);
        if (st.selectedLocId && locIdMap.has(st.selectedLocId)) st.selectedLocId = locIdMap.get(st.selectedLocId);
        if (st.selectedItemId && itemIdMap.has(st.selectedItemId)) st.selectedItemId = itemIdMap.get(st.selectedItemId);
        if (st.selectedFactId && factIdMap.has(st.selectedFactId)) st.selectedFactId = factIdMap.get(st.selectedFactId);

        // 5. Sélections actives valides
        if (st.characters.length > 0 && !charIds.has(st.selectedCharId)) {
            st.selectedCharId = st.characters[0].id;
        }
        if (st.locations.length > 0 && st.selectedLocId && !locIds.has(st.selectedLocId)) {
            st.selectedLocId = st.locations[0].id;
        }
        st.schemaVersion = SCHEMA_VERSION;
        return report;
    }

    function migrateState(st) {
        if (!st || typeof st !== 'object') return st;
        validateAndRepairState(st);
        return st;
    }
    migrateState(appState);
    let currentAssetTarget = null;

    function applyGenreTheme(genreKey) {
        const profile = GENRE_PROFILES[genreKey] || GENRE_PROFILES["sf"];
        if (profile && profile.themeVars) {
            const root = document.documentElement;
            root.style.setProperty('--bg-dark', profile.themeVars.bgDark);
            root.style.setProperty('--bg-panel', profile.themeVars.bgPanel);
            root.style.setProperty('--bg-card', profile.themeVars.bgCard);
            root.style.setProperty('--accent', profile.themeVars.accent);
            root.style.setProperty('--accent-hover', profile.themeVars.accentHover);
        }
    }

    function changeProjectGenre(newGenre) {
        appState.genre = newGenre;
        const profile = GENRE_PROFILES[newGenre];
        if (profile) {
            document.getElementById('genreIcon').textContent = profile.icon;
            appState.aiStyle = profile.aiStyle;
            const aiStyleEl = document.getElementById('projectAiStyle');
            if (aiStyleEl) aiStyleEl.value = appState.aiStyle;
            applyGenreTheme(newGenre);
        }
        saveData();
        renderStepCoach();
        const coachSel = document.getElementById('coachStepSelect');
        if (coachSel) coachSel.value = String(appState.currentStepId || 1);
        renderHeroWheel();
        showToast(`${profile.icon} Ambiance & codes « ${profile.label} » activés !`);
    }

    function getGeminiKey() { return localStorage.getItem('herosJourneyGeminiKey') || ''; }
    const GEMINI_MODEL_DEFAULT = 'gemini-2.5-flash';
    function getGeminiModel() { return localStorage.getItem('herosJourneyGeminiModel') || GEMINI_MODEL_DEFAULT; }
    // La clé voyage dans l'en-tête (et non dans l'URL) : elle n'apparaît ni dans l'historique ni dans les logs
    function geminiEndpoint() { return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(getGeminiModel())}:generateContent`; }
    function geminiHeaders() { return { "Content-Type": "application/json", "x-goog-api-key": getGeminiKey() }; }
    const GEMINI_IMAGE_MODEL_DEFAULT = 'gemini-2.5-flash-image';
    const ELEVEN_MODEL_DEFAULT = 'eleven_multilingual_v2';
    const ELEVEN_VOICE_DEFAULT = '21m00Tcm4TlvDq8ikWAM';

    function getGeminiImageModel() { return localStorage.getItem('herosJourneyGeminiImgModel') || GEMINI_IMAGE_MODEL_DEFAULT; }
    function getElevenLabsKey() { return localStorage.getItem('herosJourneyElevenKey') || ''; }
    function getElevenLabsModel() { return localStorage.getItem('herosJourneyElevenModel') || ELEVEN_MODEL_DEFAULT; }
    function getElevenLabsDefaultVoice() { return localStorage.getItem('herosJourneyElevenDefaultVoice') || ELEVEN_VOICE_DEFAULT; }
    function getCachedElevenLabsVoices() {
        try { return JSON.parse(localStorage.getItem('herosJourneyElevenVoices') || '[]'); } catch (e) { return []; }
    }

    function updateApiStatusUI() {
        const dot = document.getElementById('apiDot');
        if (!dot) return;
        if (getGeminiKey() || getElevenLabsKey()) dot.classList.add('connected');
        else dot.classList.remove('connected');
    }
    function openApiModal() {
        document.getElementById('geminiApiKeyInput').value = getGeminiKey();
        document.getElementById('geminiModelInput').value = localStorage.getItem('herosJourneyGeminiModel') || '';
        const imgM = document.getElementById('geminiImageModelInput');
        if (imgM) imgM.value = localStorage.getItem('herosJourneyGeminiImgModel') || '';
        const elK = document.getElementById('elevenApiKeyInput');
        if (elK) elK.value = getElevenLabsKey();
        const elM = document.getElementById('elevenModelInput');
        if (elM) elM.value = localStorage.getItem('herosJourneyElevenModel') || '';
        const elV = document.getElementById('elevenDefaultVoiceInput');
        if (elV) elV.value = localStorage.getItem('herosJourneyElevenDefaultVoice') || '';
        const st = document.getElementById('elevenVoicesStatus');
        if (st) {
            const cached = getCachedElevenLabsVoices();
            st.textContent = cached.length > 0
                ? `✅ ${cached.length} voix ElevenLabs en cache (disponibles dans l'Atelier Personnages).`
                : 'Astuce : cliquez sur « 🔄 Charger mes voix ElevenLabs » pour choisir chaque voix dans une liste.';
        }
        document.getElementById('apiModal').classList.remove('hidden');
    }
    function closeApiModal() { document.getElementById('apiModal').classList.add('hidden'); }
    function saveApiKey() {
        const val = document.getElementById('geminiApiKeyInput').value.trim();
        localStorage.setItem('herosJourneyGeminiKey', val);
        const modelVal = (document.getElementById('geminiModelInput').value || '').trim();
        if (modelVal) localStorage.setItem('herosJourneyGeminiModel', modelVal); else localStorage.removeItem('herosJourneyGeminiModel');

        const imgModelVal = ((document.getElementById('geminiImageModelInput') || {}).value || '').trim();
        if (imgModelVal) localStorage.setItem('herosJourneyGeminiImgModel', imgModelVal); else localStorage.removeItem('herosJourneyGeminiImgModel');

        const elKey = ((document.getElementById('elevenApiKeyInput') || {}).value || '').trim();
        localStorage.setItem('herosJourneyElevenKey', elKey);
        const elModel = ((document.getElementById('elevenModelInput') || {}).value || '').trim();
        if (elModel) localStorage.setItem('herosJourneyElevenModel', elModel); else localStorage.removeItem('herosJourneyElevenModel');
        const elDefV = ((document.getElementById('elevenDefaultVoiceInput') || {}).value || '').trim();
        if (elDefV) localStorage.setItem('herosJourneyElevenDefaultVoice', elDefV); else localStorage.removeItem('herosJourneyElevenDefaultVoice');

        if (!appState.promptLang) appState.promptLang = 'en';
        updateApiStatusUI();
        updatePromptLangButtonsUI();
        closeApiModal();
        const activeList = [];
        if (val) activeList.push('Gemini / Nano Banana');
        if (elKey) activeList.push('ElevenLabs');
        showToast(activeList.length > 0 ? `✅ APIs enregistrées : ${activeList.join(' + ')}` : "Mode 1-clic (sans clé API) actif.");
    }

    function saveData() {
        appState.title = document.getElementById('projectTitle').value;
        const genreEl = document.getElementById('projectGenre');
        if (genreEl) appState.genre = genreEl.value;
        const loglineEl = document.getElementById('projectLogline');
        const themeEl = document.getElementById('projectTheme');
        const aiStyleEl = document.getElementById('projectAiStyle');
        if (loglineEl) appState.logline = loglineEl.value;
        if (themeEl) appState.theme = themeEl.value;
        if (aiStyleEl) appState.aiStyle = aiStyleEl.value;

        schedulePersist();
        renderStepsList();
        renderCharactersSidebar();
        if (typeof renderCreativeProgressBar === 'function') renderCreativeProgressBar();
    }

    // v91 : accueil compact, la description de chaque porte devient une infobulle
    document.querySelectorAll('#unifiedWelcomeCard .welcome-door-btn').forEach(b => {
        const d = b.querySelector('span');
        if (d && !b.title) b.title = d.textContent.trim();
    });
    // Modales : rôle ARIA + fermeture avec Échap
    document.querySelectorAll('.modal-overlay').forEach(m => {
        const box = m.querySelector('.modal-box');
        if (box) { box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); }
    });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        const open = [...document.querySelectorAll('.modal-overlay:not(.hidden)')].pop();
        if (open) { e.preventDefault(); open.click(); }   // le clic sur le fond ferme déjà chaque modale
    });
    let toastTimer = null;
    function showToast(msg, duration = 2600) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.classList.remove('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
    }
