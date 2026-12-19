// HappyScenar — writing/editor-tools.js : coloration syntaxique live, autocomplétion (@/[/#) & import PDF/Word (ex-07 §2)
    // V64 : COLORATION SYNTAXIQUE LIVE, AUTOCOMPLÉTION (@ / [ / #) & IMPORT PDF/WORD
    // =========================================================================
    var zenAcItems = [];
    var zenAcIndex = 0;
    var zenAcTrigger = null; // { start, end, kind }
    var zenPendingImport = null; // { fileName, text }
    var hjPdfJsLoadingPromise = null;

    // ---------- 1. COLORATION SYNTAXIQUE LIVE ----------
    function highlightZenLine(line) {
        const trimmed = line.trim();
        if (!trimmed) return escapeHtml(line);

        // #etape 1..12
        if (/^#\s*(?:e|é)tape\s*\d{1,2}\b/i.test(trimmed)) {
            return `<span class="zh-step">${escapeHtml(line)}</span>`;
        }
        // En-tête de scène INT. / EXT. / SCÈNE / ##
        if (/^(?:INT\.|EXT\.|INT\/EXT\.|EXT\/INT\.|I\/E\.|SC[ÈE]NE\b|##\s+)/i.test(trimmed)) {
            return `<span class="zh-heading">${escapeHtml(line)}</span>`;
        }
        // Métatag [cle: valeur]
        const metaM = line.match(/^(\s*)(\[(?:enjeu|conflit|son|audio|musique|duree|durée|perso|personnages?|note)\s*:)([^\]]*)(\])(\s*)$/i);
        if (metaM) {
            return `${escapeHtml(metaM[1])}<span class="zh-meta-key">${escapeHtml(metaM[2])}</span><span class="zh-meta-val">${escapeHtml(metaM[3])}</span><span class="zh-meta-key">${escapeHtml(metaM[4])}</span>${escapeHtml(metaM[5])}`;
        }
        // Dialogue @Nom (intention) : réplique
        const atM = line.match(/^(\s*)(@[^:(]+?)((?:\s*\([^)]+\))*)(\s*:\s*)(.*)$/);
        if (atM) {
            return `${escapeHtml(atM[1])}<span class="zh-speaker">${escapeHtml(atM[2])}</span><span class="zh-dir">${escapeHtml(atM[3])}</span><span class="zh-speaker">${escapeHtml(atM[4])}</span><span class="zh-speech">${escapeHtml(atM[5])}</span>`;
        }
        // Dialogue classique NOM_MAJ : réplique
        const clM = line.match(/^(\s*)([A-ZÀ-Ÿ0-9][A-ZÀ-Ÿ0-9\s.'-]{1,28})((?:\s*\([^)]+\))*)(\s*:\s*)(.*)$/);
        if (clM && clM[2].trim() === clM[2].trim().toUpperCase()) {
            return `${escapeHtml(clM[1])}<span class="zh-speaker">${escapeHtml(clM[2])}</span><span class="zh-dir">${escapeHtml(clM[3])}</span><span class="zh-speaker">${escapeHtml(clM[4])}</span><span class="zh-speech">${escapeHtml(clM[5])}</span>`;
        }
        // Didascalie seule entre parenthèses
        if (/^\([^)]+\)$/.test(trimmed)) {
            return `<span class="zh-stage">${escapeHtml(line)}</span>`;
        }
        return escapeHtml(line);
    }

    function renderZenSyntaxHighlight() {
        const ta = document.getElementById('zenScriptTextarea');
        const backdrop = document.getElementById('zenHighlightBackdrop');
        if (!ta || !backdrop) return;
        const val = ta.value || '';
        const htmlLines = val.split('\n').map(highlightZenLine).join('\n');
        // Un retour à la ligne final garantit la même hauteur scrollable quand la dernière ligne est vide
        backdrop.innerHTML = htmlLines + (val.endsWith('\n') ? '\n ' : '\n');
        backdrop.scrollTop = ta.scrollTop;
        backdrop.scrollLeft = ta.scrollLeft;
    }

    // ---------- 2. AUTOCOMPLÉTION (@Perso, [métatag], #etape) ----------
    function getZenCaretClientCoords(ta, pos) {
        const style = window.getComputedStyle(ta);
        const div = document.createElement('div');
        const props = [
            'boxSizing', 'width', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
            'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
            'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
            'whiteSpace', 'wordWrap', 'overflowWrap', 'tabSize'
        ];
        props.forEach(p => { div.style[p] = style[p]; });
        div.style.position = 'fixed';
        div.style.visibility = 'hidden';
        div.style.top = '-9999px';
        div.style.left = '-9999px';
        div.style.height = 'auto';
        div.textContent = ta.value.slice(0, pos);
        const marker = document.createElement('span');
        marker.textContent = '\u200b';
        div.appendChild(marker);
        document.body.appendChild(div);

        const taRect = ta.getBoundingClientRect();
        const top = taRect.top + marker.offsetTop - ta.scrollTop + parseFloat(style.lineHeight || 26);
        const left = taRect.left + marker.offsetLeft - ta.scrollLeft;
        document.body.removeChild(div);
        return {
            top: Math.max(12, Math.min(window.innerHeight - 250, top)),
            left: Math.max(12, Math.min(window.innerWidth - 270, left))
        };
    }

    function hideZenAutocomplete() {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (menu) menu.classList.add('hidden');
        zenAcItems = [];
        zenAcTrigger = null;
        zenAcIndex = 0;
    }

    function updateZenAutocomplete() {
        const ta = document.getElementById('zenScriptTextarea');
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!ta || !menu || document.activeElement !== ta) { hideZenAutocomplete(); return; }

        const pos = ta.selectionStart;
        if (pos !== ta.selectionEnd) { hideZenAutocomplete(); return; }
        const before = ta.value.slice(0, pos);
        const lineStart = before.lastIndexOf('\n') + 1;
        const linePrefix = before.slice(lineStart);

        let items = [];
        let trigger = null;

        // A. Déclencheur @Personnage
        const atMatch = linePrefix.match(/(?:^|\s)@([^\s:(\n]*)$/);
        if (atMatch) {
            const q = atMatch[1].toLowerCase();
            const startIdx = pos - atMatch[1].length - 1;
            trigger = { start: startIdx, end: pos, kind: 'char' };
            const chars = (appState.characters || []).map(c => ({
                label: `@${c.name}`,
                sub: c.archetype || 'Personnage',
                insert: `@${c.name} : `,
                cursorBack: 0,
                avatarHtml: typeof speakerAvatarHtml === 'function' ? speakerAvatarHtml(c.name, c, 'avatar-xs') : ''
            }));
            chars.push(
                { label: '@VOIX OFF', sub: 'Narration', insert: '@VOIX OFF : ', cursorBack: 0, avatarHtml: '' },
                { label: '@NARRATEUR', sub: 'Voix-Off', insert: '@NARRATEUR : ', cursorBack: 0, avatarHtml: '' }
            );
            items = chars.filter(it => it.label.toLowerCase().includes(q));
        }

        // B. Déclencheur [métatag
        if (!trigger) {
            const metaMatch = linePrefix.match(/\[([a-zA-Zéèêà]*)$/);
            if (metaMatch) {
                const q = metaMatch[1].toLowerCase();
                const startIdx = pos - metaMatch[1].length - 1;
                trigger = { start: startIdx, end: pos, kind: 'meta' };
                const metas = [
                    { label: '[enjeu: ]', sub: 'Tension / Conflit', insert: '[enjeu: ]', cursorBack: 1 },
                    { label: '[son: ]', sub: 'Ambiance / Foley', insert: '[son: ]', cursorBack: 1 },
                    { label: '[musique: ]', sub: 'Thème musical', insert: '[musique: ]', cursorBack: 1 },
                    { label: '[duree: 10s]', sub: 'Durée du plan', insert: '[duree: 10s]', cursorBack: 1 },
                    { label: '[perso: ]', sub: 'Personnages présents', insert: '[perso: ]', cursorBack: 1 }
                ];
                items = metas.filter(it => it.label.toLowerCase().includes(q));
            }
        }

        // C. Déclencheur #etape
        if (!trigger) {
            const hashMatch = linePrefix.match(/^#([a-zA-Zéèê0-9\s]*)$/);
            if (hashMatch) {
                const q = hashMatch[1].trim().toLowerCase();
                const startIdx = lineStart;
                trigger = { start: startIdx, end: pos, kind: 'step' };
                items = HERO_STEPS.map(st => ({
                    label: `#etape ${st.id}`,
                    sub: st.short.replace(/^\d+\.\s*/, ''),
                    insert: `#etape ${st.id} — ${st.title.replace(/^\d+\.\s*/, '')}\n\nINT. `,
                    cursorBack: 0
                })).filter(it => !q || it.label.includes(q) || it.sub.toLowerCase().includes(q) || 'etape'.startsWith(q));
            }
        }

        if (!trigger || items.length === 0) {
            hideZenAutocomplete();
            return;
        }

        zenAcTrigger = trigger;
        zenAcItems = items;
        zenAcIndex = 0;
        renderZenAutocompleteMenu(ta, pos);
    }

    function renderZenAutocompleteMenu(ta, pos) {
        const menu = document.getElementById('zenAutocompleteMenu');
        if (!menu) return;
        menu.innerHTML = zenAcItems.map((it, idx) => `
            <div class="zen-ac-item ${idx === zenAcIndex ? 'active' : ''}" role="option" aria-selected="${idx === zenAcIndex}" onmousedown="event.preventDefault(); applyZenAutocomplete(${idx});">
                <div class="zen-ac-left">
                    ${it.avatarHtml || ''}
                    <span class="zen-ac-label">${escapeHtml(it.label)}</span>
                </div>
                <span class="zen-ac-sub">${escapeHtml(it.sub || '')}</span>
            </div>
        `).join('');
        const coords = getZenCaretClientCoords(ta, pos);
        menu.style.top = coords.top + 'px';
        menu.style.left = coords.left + 'px';
        menu.classList.remove('hidden');
    }

    function applyZenAutocomplete(idx) {
        const ta = document.getElementById('zenScriptTextarea');
        const item = zenAcItems[idx];
        if (!ta || !item || !zenAcTrigger) { hideZenAutocomplete(); return; }

        const before = ta.value.slice(0, zenAcTrigger.start);
        const after = ta.value.slice(zenAcTrigger.end);
        ta.value = before + item.insert + after;
        const newPos = zenAcTrigger.start + item.insert.length - (item.cursorBack || 0);
        ta.focus();
        ta.setSelectionRange(newPos, newPos);
        hideZenAutocomplete();
        onZenTextareaInput();
    }

    // ---------- 3. IMPORT PDF / WORD (.docx) / TXT / MD DANS MODE ÉCRITURE ----------
    function normalizeImportedScriptText(rawText) {
        return String(rawText || '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/\u00a0/g, ' ')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
    }

    async function extractTextFromDocxArrayBuffer(arrayBuffer) {
        if (typeof readZipEntries !== 'function') {
            throw new Error("Lecteur ZIP interne indisponible pour lire ce .docx.");
        }
        const entries = await readZipEntries(arrayBuffer);
        const docEntry = entries.find(e => e.path.toLowerCase() === 'word/document.xml');
        if (!docEntry) {
            throw new Error("Fichier Word (.docx) invalide : word/document.xml introuvable.");
        }
        const xmlStr = new TextDecoder('utf-8').decode(docEntry.bytes);
        const xmlDoc = new DOMParser().parseFromString(xmlStr, 'application/xml');
        const paragraphs = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
        const outLines = [];

        paragraphs.forEach(p => {
            let line = '';
            const walk = (node) => {
                if (!node) return;
                if (node.nodeType === 1) {
                    const local = (node.localName || node.nodeName || '').toLowerCase();
                    if (local === 't') { line += node.textContent || ''; return; }
                    if (local === 'tab') { line += '    '; return; }
                    if (local === 'br' || local === 'cr') { line += '\n'; return; }
                }
                for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
            };
            walk(p);
            outLines.push(line);
        });

        return normalizeImportedScriptText(outLines.join('\n'));
    }

    function ensurePdfJsLoaded() {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (hjPdfJsLoadingPromise) return hjPdfJsLoadingPromise;
        hjPdfJsLoadingPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.onload = () => {
                if (window.pdfjsLib) {
                    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                    resolve(window.pdfjsLib);
                } else {
                    reject(new Error("PDF.js chargé mais pdfjsLib introuvable."));
                }
            };
            script.onerror = () => reject(new Error("Impossible de charger le lecteur PDF (connexion requise pour PDF.js). Astuce : enregistrez votre document en .docx ou .txt pour un import 100 % hors-ligne."));
            document.head.appendChild(script);
        });
        return hjPdfJsLoadingPromise;
    }

    async function extractTextFromPdfArrayBuffer(arrayBuffer) {
        const pdfjsLib = await ensurePdfJsLoaded();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const pageTexts = [];

        for (let p = 1; p <= pdf.numPages; p++) {
            const page = await pdf.getPage(p);
            const content = await page.getTextContent();
            let lastY = null;
            let pageOut = '';
            content.items.forEach(item => {
                const str = item.str || '';
                const y = item.transform ? item.transform[5] : null;
                if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
                    pageOut += '\n';
                } else if (pageOut && !pageOut.endsWith('\n') && !pageOut.endsWith(' ') && str && !str.startsWith(' ')) {
                    pageOut += ' ';
                }
                pageOut += str;
                if (item.hasEOL) pageOut += '\n';
                if (y !== null) lastY = y;
            });
            pageTexts.push(pageOut.trim());
        }
        return normalizeImportedScriptText(pageTexts.filter(Boolean).join('\n\n'));
    }

    async function processZenImportedFile(file) {
        if (!file) return;
        const name = (file.name || '').toLowerCase();
        try {
            showToast(`⏳ Lecture de « ${file.name} » en cours...`);
            let extracted = '';
            if (name.endsWith('.docx')) {
                extracted = await extractTextFromDocxArrayBuffer(await file.arrayBuffer());
            } else if (name.endsWith('.pdf')) {
                extracted = await extractTextFromPdfArrayBuffer(await file.arrayBuffer());
            } else if (name.endsWith('.txt') || name.endsWith('.md') || name.endsWith('.markdown')) {
                extracted = normalizeImportedScriptText(await file.text());
            } else if (name.endsWith('.doc')) {
                showToast("⚠️ L'ancien format .doc binaire n'est pas lisible par le navigateur : enregistrez-le en .docx dans Word ou LibreOffice.", 6000);
                return;
            } else {
                showToast("⚠️ Format non pris en charge. Utilisez .docx (Word), .pdf, .txt ou .md.", 4500);
                return;
            }

            if (!extracted) {
                showToast("⚠️ Aucun texte exploitable trouvé dans ce fichier (PDF scanné en image ?).", 5000);
                return;
            }

            const existingScenesCount = Object.values(appState.scenes || {}).reduce((acc, arr) => acc + (arr ? arr.length : 0), 0);
            const isDefaultBlank = existingScenesCount === 0;

            if (isDefaultBlank) {
                applyZenImportedText(extracted, 'replace', file.name);
            } else {
                zenPendingImport = { fileName: file.name, text: extracted };
                const words = extracted.split(/\s+/).filter(Boolean).length;
                const metaEl = document.getElementById('zenImportMeta');
                if (metaEl) metaEl.textContent = `Fichier : ${file.name} • ${words} mots extraits. Comment souhaitez-vous l'insérer ?`;
                const prevEl = document.getElementById('zenImportPreview');
                if (prevEl) prevEl.textContent = extracted.slice(0, 600) + (extracted.length > 600 ? '\n…' : '');
                document.getElementById('zenImportChoiceModal').classList.remove('hidden');
            }
        } catch (err) {
            console.error('Import PDF/Word échoué :', err);
            showToast(`❌ Erreur d'import : ${err.message || err}`, 6500);
        }
    }

    function handleZenDocumentImport(event) {
        const file = event.target && event.target.files ? event.target.files[0] : null;
        if (file) processZenImportedFile(file);
        if (event.target) event.target.value = '';
    }

    function closeZenImportChoiceModal() {
        document.getElementById('zenImportChoiceModal').classList.add('hidden');
        zenPendingImport = null;
    }

    function confirmZenImportChoice(mode) {
        if (!zenPendingImport) { closeZenImportChoiceModal(); return; }
        const { text, fileName } = zenPendingImport;
        closeZenImportChoiceModal();
        applyZenImportedText(text, mode, fileName);
    }


    (function bindZenV64Enhancements() {
        const ta = document.getElementById('zenScriptTextarea');
        const backdrop = document.getElementById('zenHighlightBackdrop');
        if (ta) {
            ta.addEventListener('scroll', () => {
                if (backdrop) {
                    backdrop.scrollTop = ta.scrollTop;
                    backdrop.scrollLeft = ta.scrollLeft;
                }
                hideZenAutocomplete();
            });
            ta.addEventListener('click', () => updateZenAutocomplete());
            ta.addEventListener('blur', () => setTimeout(hideZenAutocomplete, 160));
            ta.addEventListener('keydown', (e) => {
                const menu = document.getElementById('zenAutocompleteMenu');
                if (menu && !menu.classList.contains('hidden') && zenAcItems.length > 0) {
                    if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        zenAcIndex = (zenAcIndex + 1) % zenAcItems.length;
                        renderZenAutocompleteMenu(ta, ta.selectionStart);
                        return;
                    }
                    if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        zenAcIndex = (zenAcIndex - 1 + zenAcItems.length) % zenAcItems.length;
                        renderZenAutocompleteMenu(ta, ta.selectionStart);
                        return;
                    }
                    if (e.key === 'Enter' || e.key === 'Tab') {
                        e.preventDefault();
                        applyZenAutocomplete(zenAcIndex);
                        return;
                    }
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        hideZenAutocomplete();
                        return;
                    }
                }
            });
        }

        // Glisser-déposer un PDF, Word (.docx) ou TXT directement dans la zone d'écriture
        const stage = document.getElementById('zenEditorStage');
        if (stage) {
            stage.addEventListener('dragover', (e) => {
                e.preventDefault();
                stage.classList.add('drop-zone-active');
            });
            stage.addEventListener('dragleave', () => stage.classList.remove('drop-zone-active'));
            stage.addEventListener('drop', (e) => {
                e.preventDefault();
                stage.classList.remove('drop-zone-active');
                const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
                if (file) processZenImportedFile(file);
            });
        }
    })();


