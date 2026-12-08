// HappyScenar — 13-scene-studio-v144.js : Studio Scène (12 archétypes), Qualité Inspecteur & Pluralité Rythme (V144)

    // =========================================================================
    // V144 : QUALITÉ & PLURALITÉ DES SCÈNES (12 ARCHÉTYPES, DOCTEUR & RADAR)
    // =========================================================================
    (function () {
        const SCENE_POLARITIES = [
            { id: 'pos_neg', label: '+ → − (Chute / Revers)' },
            { id: 'neg_pos', label: '− → + (Victoire / Espoir)' },
            { id: 'pos_pos', label: '+ → ++ (Ascension)' },
            { id: 'neg_neg', label: '− → −− (Aggravation)' },
            { id: 'ambiguous', label: '⚖️ Ambigu / Doux-amer' }
        ];

        const SCENE_ARCHETYPES = [
            {
                id: 'confrontation', icon: '⚔️', label: 'Confrontation / Duel', cat: 'tension',
                beatType: 'confrontation', polarity: 'pos_neg', durationSec: 45, prefix: 'INT.', time: 'NUIT',
                desc: 'Deux volontés incompatibles s’affrontent frontalement autour d’un enjeu immédiat.',
                sound: 'Silence électrique, pas lents, bourdonnement sourd en fond.',
                variations: (c) => [
                    {
                        title: `Duel d'autorité — ${c.hero} face à ${c.other}`,
                        conflict: `${c.hero} exige la vérité sur ${c.hook}, mais ${c.other} retourne la situation par une menace directe.`,
                        action: `${c.hero} bloque la sortie devant ${c.other}. Sur la table entre eux repose ${c.item}. L’air est irrespirable : chacun observe la moindre crispation de l’autre avant de céder du terrain.`,
                        dialogue: `${c.heroU}\nTu savais depuis le début pour ${c.hook}.\n\n${c.otherU}\n(calme, glacial)\nEt toi, tu viens seulement de comprendre ce que ça coûte de poser cette question.`
                    },
                    {
                        title: `L'ultimatum de ${c.other}`,
                        conflict: `${c.other} pose un ultimatum sans issue à ${c.hero} : céder maintenant ou perdre ce qui compte le plus.`,
                        action: `${c.other} s’avance jusqu’à envahir l’espace de ${c.hero}. D’un geste sec, ${c.other} pose ${c.item} sous ses yeux — un point de non-retour.`,
                        dialogue: `${c.otherU}\nUne seule réponse. Maintenant.\n\n${c.heroU}\n(ferme)\nSi tu crois que je vais signer ça, tu ne m’as jamais vraiment regardé.`
                    }
                ]
            },
            {
                id: 'revelation', icon: '🗝️', label: 'Révélation / Secret', cat: 'structure',
                beatType: 'revelation', polarity: 'pos_neg', durationSec: 40, prefix: 'INT.', time: 'SOIR',
                desc: 'Une vérité cachée ou une preuve matérielle renverse soudain la compréhension de l’histoire.',
                sound: 'Horloge qui bat, bruissement de papier ou déclic métallique sec.',
                variations: (c) => [
                    {
                        title: `La preuve irréfutable`,
                        conflict: `${c.hero} découvre un détail qui contredit tout ce que ${c.other} lui a fait croire.`,
                        action: `Sous une lumière rasante, ${c.hero} examine ${c.item}. Un détail infime — une date, une marque, un nom effacé — lui glace le sang. Tout s’assemble d’un seul coup.`,
                        dialogue: `${c.heroU}\n(à voix basse, sonné)\nCe n’était pas un accident… ${c.hook}.`
                    },
                    {
                        title: `L'aveu involontaire`,
                        conflict: `${c.other} laisse échapper une phrase de trop qui trahit son véritable rôle.`,
                        action: `${c.other} range nerveusement ${c.item} sans remarquer le regard fixe de ${c.hero}. Le silence s’étire, lourd de ce qui vient d’être révélé.`,
                        dialogue: `${c.heroU}\nAttends… comment tu peux connaître ce détail si tu n’y étais pas ?\n\n${c.otherU}\n(hésitant)\nJe… on m’en avait parlé.`
                    }
                ]
            },
            {
                id: 'subtext', icon: '🎭', label: 'Dialogue en sous-texte', cat: 'emotion',
                beatType: 'bascule', polarity: 'ambiguous', durationSec: 50, prefix: 'INT.', time: 'JOUR',
                desc: 'Les personnages parlent d’un sujet banal alors que le vrai drame se joue entre les lignes.',
                sound: 'Bruits quotidiens anodins (tasses, circulation lointaine, pluie fine).',
                variations: (c) => [
                    {
                        title: `Conversation polie sous haute tension`,
                        conflict: `${c.hero} et ${c.other} se parlent d’un sujet banal pour ne pas nommer la trahison qui les sépare.`,
                        action: `${c.hero} sert deux verres avec une précision excessive. ${c.other} sourit poliment tout en gardant la main près de ${c.item}. Aucun des deux ne prononce le vrai sujet.`,
                        dialogue: `${c.otherU}\nTu n’as pas changé ta façon de faire le café.\n\n${c.heroU}\n(sourire tendu)\nIl y a des choses qui tiennent plus longtemps que les promesses.`
                    },
                    {
                        title: `Le non-dit`,
                        conflict: `${c.hero} tente de sonder la loyauté de ${c.other} sans abattre ses cartes.`,
                        action: `Côte à côte sans se regarder, ${c.hero} et ${c.other} observent le décor. Chaque banalité sonne comme un avertissement déguisé.`,
                        dialogue: `${c.heroU}\nLa météo annonce une tempête ce soir.\n\n${c.otherU}\n(ironique)\nLes gens prudents rentrent avant qu’elle n’éclate.`
                    }
                ]
            },
            {
                id: 'silent_visual', icon: '👁️', label: 'Scène visuelle muette', cat: 'visuel',
                beatType: 'progression', polarity: 'neg_pos', durationSec: 30, prefix: 'EXT.', time: 'AUBE',
                desc: 'Zéro dialogue : pur « Show, Don’t Tell » porté par les gestes, les regards et l’ambiance sonore.',
                sound: 'Vent dans le décor, pas qui résonnent, respiration calme puis souffle net.',
                variations: (c) => [
                    {
                        title: `Avant le départ (sans un mot)`,
                        conflict: `${c.hero} laisse derrière lui son ancien monde par un seul geste symbolique.`,
                        action: `Sans prononcer un mot, ${c.hero} observe le décor baigné d’une lumière froide. Il saisit ${c.item}, hésite une seconde devant le seuil, puis referme lentement la porte derrière lui et s’éloigne sans se retourner.`,
                        dialogue: ``
                    },
                    {
                        title: `L'indice silencieux`,
                        conflict: `Le spectateur découvre visuellement le danger avant même que ${c.hero} ne le réalise.`,
                        action: `La caméra suit les mains de ${c.hero} qui réparent ou préparent ${c.item}. À l’arrière-plan, floue, une silhouette traverse le cadre et disparaît. ${c.hero} lève les yeux trop tard : la rue est vide.`,
                        dialogue: ``
                    }
                ]
            },
            {
                id: 'chase_pressure', icon: '⏱️', label: 'Poursuite / Chrono', cat: 'tension',
                beatType: 'bascule', polarity: 'neg_neg', durationSec: 35, prefix: 'EXT.', time: 'NUIT',
                desc: 'Urgence physique et compte à rebours : chaque seconde perdue aggrave la situation.',
                sound: 'Sirènes ou pas précipités, souffle haletant, chocs métalliques, rythme cardiaque.',
                variations: (c) => [
                    {
                        title: `Course contre la montre`,
                        conflict: `${c.hero} n’a que quelques instants pour atteindre l’objectif avant la fermeture ou la capture.`,
                        action: `${c.hero} fend le décor à toute allure, serrant ${c.item} contre lui. Un obstacle barre soudain le passage : il change brutalement de trajectoire tandis que des poursuivants surgissent derrière lui.`,
                        dialogue: `${c.heroU}\n(essoufflé)\nPas maintenant… tiens bon !`
                    },
                    {
                        title: `Extraction sous pression`,
                        conflict: `${c.hero} et ${c.other} doivent s’échapper ensemble malgré un désaccord immédiat sur la route.`,
                        action: `Les gyrophares ou alarmes balaient le décor. ${c.hero} tire ${c.other} vers une issue étroite alors que le passage menace de se refermer.`,
                        dialogue: `${c.otherU}\n(paniqué)\nOn n’aura jamais le temps !\n\n${c.heroU}\n(urgent)\nArrête de réfléchir et saute !`
                    }
                ]
            },
            {
                id: 'dilemma', icon: '⚖️', label: 'Dilemme / Pacte moral', cat: 'emotion',
                beatType: 'bascule', polarity: 'ambiguous', durationSec: 50, prefix: 'INT.', time: 'CRÉPUSCULE',
                desc: 'Un choix impossible entre deux valeurs chères — toute décision a un coût irréversible.',
                sound: 'Pluie sourde contre les vitres, silence pesant entre chaque réplique.',
                variations: (c) => [
                    {
                        title: `Le prix du choix`,
                        conflict: `${c.hero} doit choisir entre sauver ${c.other} ou protéger ${c.hook}.`,
                        action: `${c.hero} reste figé devant ${c.item}. ${c.other} ne cherche plus à le convaincre : tout repose sur la décision que ${c.hero} va prendre dans les dix prochaines secondes.`,
                        dialogue: `${c.otherU}\n(grave)\nTu sais ce qui arrive si tu acceptes.\n\n${c.heroU}\n(hésitant)\nEt tu sais ce qui arrive si je refuse.`
                    },
                    {
                        title: `L'alliance contre nature`,
                        conflict: `${c.hero} est contraint d’accepter l’aide de ${c.other} au risque de trahir ses propres principes.`,
                        action: `${c.other} tend la main au-dessus de ${c.item}. ${c.hero} fixe cette main longuement — accepter, c’est franchir une ligne qu’il s’était juré de ne jamais passer.`,
                        dialogue: `${c.otherU}\nTu n’as pas besoin de m’aimer. Juste de survivre jusqu’à demain.\n\n${c.heroU}\n(froid)\nUne seule fois. Après, on est quittes.`
                    }
                ]
            },
            {
                id: 'infiltration', icon: '🕵️', label: 'Infiltration / Suspense', cat: 'tension',
                beatType: 'progression', polarity: 'pos_neg', durationSec: 40, prefix: 'INT.', time: 'NUIT',
                desc: 'Tension silencieuse : un bruit, une ombre ou une porte qui s’ouvre peut tout faire basculer.',
                sound: 'Craquement de plancher, souffle retenu, cliquetis de serrure, voix étouffées au loin.',
                variations: (c) => [
                    {
                        title: `À découvert dans l'ombre`,
                        conflict: `${c.hero} doit récupérer ${c.item} sans alerter la présence toute proche.`,
                        action: `Dans la pénombre, ${c.hero} progresse centimètre par centimètre vers ${c.item}. Soudain, un faisceau de lumière balaie la pièce. ${c.hero} se plaque contre le mur et retient son souffle.`,
                        dialogue: `${c.heroU}\n(chuchotant)\nNe bouge surtout pas…`
                    },
                    {
                        title: `L'écoute clandestine`,
                        conflict: `${c.hero} surprend un échange compromettant mais risque d’être repéré à tout instant.`,
                        action: `Dissimulé derrière une cloison, ${c.hero} observe ${c.other} manipuler ${c.item}. Un objet glisse sous le pied de ${c.hero} et menace de tomber.`,
                        dialogue: `${c.otherU}\n(voix basse, au loin)\nPersonne ne doit savoir avant demain matin.`
                    }
                ]
            },
            {
                id: 'intimate_breath', icon: '🕊️', label: 'Respiration / Intime', cat: 'emotion',
                beatType: 'apaisement', polarity: 'neg_pos', durationSec: 45, prefix: 'EXT.', time: 'CRÉPUSCULE',
                desc: 'Calme avant la tempête : moment de vulnérabilité humaine qui rend les enjeux futurs poignants.',
                sound: 'Brise légère, bruits nocturnes doux, silence apaisé.',
                variations: (c) => [
                    {
                        title: `La faille partagée`,
                        conflict: `Pour la première fois, ${c.hero} baisse sa garde devant ${c.other} et avoue sa peur réelle.`,
                        action: `Loin du tumulte, ${c.hero} et ${c.other} reprennent leur souffle. ${c.hero} fait tourner ${c.item} entre ses doigts. La fatigue fait enfin tomber les masques.`,
                        dialogue: `${c.heroU}\n(doux, ému)\nJe fais semblant de savoir où on va… mais j’ai peur de tout perdre.\n\n${c.otherU}\n(chaleureux)\nAlors on avancera un pas à la fois.`
                    },
                    {
                        title: `Un instant de grâce`,
                        conflict: `Un bref moment d’humanité rappelle à ${c.hero} exactement pourquoi il se bat.`,
                        action: `La lumière du soir adoucit les visages. ${c.hero} observe ${c.other} esquisser un vrai sourire — un souvenir précieux que la suite menace de briser.`,
                        dialogue: `${c.otherU}\nSi on s’en sort… qu’est-ce que tu fais en premier ?\n\n${c.heroU}\n(souriant)\nJe coupe mon téléphone pendant un mois.`
                    }
                ]
            },
            {
                id: 'betrayal_twist', icon: '💔', label: 'Trahison / Renversement', cat: 'structure',
                beatType: 'rupture', polarity: 'pos_neg', durationSec: 40, prefix: 'INT.', time: 'NUIT',
                desc: 'Un allié bascule ou le plan parfait s’effondre brutalement — la confiance se brise.',
                sound: 'Verrou qui claque, silence glacial soudain, grondement grave.',
                variations: (c) => [
                    {
                        title: `Le piège se referme`,
                        conflict: `${c.hero} croit réussir, mais découvre que ${c.other} l’a volontairement conduit dans un piège.`,
                        action: `${c.hero} tend ${c.item} à ${c.other} avec soulagement. Mais le regard de ${c.other} change instantanément : la porte se verrouille derrière eux.`,
                        dialogue: `${c.heroU}\n(incrédule)\nQu’est-ce que tu fais ?\n\n${c.otherU}\n(froid)\nCe que j’aurais dû faire dès le premier jour.`
                    },
                    {
                        title: `La double loyauté`,
                        conflict: `${c.hero} réalise que ${c.other} travaille pour le camp adverse depuis le début.`,
                        action: `Alors que ${c.hero} s’apprête à fuir, ${c.other} lui coupe calmement la route et s’empare de ${c.item}.`,
                        dialogue: `${c.otherU}\nNe le prends pas personnellement. Tu étais juste la pièce qui manquait.\n\n${c.heroU}\n(blessé)\nTout ce qu’on s’est dit était faux ?`
                    }
                ]
            },
            {
                id: 'montage', icon: '🎞️', label: 'Montage / Ellipse', cat: 'visuel',
                beatType: 'progression', polarity: 'neg_pos', durationSec: 30, prefix: 'EXT.', time: 'JOUR',
                desc: 'Séquence rythmée compressant le temps : enquête, préparation, voyage ou entraînement.',
                sound: 'Montée musicale rythmée, raccords sonores secs (cut sur sons d’actions).',
                variations: (c) => [
                    {
                        title: `Montage — La préparation`,
                        conflict: `${c.hero} passe de l’improvisation à la maîtrise à travers une série d’échecs puis de progrès rapides.`,
                        action: `SÉQUENCE MONTAGE :\n— Plan 1 : ${c.hero} échoue une première fois avec ${c.item}.\n— Plan 2 : ${c.other} corrige son geste, ils recommencent sous la pluie.\n— Plan 3 : Plus tard, le geste est net, précis, maîtrisé. ${c.hero} est prêt.`,
                        dialogue: `${c.otherU}\n(V.O.)\nOn ne contrôle pas la tempête. On apprend juste à ne plus fermer les yeux.`
                    },
                    {
                        title: `Montage — L'enquête s'accélère`,
                        conflict: `Les indices dispersés convergent rapidement vers une destination précise.`,
                        action: `SÉQUENCE MONTAGE :\n— Un plan serré sur ${c.item} relié à une carte.\n— ${c.hero} traverse trois lieux différents, accumule des preuves.\n— Dernier plan : un cercle rouge entoure enfin le point exact de la cible.`,
                        dialogue: ``
                    }
                ]
            },
            {
                id: 'flashback', icon: '⏳', label: 'Flashback / Écho passé', cat: 'structure',
                beatType: 'revelation', polarity: 'ambiguous', durationSec: 35, prefix: 'INT.', time: 'MATIN',
                desc: 'Un fragment du passé éclaire la blessure originelle ou le secret qui gouverne le présent.',
                sound: 'Son étouffé/réverbéré en transition, raccord sonore brutal vers le présent.',
                variations: (c) => [
                    {
                        title: `Flashback — La blessure originelle`,
                        conflict: `On comprend enfin l’événement passé qui empêche ${c.hero} de faire confiance aujourd’hui.`,
                        action: `FLASHBACK — PLUSIEURS ANNÉES PLUS TÔT.\nLa lumière est plus chaude, presque surexposée. ${c.hero}, plus jeune, tient déjà ${c.item}. Un événement soudain brise cet équilibre et laisse la cicatrice qui le hante encore.`,
                        dialogue: `${c.heroU}\n(V.O., lent)\nC’est ce matin-là que j’ai juré de ne plus jamais laisser quelqu’un décider à ma place.`
                    },
                    {
                        title: `L'objet mémoire`,
                        conflict: `Un geste du présent ravive un souvenir refoulé lié à ${c.other}.`,
                        action: `Gros plan sur ${c.item}. Raccord direct sur le passé : même objet, mais intact, dans les mains de ${c.other}. Un sourire qui contraste brutalement avec ce qu’ils sont devenus.`,
                        dialogue: `${c.otherU}\n(écho lointain)\nPromets-moi que quoi qu’il arrive, on restera du même côté.`
                    }
                ]
            },
            {
                id: 'climax_setpiece', icon: '🔥', label: 'Morceau de bravoure', cat: 'tension',
                beatType: 'confrontation', polarity: 'neg_pos', durationSec: 60, prefix: 'EXT.', time: 'NUIT',
                desc: 'Scène pivot à enjeu maximal : action, émotion et transformation du héros convergent.',
                sound: 'Fracas du décor, montée orchestrale puis silence suspendu au moment décisif.',
                variations: (c) => [
                    {
                        title: `Le point de bascule absolu`,
                        conflict: `Tout s’effondre autour de ${c.hero} ; pour vaincre, il doit enfin dépasser sa faille intérieure.`,
                        action: `Le décor vacille sous la pression maximale. ${c.other} semble avoir définitivement l’avantage. ${c.hero} jette un dernier regard à ${c.item} — au lieu de réagir comme avant, il fait le choix risqué qui change les règles du jeu.`,
                        dialogue: `${c.otherU}\n(triomphant)\nTu as déjà perdu !\n\n${c.heroU}\n(calme, transformé)\nNon. J’ai juste arrêté d’avoir peur de ce que tu représentes.`
                    },
                    {
                        title: `L'épreuve finale`,
                        conflict: `${c.hero} mise tout sur un dernier mouvement décisif sous les yeux de ${c.other}.`,
                        action: `Tension à son comble. Tous les éléments semés depuis le début convergent vers cet instant précis. ${c.hero} agit avec une lucidité neuve et renverse l’issue dans un dernier élan.`,
                        dialogue: `${c.heroU}\n(déterminé)\nÇa s’arrête ici.`
                    }
                ]
            }
        ];
        window.SCENE_ARCHETYPES = SCENE_ARCHETYPES;

        function getAllFilmScenesOrdered() {
            const out = [];
            const inbox = (appState.scenes && appState.scenes[0]) || [];
            inbox.forEach(s => out.push({ stepId: 0, scene: s }));
            (HERO_STEPS || []).forEach(st => {
                ((appState.scenes && appState.scenes[st.id]) || []).forEach(s => out.push({ stepId: st.id, scene: s }));
            });
            return out;
        }

        function inferSceneArchetypeId(sc) {
            if (!sc) return 'confrontation';
            if (sc.sceneType && SCENE_ARCHETYPES.some(a => a.id === sc.sceneType)) return sc.sceneType;
            const dlg = String(sc.dialogue || '').trim();
            const syn = String(sc.synopsis || '').trim();
            const txt = `${sc.sceneTitle || ''} ${sc.heading || ''} ${syn} ${sc.conflict || ''}`.toLowerCase();
            if (/flashback|souvenir|années plus tôt|passé/.test(txt)) return 'flashback';
            if (/montage|ellipse|séquence montage/.test(txt)) return 'montage';
            if (/trahison|piège|double jeu|trahit/.test(txt)) return 'betrayal_twist';
            if (/poursuite|chrono|compte à rebours|fuite|court|sirène/.test(txt)) return 'chase_pressure';
            if (/infiltr|pénombre|espion|cache|clandestin|serrure/.test(txt)) return 'infiltration';
            if (/dilemme|choix impossible|pacte|sacrifi/.test(txt)) return 'dilemma';
            if (/révélation|secret|preuve|aveu|découvr|vérité/.test(txt)) return 'revelation';
            if (/climax|final|ultime|bravoure/.test(txt)) return 'climax_setpiece';
            if (/apais|calme|respire|tendre|intime|vulnérab/.test(txt)) return 'intimate_breath';
            if (!dlg && syn.length >= 25) return 'silent_visual';
            if (sc.beatType === 'confrontation' || /duel|affront|ultimatum|menace/.test(txt)) return 'confrontation';
            return dlg ? 'subtext' : 'silent_visual';
        }

        function parseHeadingMeta(heading) {
            const h = String(heading || '').toUpperCase();
            const isExt = /\bEXT\./.test(h) && !/\bINT\.\/EXT\./.test(h);
            const isBoth = /\bINT\.\/EXT\./.test(h);
            const prefix = isBoth ? 'INT./EXT.' : (isExt ? 'EXT.' : 'INT.');
            let time = 'AUTRE';
            if (/NUIT|MINUIT/.test(h)) time = 'NUIT';
            else if (/AUBE|CRÉPUSCULE|CREPUSCULE|SOIR/.test(h)) time = 'TRANSITION';
            else if (/JOUR|MATIN|MIDI/.test(h)) time = 'JOUR';
            const place = h.replace(/^(INT\.\/EXT\.|INT\.|EXT\.)\s*/i, '').split(/\s*-\s*(JOUR|NUIT|SOIR|MATIN|AUBE|CRÉPUSCULE|CREPUSCULE)\b/i)[0].trim();
            return { prefix, time, place };
        }

        // --- ANALYSEUR DE QUALITÉ D'UNE SCÈNE (0-100) ---
        function analyzeSceneQuality(sc, prevSc = null) {
            if (!sc) return { score: 0, grade: 'À écrire', tips: [], checks: [] };
            let score = 0;
            const tips = [];
            const checks = [];

            const syn = String(sc.synopsis || '').trim();
            const dlg = String(sc.dialogue || '').trim();
            const conf = String(sc.conflict || '').trim();
            const snd = String(sc.soundAmbience || '').trim();
            const hMeta = parseHeadingMeta(sc.heading);

            // 1. Enjeu / Conflit + Polarité (28 pts)
            if (conf.length >= 12) { score += 18; checks.push({ ok: true, label: 'Enjeu / conflit clair' }); }
            else { tips.push('Définissez un enjeu ou obstacle concret (que risque le héros ?).'); checks.push({ ok: false, label: 'Enjeu manquant' }); }
            if (sc.polarity) { score += 10; checks.push({ ok: true, label: 'Virage de polarité défini' }); }
            else { tips.push('Choisissez un virage de polarité (+ → − ou − → +) pour dynamiser la scène.'); }

            // 2. Show, Don't Tell : Action visuelle & équilibre (24 pts)
            if (syn.length >= 35) { score += 16; checks.push({ ok: true, label: 'Action visuelle concrète' }); }
            else { tips.push('Ajoutez des gestes ou actions visibles (« Show, Don’t Tell »).'); checks.push({ ok: false, label: 'Action trop courte' }); }
            if (dlg.length > 0 && syn.length >= 25) { score += 8; }
            else if (!dlg && syn.length >= 45) { score += 8; } // scène visuelle muette assumée
            else if (dlg.length > 0 && syn.length < 25) { tips.push('Scène très bavarde sans mise en scène : ajoutez une action physique.'); }

            // 3. Mise en scène, lieu & son (20 pts)
            const hasRealPlace = hMeta.place && !/^(LIEU|NOUVEAU LIEU|SCÈNE)$/i.test(hMeta.place);
            if (hasRealPlace && hMeta.time !== 'AUTRE') { score += 12; }
            else { tips.push('Précisez un décor concret et un moment (ex. EXT. GARE - CRÉPUSCULE).'); }
            if (snd.length >= 5 || (sc.music && sc.music.title)) { score += 8; }
            else { tips.push('Ajoutez une ambiance sonore ou musicale pour l’immersion.'); }

            // 4. Casting & lien narratif (16 pts)
            if ((sc.characterIds || []).length > 0) { score += 10; }
            else { tips.push('Associez au moins un personnage de votre Bible.'); }
            if (sc.linkType || sc.sceneType || sc.beatType) { score += 6; }

            // 5. Contraste / Pluralité avec la scène précédente (12 pts)
            if (!prevSc) {
                score += 12;
            } else {
                const prevMeta = parseHeadingMeta(prevSc.heading);
                const samePlace = prevMeta.place && hMeta.place && prevMeta.place === hMeta.place;
                const sameType = inferSceneArchetypeId(prevSc) === inferSceneArchetypeId(sc);
                if (!samePlace) score += 7;
                else tips.push('Même décor que la scène précédente : changez de lieu ou de dynamique.');
                if (!sameType) score += 5;
                else tips.push('Même registre que la scène précédente : tentez un contraste (muette, tension, intime…).');
            }

            score = Math.max(0, Math.min(100, score));
            const grade = score >= 80 ? 'Solide' : (score >= 55 ? 'Prometteuse' : 'À muscler');
            return { score, grade, tips, checks, archetypeId: inferSceneArchetypeId(sc) };
        }
        window.analyzeSceneQuality = analyzeSceneQuality;

        // --- ANALYSEUR DE PLURALITÉ DU SCÉNARIO (0-100) ---
        function analyzeScenesPlurality() {
            const all = getAllFilmScenesOrdered();
            const total = all.length;
            const typeCounts = {};
            SCENE_ARCHETYPES.forEach(a => { typeCounts[a.id] = 0; });
            let intCnt = 0, extCnt = 0, mixCnt = 0, dayCnt = 0, nightCnt = 0, transCnt = 0;
            let shortCnt = 0, medCnt = 0, longCnt = 0;
            let polaritySet = new Set();
            let maxSamePlaceStreak = 1, curPlaceStreak = 1;
            let maxIntStreak = 0, curIntStreak = 0;
            let prevPlace = '';
            let qualitySum = 0;

            all.forEach((entry, idx) => {
                const sc = entry.scene;
                const prevSc = idx > 0 ? all[idx - 1].scene : null;
                const archId = inferSceneArchetypeId(sc);
                typeCounts[archId] = (typeCounts[archId] || 0) + 1;

                const hm = parseHeadingMeta(sc.heading);
                if (hm.prefix === 'EXT.') { extCnt++; curIntStreak = 0; }
                else if (hm.prefix === 'INT./EXT.') { mixCnt++; curIntStreak = 0; }
                else { intCnt++; curIntStreak++; maxIntStreak = Math.max(maxIntStreak, curIntStreak); }

                if (hm.time === 'NUIT') nightCnt++;
                else if (hm.time === 'TRANSITION') transCnt++;
                else dayCnt++;

                const dur = Number(sc.durationSec) || 25;
                if (dur <= 20) shortCnt++;
                else if (dur <= 45) medCnt++;
                else longCnt++;

                if (sc.polarity) polaritySet.add(sc.polarity);

                if (hm.place && hm.place === prevPlace) {
                    curPlaceStreak++;
                    maxSamePlaceStreak = Math.max(maxSamePlaceStreak, curPlaceStreak);
                } else {
                    curPlaceStreak = 1;
                }
                prevPlace = hm.place;
                qualitySum += analyzeSceneQuality(sc, prevSc).score;
            });

            const uniqueTypes = Object.values(typeCounts).filter(n => n > 0).length;
            const avgQuality = total > 0 ? Math.round(qualitySum / total) : 0;

            // Score de pluralité (0-100)
            let divScore = 0;
            if (total > 0) {
                const typeRatio = Math.min(1, uniqueTypes / Math.min(6, Math.max(2, total)));
                divScore += Math.round(typeRatio * 42);
                const extBalance = (intCnt > 0 && (extCnt > 0 || mixCnt > 0)) ? 18 : 6;
                divScore += extBalance;
                const timeKinds = [dayCnt > 0, nightCnt > 0, transCnt > 0].filter(Boolean).length;
                divScore += Math.round((timeKinds / 3) * 16);
                const paceKinds = [shortCnt > 0, medCnt > 0, longCnt > 0].filter(Boolean).length;
                divScore += Math.round((paceKinds / 3) * 12);
                divScore += Math.min(12, polaritySet.size * 4);
                if (maxIntStreak >= 4) divScore -= 8;
                if (maxSamePlaceStreak >= 3) divScore -= 8;
                divScore = Math.max(0, Math.min(100, divScore));
            }

            // Recommandations concrètes de pluralité
            const recs = [];
            const missingTypes = SCENE_ARCHETYPES.filter(a => (typeCounts[a.id] || 0) === 0);
            if (total === 0) {
                recs.push({
                    text: 'Démarrez avec un registre fort (ex. Scène visuelle muette d’ouverture ou Révélation) plutôt qu’une scène générique.',
                    suggestType: 'silent_visual',
                    cta: '+ Scène visuelle muette'
                });
            } else {
                if (extCnt === 0 && mixCnt === 0 && total >= 2) {
                    recs.push({
                        text: `100 % de vos scènes sont en intérieur (INT.) : ouvrez l'espace avec une scène en extérieur (EXT.).`,
                        suggestType: 'chase_pressure',
                        cta: '+ Scène EXT. rythmée'
                    });
                }
                if ((typeCounts.silent_visual || 0) === 0 && total >= 2) {
                    recs.push({
                        text: `Aucune scène visuelle muette : ajoutez une séquence purement cinématographique (« Show, Don’t Tell »).`,
                        suggestType: 'silent_visual',
                        cta: '+ Scène muette'
                    });
                }
                if (nightCnt === 0 && transCnt === 0 && total >= 2) {
                    recs.push({
                        text: `Toutes vos scènes se déroulent en plein jour : créez un contraste lumineux (Nuit ou Crépuscule).`,
                        suggestType: 'infiltration',
                        cta: '+ Scène de nuit'
                    });
                }
                if ((typeCounts.intimate_breath || 0) === 0 && total >= 3) {
                    recs.push({
                        text: `Pensez au rythme émotionnel : insérez une scène de respiration intime pour contraster avec la tension.`,
                        suggestType: 'intimate_breath',
                        cta: '+ Respiration intime'
                    });
                }
                if (maxSamePlaceStreak >= 2) {
                    recs.push({
                        text: `Vous enchaînez ${maxSamePlaceStreak} scènes dans le même lieu : cassez le rythme avec un montage ou un nouveau décor.`,
                        suggestType: 'montage',
                        cta: '+ Montage / Ellipse'
                    });
                }
                if (recs.length === 0 && missingTypes.length > 0) {
                    const pick = missingTypes[0];
                    recs.push({
                        text: `Belle diversité ! Pour aller encore plus loin, essayez le registre « ${pick.label} » encore absent du film.`,
                        suggestType: pick.id,
                        cta: `+ ${pick.icon} ${pick.label}`
                    });
                }
            }

            return {
                total, divScore, avgQuality, uniqueTypes, typeCounts, missingTypes,
                intCnt, extCnt, mixCnt, dayCnt, nightCnt, transCnt,
                shortCnt, medCnt, longCnt, maxIntStreak, maxSamePlaceStreak,
                recs: recs.slice(0, 3)
            };
        }
        window.analyzeScenesPlurality = analyzeScenesPlurality;

        // --- MODALE STUDIO SCÈNE ---
        const ssState = {
            stepId: 1,
            targetSceneId: null,
            cat: 'all',
            archId: 'confrontation',
            variationIdx: 0,
            prefix: 'INT.',
            time: 'NUIT',
            locationId: '',
            customPlace: '',
            polarity: 'pos_neg',
            charIds: [],
            draft: { title: '', heading: '', conflict: '', action: '', dialogue: '', sound: '', durationSec: 40 }
        };

        function ssBuildDraftFromArchetype() {
            const arch = SCENE_ARCHETYPES.find(a => a.id === ssState.archId) || SCENE_ARCHETYPES[0];
            const chars = (appState.characters || []);
            const picked = ssState.charIds.map(id => chars.find(c => c.id === id)).filter(Boolean);
            const heroChar = picked[0] || chars[0] || { name: 'Le Héros' };
            const otherChar = picked[1] || chars.find(c => c.id !== heroChar.id) || { name: 'L’Adversaire' };
            const heroFirst = String(heroChar.name || 'Le Héros').split(' ')[0];
            const otherFirst = String(otherChar.name || 'L’Adversaire').split(' ')[0];

            const items = appState.items || [];
            const facts = appState.canonFacts || [];
            const itemName = items.length ? items[ssState.variationIdx % items.length].name.split('(')[0].trim() : 'l’objet clé';
            const factTitle = facts.length ? facts[ssState.variationIdx % facts.length].title : 'le secret enfoui';

            const ctx = {
                hero: heroFirst,
                other: otherFirst,
                heroU: heroFirst.toUpperCase(),
                otherU: otherFirst.toUpperCase(),
                item: itemName,
                hook: factTitle
            };
            const vars = arch.variations(ctx);
            const v = vars[ssState.variationIdx % vars.length];

            const locObj = ssState.locationId ? (appState.locations || []).find(l => String(l.id) === String(ssState.locationId)) : null;
            const placeTxt = (locObj ? locObj.name : (ssState.customPlace || (GENRE_PROFILES[appState.genre]?.label ? `DÉCOR ${GENRE_PROFILES[appState.genre].label.toUpperCase()}` : 'LIEU CLÉ'))).toUpperCase();
            const heading = `${ssState.prefix} ${placeTxt} - ${ssState.time}`;

            ssState.draft = {
                title: v.title,
                heading,
                conflict: v.conflict,
                action: v.action,
                dialogue: v.dialogue,
                sound: arch.sound,
                durationSec: arch.durationSec
            };
        }

        function renderSceneStudioModal() {
            const plur = analyzeScenesPlurality();
            const catBar = document.getElementById('ssCatBar');
            const grid = document.getElementById('ssArchGrid');
            const cfg = document.getElementById('ssConfigCol');
            if (!catBar || !grid || !cfg) return;

            const cats = [
                { id: 'all', label: 'Tous (12)' },
                { id: 'tension', label: '⚔️ Tension' },
                { id: 'emotion', label: '🎭 Émotion' },
                { id: 'visuel', label: '👁️ Visuel & Rythme' },
                { id: 'structure', label: '🗝️ Structure' }
            ];
            catBar.innerHTML = cats.map(c =>
                `<button type="button" class="ss-cat-pill ${ssState.cat === c.id ? 'active' : ''}" onclick="ssSetCategory('${c.id}')">${c.label}</button>`
            ).join('');

            const filtered = ssState.cat === 'all' ? SCENE_ARCHETYPES : SCENE_ARCHETYPES.filter(a => a.cat === ssState.cat);
            grid.innerHTML = filtered.map(a => {
                const cnt = plur.typeCounts[a.id] || 0;
                const badge = cnt === 0
                    ? `<span class="ss-tag is-missing">✨ Nouveau</span>`
                    : `<span class="ss-tag">${cnt}× dans le film</span>`;
                return `
                <button type="button" class="ss-arch-card ${ssState.archId === a.id ? 'active' : ''}" onclick="ssSelectArchetype('${a.id}')">
                    <div class="ss-arch-top">
                        <span class="ss-arch-title">${a.icon} ${escapeHtml(a.label)}</span>
                        ${badge}
                    </div>
                    <div class="ss-arch-desc">${escapeHtml(a.desc)}</div>
                    <div class="ss-arch-meta">
                        <span class="ss-tag">${a.prefix} • ${a.time}</span>
                        <span class="ss-tag">⏱️ ~${a.durationSec}s</span>
                    </div>
                </button>`;
            }).join('');

            const locs = appState.locations || [];
            const chars = appState.characters || [];
            const stepOpts = `<option value="0" ${ssState.stepId === 0 ? 'selected' : ''}>📥 Non classé (Vrac)</option>` +
                (HERO_STEPS || []).map(s => `<option value="${s.id}" ${ssState.stepId === s.id ? 'selected' : ''}>${s.id}. ${escapeHtml(s.title.replace(/^\d+\.\s*/, ''))}</option>`).join('');

            cfg.innerHTML = `
                <div class="ss-field-row-2">
                    <div>
                        <label class="ss-lbl">Étape cible</label>
                        <select onchange="ssStateSet('stepId', parseInt(this.value, 10))">${stepOpts}</select>
                    </div>
                    <div>
                        <label class="ss-lbl">Polarité dramatique</label>
                        <select onchange="ssStateSet('polarity', this.value)">
                            ${SCENE_POLARITIES.map(p => `<option value="${p.id}" ${ssState.polarity === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div class="ss-field-row">
                    <div>
                        <label class="ss-lbl">Cadre</label>
                        <select onchange="ssStateSet('prefix', this.value, true)">
                            <option value="INT." ${ssState.prefix === 'INT.' ? 'selected' : ''}>INT.</option>
                            <option value="EXT." ${ssState.prefix === 'EXT.' ? 'selected' : ''}>EXT.</option>
                            <option value="INT./EXT." ${ssState.prefix === 'INT./EXT.' ? 'selected' : ''}>INT./EXT.</option>
                        </select>
                    </div>
                    <div>
                        <label class="ss-lbl">Lumière / Moment</label>
                        <select onchange="ssStateSet('time', this.value, true)">
                            <option value="JOUR" ${ssState.time === 'JOUR' ? 'selected' : ''}>☀️ JOUR</option>
                            <option value="NUIT" ${ssState.time === 'NUIT' ? 'selected' : ''}>🌙 NUIT</option>
                            <option value="AUBE" ${ssState.time === 'AUBE' ? 'selected' : ''}>🌅 AUBE</option>
                            <option value="CRÉPUSCULE" ${ssState.time === 'CRÉPUSCULE' ? 'selected' : ''}>🌇 CRÉPUSCULE</option>
                            <option value="SOIR" ${ssState.time === 'SOIR' ? 'selected' : ''}>🌆 SOIR</option>
                        </select>
                    </div>
                    <div>
                        <label class="ss-lbl">Lieu (Bible)</label>
                        <select onchange="ssStateSet('locationId', this.value, true)">
                            <option value="">— Lieu libre —</option>
                            ${locs.map(l => `<option value="${l.id}" ${String(ssState.locationId) === String(l.id) ? 'selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
                        </select>
                    </div>
                </div>

                ${chars.length > 0 ? `
                <div>
                    <label class="ss-lbl">Personnages impliqués</label>
                    <div class="ss-char-chips">
                        ${chars.map(c => `<button type="button" class="ss-char-chip ${ssState.charIds.includes(c.id) ? 'active' : ''}" onclick="ssToggleChar(${c.id})">${ssState.charIds.includes(c.id) ? '✓ ' : ''}${escapeHtml(c.name)}</button>`).join('')}
                    </div>
                </div>` : ''}

                <div class="ss-preview-box">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <strong style="font-size:0.78rem; color:var(--ui-accent-text);">📝 Ébauche prête à tourner (modifiable)</strong>
                        <span style="font-size:0.7rem; color:var(--text-muted);">Variation #${(ssState.variationIdx % 2) + 1}</span>
                    </div>
                    <div>
                        <label class="ss-lbl">Intitulé de scène</label>
                        <input type="text" id="ssInputHeading" value="${escapeHtml(ssState.draft.heading)}" oninput="ssSyncDraftField('heading', this.value)">
                    </div>
                    <div class="ss-field-row-2">
                        <div>
                            <label class="ss-lbl">Titre visuel</label>
                            <input type="text" id="ssInputTitle" value="${escapeHtml(ssState.draft.title)}" oninput="ssSyncDraftField('title', this.value)">
                        </div>
                        <div>
                            <label class="ss-lbl">Ambiance sonore</label>
                            <input type="text" id="ssInputSound" value="${escapeHtml(ssState.draft.sound)}" oninput="ssSyncDraftField('sound', this.value)">
                        </div>
                    </div>
                    <div>
                        <label class="ss-lbl">Enjeu / Conflit</label>
                        <textarea id="ssInputConflict" rows="2" oninput="ssSyncDraftField('conflict', this.value)">${escapeHtml(ssState.draft.conflict)}</textarea>
                    </div>
                    <div>
                        <label class="ss-lbl">Action visuelle (« Show, Don’t Tell »)</label>
                        <textarea id="ssInputAction" rows="3" oninput="ssSyncDraftField('action', this.value)">${escapeHtml(ssState.draft.action)}</textarea>
                    </div>
                    <div>
                        <label class="ss-lbl">Amorce de dialogue / sous-texte (optionnel)</label>
                        <textarea id="ssInputDialogue" rows="3" placeholder="(Scène muette : laissez vide)" oninput="ssSyncDraftField('dialogue', this.value)">${escapeHtml(ssState.draft.dialogue)}</textarea>
                    </div>
                </div>
            `;

            const titleEl = document.getElementById('ssModalTitle');
            const footEl = document.getElementById('ssFootActions');
            if (ssState.targetSceneId) {
                if (titleEl) titleEl.textContent = '✨ Muscler la scène active — Studio Scène';
                if (footEl) footEl.innerHTML = `
                    <button type="button" class="btn btn-secondary" onclick="closeSceneStudioModal()">Annuler</button>
                    <button type="button" class="btn btn-secondary" onclick="ssCommitScene(true)">🔀 Créer en Variante B</button>
                    <button type="button" class="btn" onclick="ssCommitScene(false)">✨ Appliquer à la scène</button>
                `;
            } else {
                if (titleEl) titleEl.textContent = '✨ Studio Scène — Qualité & Pluralité (12 archétypes)';
                if (footEl) footEl.innerHTML = `
                    <button type="button" class="btn btn-secondary" onclick="closeSceneStudioModal()">Annuler</button>
                    <button type="button" class="btn" onclick="ssCommitScene(false)">🎬 Créer la scène</button>
                `;
            }
        }

        window.ssSetCategory = function (cat) {
            ssState.cat = cat;
            renderSceneStudioModal();
        };
        window.ssSelectArchetype = function (archId) {
            const arch = SCENE_ARCHETYPES.find(a => a.id === archId);
            if (!arch) return;
            ssState.archId = archId;
            ssState.prefix = arch.prefix;
            ssState.time = arch.time;
            ssState.polarity = arch.polarity;
            ssState.variationIdx = 0;
            ssBuildDraftFromArchetype();
            renderSceneStudioModal();
        };
        window.ssStateSet = function (key, val, rebuild = false) {
            ssState[key] = val;
            if (rebuild) ssBuildDraftFromArchetype();
            renderSceneStudioModal();
        };
        window.ssToggleChar = function (charId) {
            const idx = ssState.charIds.indexOf(charId);
            if (idx >= 0) ssState.charIds.splice(idx, 1);
            else ssState.charIds.push(charId);
            ssBuildDraftFromArchetype();
            renderSceneStudioModal();
        };
        window.ssSyncDraftField = function (field, val) {
            ssState.draft[field] = val;
        };
        window.ssRegenerateVariation = function () {
            ssState.variationIdx += 1;
            ssBuildDraftFromArchetype();
            renderSceneStudioModal();
        };

        window.ssEnrichWithGemini = async function () {
            if (typeof getGeminiKey !== 'function' || !getGeminiKey()) {
                showToast("⚙️ Configurez votre clé API Gemini (Studios › APIs IA) pour l'enrichissement IA — les 12 modèles hors-ligne restent 100 % utilisables !", 4500);
                return;
            }
            const btn = document.getElementById('ssGeminiBoostBtn');
            const origTxt = btn ? btn.textContent : '';
            if (btn) { btn.disabled = true; btn.textContent = '⏳ Enrichissement…'; }
            try {
                const arch = SCENE_ARCHETYPES.find(a => a.id === ssState.archId) || SCENE_ARCHETYPES[0];
                const genreLbl = (GENRE_PROFILES[appState.genre] || {}).label || 'Cinéma';
                const prompt = `Tu es scénariste professionnel (${genreLbl}). Réécris et muscle cette scène de type "${arch.label}" (polarité ${ssState.polarity}) en français cinématographique, concret et visuel ("Show, Don't Tell", sous-texte percutant).\nIntitulé: ${ssState.draft.heading}\nConflit: ${ssState.draft.conflict}\nAction: ${ssState.draft.action}\nDialogue: ${ssState.draft.dialogue}\nRéponds STRICTEMENT au format:\nCONFLIT: ...\nACTION: ...\nSON: ...\nDIALOGUE:\n...`;
                const out = await callGeminiText(prompt);
                if (out) {
                    const mConf = out.match(/CONFLIT\s*:\s*(.+)/i);
                    const mAct = out.match(/ACTION\s*:\s*([\s\S]*?)(?=\nSON\s*:|\nDIALOGUE\s*:|$)/i);
                    const mSon = out.match(/SON\s*:\s*(.+)/i);
                    const mDlg = out.match(/DIALOGUE\s*:\s*([\s\S]*)$/i);
                    if (mConf) ssState.draft.conflict = mConf[1].trim();
                    if (mAct) ssState.draft.action = mAct[1].trim();
                    if (mSon) ssState.draft.sound = mSon[1].trim();
                    if (mDlg) ssState.draft.dialogue = mDlg[1].trim();
                    renderSceneStudioModal();
                    showToast("✨ Scène enrichie par Gemini IA !");
                }
            } catch (e) {
                showToast("⚠️ Erreur Gemini : " + (e.message || e));
            } finally {
                if (btn) { btn.disabled = false; btn.textContent = origTxt || '✨ Enrichir via Gemini'; }
            }
        };

        window.openSceneStudioModal = function (stepId = null, presetTypeId = null, targetSceneId = null) {
            const plur = analyzeScenesPlurality();
            ssState.stepId = (typeof stepId === 'number' && !isNaN(stepId)) ? stepId : (appState.currentStepId || 1);
            ssState.targetSceneId = targetSceneId || null;
            ssState.cat = 'all';
            ssState.variationIdx = 0;

            const chosenArchId = presetTypeId
                || (plur.missingTypes.length > 0 ? plur.missingTypes[0].id : 'confrontation');
            const arch = SCENE_ARCHETYPES.find(a => a.id === chosenArchId) || SCENE_ARCHETYPES[0];
            ssState.archId = arch.id;
            ssState.prefix = arch.prefix;
            ssState.time = arch.time;
            ssState.polarity = arch.polarity;
            ssState.locationId = (appState.locations && appState.locations[0]) ? appState.locations[0].id : '';
            ssState.charIds = (appState.characters || []).slice(0, 2).map(c => c.id);

            if (targetSceneId) {
                const existing = (appState.scenes[ssState.stepId] || []).find(s => s.id === targetSceneId);
                if (existing) {
                    const hm = parseHeadingMeta(existing.heading);
                    ssState.prefix = hm.prefix;
                    ssState.time = hm.time === 'TRANSITION' ? 'CRÉPUSCULE' : (hm.time === 'AUTRE' ? 'JOUR' : hm.time);
                    ssState.locationId = existing.locationId || '';
                    ssState.customPlace = hm.place || '';
                    ssState.charIds = (existing.characterIds || []).slice();
                    if (existing.polarity) ssState.polarity = existing.polarity;
                    if (existing.sceneType) ssState.archId = existing.sceneType;
                }
            }

            ssBuildDraftFromArchetype();
            renderSceneStudioModal();
            const m = document.getElementById('sceneStudioModal');
            if (m) m.classList.remove('hidden');
        };

        window.closeSceneStudioModal = function () {
            const m = document.getElementById('sceneStudioModal');
            if (m) m.classList.add('hidden');
        };

        window.ssCommitScene = function (asVariantB = false) {
            const arch = SCENE_ARCHETYPES.find(a => a.id === ssState.archId) || SCENE_ARCHETYPES[0];
            const stepId = ssState.stepId;
            if (!Array.isArray(appState.scenes[stepId])) appState.scenes[stepId] = [];

            if (ssState.targetSceneId) {
                const sc = appState.scenes[stepId].find(s => s.id === ssState.targetSceneId);
                if (sc) {
                    if (asVariantB && typeof wsCreateVariantFromActiveScene === 'function') {
                        wsCreateVariantFromActiveScene();
                    }
                    sc.sceneType = arch.id;
                    sc.beatType = arch.beatType;
                    sc.polarity = ssState.polarity;
                    sc.sceneTitle = ssState.draft.title || sc.sceneTitle;
                    sc.heading = ssState.draft.heading || sc.heading;
                    sc.conflict = ssState.draft.conflict || sc.conflict;
                    sc.synopsis = ssState.draft.action || sc.synopsis;
                    sc.dialogue = ssState.draft.dialogue;
                    sc.soundAmbience = ssState.draft.sound || sc.soundAmbience;
                    sc.durationSec = ssState.draft.durationSec || sc.durationSec || 35;
                    sc.characterIds = ssState.charIds.slice();
                    if (ssState.locationId) sc.locationId = parseInt(ssState.locationId, 10) || ssState.locationId;
                    saveData();
                    closeSceneStudioModal();
                    if (typeof renderWsScriptSheet === 'function') renderWsScriptSheet();
                    if (typeof renderWsBinder === 'function') renderWsBinder();
                    if (typeof renderWsInspector === 'function') renderWsInspector();
                    if (typeof renderScenes === 'function') renderScenes();
                    if (typeof updateWsLiveStats === 'function') updateWsLiveStats();
                    showToast(`✨ Scène musclée en mode « ${arch.label} » !`);
                    return;
                }
            }

            const newScene = {
                id: createUID(),
                sceneType: arch.id,
                beatType: arch.beatType,
                polarity: ssState.polarity,
                sceneTitle: ssState.draft.title || arch.label,
                heading: ssState.draft.heading || `${arch.prefix} LIEU - ${arch.time}`,
                synopsis: ssState.draft.action || '',
                dialogue: ssState.draft.dialogue || '',
                soundAmbience: ssState.draft.sound || '',
                conflict: ssState.draft.conflict || '',
                durationSec: ssState.draft.durationSec || arch.durationSec || 35,
                characterIds: ssState.charIds.slice(),
                locationId: ssState.locationId ? (parseInt(ssState.locationId, 10) || ssState.locationId) : null,
                image: '',
                imagePrompt: '',
                videoPrompt: '',
                lockCharStyle: true
            };
            appState.scenes[stepId].push(newScene);
            appState.currentStepId = stepId > 0 ? stepId : (appState.currentStepId || 1);
            saveData();
            closeSceneStudioModal();
            if (typeof updateUnifiedWelcomeUI === 'function') updateUnifiedWelcomeUI();
            if (typeof renderWsBinder === 'function') renderWsBinder();
            if (typeof wsSelectScene === 'function') wsSelectScene(stepId, newScene.id, true);
            if (typeof renderScenes === 'function') renderScenes();
            if (typeof updateWsLiveStats === 'function') updateWsLiveStats();
            if (typeof renderAnalytics === 'function') renderAnalytics();
            showToast(`🎬 Scène « ${arch.icon} ${arch.label} » créée !`);
        };

        // --- HOOK INSPECTEUR : CARTE QUALITÉ & POLARITÉ ---
        if (typeof renderWsInspector === 'function') {
            const _origRenderInsp = renderWsInspector;
            renderWsInspector = function () {
                _origRenderInsp.apply(this, arguments);
                const body = document.getElementById('wsInspectorBody');
                if (!body || typeof wsFindScene !== 'function') return;
                const sc = wsFindScene(wsActiveStepId, wsActiveSceneId);
                if (!sc) return;

                const all = getAllFilmScenesOrdered();
                const idx = all.findIndex(x => x.scene.id === sc.id);
                const prevSc = idx > 0 ? all[idx - 1].scene : null;
                const q = analyzeSceneQuality(sc, prevSc);
                const pillCls = q.score >= 80 ? 'is-high' : (q.score >= 55 ? 'is-mid' : 'is-low');
                const curArchId = sc.sceneType || q.archetypeId;

                const card = document.createElement('div');
                card.className = 'ws-insp-card ws-qual-card';
                card.innerHTML = `
                    <div class="ws-insp-title">
                        <span>🎯 Qualité &amp; Registre</span>
                        <span class="ws-qual-pill ${pillCls}">${q.score}/100 • ${q.grade}</span>
                    </div>
                    <div class="ws-qual-bar"><span style="width:${q.score}%;"></span></div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
                        <div>
                            <label>Registre</label>
                            <select onchange="wsUpdateInspField('sceneType', this.value); renderWsInspector();">
                                ${SCENE_ARCHETYPES.map(a => `<option value="${a.id}" ${curArchId === a.id ? 'selected' : ''}>${a.icon} ${escapeHtml(a.label)}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label>Polarité</label>
                            <select onchange="wsUpdateInspField('polarity', this.value); renderWsInspector();">
                                <option value="" ${!sc.polarity ? 'selected' : ''}>— Choisir —</option>
                                ${SCENE_POLARITIES.map(p => `<option value="${p.id}" ${sc.polarity === p.id ? 'selected' : ''}>${p.label}</option>`).join('')}
                            </select>
                        </div>
                    </div>
                    ${q.tips.length > 0 ? `<div class="ws-qual-tips">${q.tips.slice(0, 2).map(t => `<div class="ws-qual-tip-item"><span>•</span><span>${escapeHtml(t)}</span></div>`).join('')}</div>` : `<div style="font-size:0.74rem; color:#6ee7b7;">✅ Scène dramatique complète, concrète et bien contrastée.</div>`}
                    <button type="button" class="btn-mini" style="width:100%;" onclick="openSceneStudioModal(${wsActiveStepId}, '${curArchId}', ${sc.id})">✨ Muscler via Studio Scène</button>
                `;
                body.insertBefore(card, body.firstChild);
            };
            window.renderWsInspector = renderWsInspector;
        }

        // --- HOOK ANALYTICS (RYTHME) : TABLEAU DE PLURALITÉ ---
        function renderScenePluralityDashboard() {
            const box = document.getElementById('scenePluralityContainer');
            if (!box) return;
            const p = analyzeScenesPlurality();
            if (p.total === 0) {
                box.innerHTML = `<div style="text-align:center; padding:18px; color:var(--text-muted); font-size:0.84rem;">
                    Créez vos premières scènes pour mesurer la pluralité de vos registres, décors et rythmes.
                    <div style="margin-top:10px;"><button type="button" class="btn" onclick="openSceneStudioModal(1)">✨ Créer une scène guidée (12 types)</button></div>
                </div>`;
                return;
            }
            const ieTotal = Math.max(1, p.intCnt + p.extCnt + (p.mixCnt || 0));
            const intPct = Math.round((p.intCnt / ieTotal) * 100);
            const extPct = Math.round((p.extCnt / ieTotal) * 100);
            const mixPct = Math.max(0, 100 - intPct - extPct);

            const tTotal = Math.max(1, p.dayCnt + p.nightCnt + p.transCnt);
            const dayPct = Math.round((p.dayCnt / tTotal) * 100);
            const nightPct = Math.round((p.nightCnt / tTotal) * 100);
            const transPct = Math.max(0, 100 - dayPct - nightPct);

            const paceTotal = Math.max(1, p.shortCnt + p.medCnt + p.longCnt);
            const sPct = Math.round((p.shortCnt / paceTotal) * 100);
            const mPct = Math.round((p.medCnt / paceTotal) * 100);
            const lPct = Math.max(0, 100 - sPct - mPct);

            box.innerHTML = `
                <div class="plur-top-grid">
                    <div class="plur-score-box">
                        <div class="plur-score-num">${p.divScore}<span style="font-size:0.95rem; opacity:0.65;">/100</span></div>
                        <div style="font-size:0.74rem; color:var(--text-muted); margin-top:4px;">Indice de Pluralité</div>
                        <div style="font-size:0.72rem; color:var(--text-main); margin-top:4px;">Qualité moy. : <strong>${p.avgQuality}/100</strong></div>
                    </div>
                    <div class="plur-bars">
                        <div class="plur-meter">
                            <div class="plur-meter-head"><span>INT. (${p.intCnt}) • EXT. (${p.extCnt})${p.mixCnt ? ` • Mixte (${p.mixCnt})` : ''}</span><span>Cadre</span></div>
                            <div class="plur-meter-track">
                                <span style="width:${intPct}%; background:#3b82f6;"></span>
                                <span style="width:${extPct}%; background:#10b981;"></span>
                                ${mixPct > 0 ? `<span style="width:${mixPct}%; background:#06b6d4;"></span>` : ''}
                            </div>
                        </div>
                        <div class="plur-meter">
                            <div class="plur-meter-head"><span>☀️ ${p.dayCnt} • 🌙 ${p.nightCnt} • 🌅 ${p.transCnt}</span><span>Lumière</span></div>
                            <div class="plur-meter-track">
                                <span style="width:${dayPct}%; background:#f59e0b;"></span>
                                <span style="width:${nightPct}%; background:#6366f1;"></span>
                                <span style="width:${transPct}%; background:#ec4899;"></span>
                            </div>
                        </div>
                        <div class="plur-meter">
                            <div class="plur-meter-head"><span>⚡ Courtes (${p.shortCnt}) • Moy. (${p.medCnt}) • Longues (${p.longCnt})</span><span>Rythme</span></div>
                            <div class="plur-meter-track">
                                <span style="width:${sPct}%; background:#22d3ee;"></span>
                                <span style="width:${mPct}%; background:#a855f7;"></span>
                                <span style="width:${lPct}%; background:#f97316;"></span>
                            </div>
                        </div>
                        <div class="plur-meter">
                            <div class="plur-meter-head"><span>Registres utilisés</span><span>${p.uniqueTypes} / ${SCENE_ARCHETYPES.length}</span></div>
                            <div class="plur-meter-track">
                                <span style="width:${Math.round((p.uniqueTypes / SCENE_ARCHETYPES.length) * 100)}%; background:var(--accent);"></span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="plur-chips">
                    ${SCENE_ARCHETYPES.map(a => {
                        const c = p.typeCounts[a.id] || 0;
                        return `<button type="button" class="plur-chip ${c > 0 ? 'has-count' : ''}" onclick="openSceneStudioModal(appState.currentStepId || 1, '${a.id}')" title="Créer une scène de type ${escapeHtml(a.label)}">${a.icon} ${escapeHtml(a.label)} <strong>${c}</strong></button>`;
                    }).join('')}
                </div>

                <div class="plur-recs">
                    ${p.recs.map(r => `
                        <div class="plur-rec-row">
                            <span>💡 ${escapeHtml(r.text)}</span>
                            <button type="button" class="btn-mini" onclick="openSceneStudioModal(appState.currentStepId || 1, '${r.suggestType}')">${escapeHtml(r.cta)}</button>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        window.renderScenePluralityDashboard = renderScenePluralityDashboard;

        if (typeof renderAnalytics === 'function') {
            const _origRenderAnalytics = renderAnalytics;
            renderAnalytics = function () {
                _origRenderAnalytics.apply(this, arguments);
                renderScenePluralityDashboard();
            };
            window.renderAnalytics = renderAnalytics;
        }

        // Ajouter Studio Scène dans la palette Ctrl+K
        if (typeof buildCommandPaletteCatalog === 'function') {
            const _origCmdCat = buildCommandPaletteCatalog;
            buildCommandPaletteCatalog = function () {
                const list = _origCmdCat.apply(this, arguments) || [];
                list.unshift({
                    group: '⚡ Actions & Vues',
                    icon: '✨',
                    title: 'Ouvrir le Studio Scène (12 archétypes cinéma)',
                    sub: 'Qualité & Pluralité',
                    run: () => openSceneStudioModal()
                });
                return list;
            };
            window.buildCommandPaletteCatalog = buildCommandPaletteCatalog;
        }
    })();

