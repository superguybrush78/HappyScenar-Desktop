// HappyScenar — production/hover-preview.js : grand aperçu flottant au survol d'une miniature (ex-12 §9)
    // =========================================================================
    // V111 : GRAND APERÇU FLOTTANT FIXE AU SURVOL D'UNE MINIATURE DE SCÈNE
    // =========================================================================
    (function () {
        let previewCard = null;
        let hideTimer = null;

        function ensurePreviewCard() {
            if (previewCard && document.body.contains(previewCard)) return previewCard;
            previewCard = document.createElement("div");
            previewCard.id = "wsHoverPreviewCard";
            previewCard.className = "ws-hover-preview-card hidden";
            previewCard.setAttribute("role", "tooltip");
            previewCard.setAttribute("aria-hidden", "true");
            previewCard.innerHTML = `
                <img id="wsHoverPreviewImg" class="ws-hover-preview-img" src="" alt="">
                <div class="ws-hover-preview-meta">
                    <div id="wsHoverPreviewTitle" class="ws-hover-preview-title"></div>
                    <div id="wsHoverPreviewSub" class="ws-hover-preview-sub"></div>
                </div>
            `;
            document.body.appendChild(previewCard);
            return previewCard;
        }

        function positionCardNearTarget(card, targetEl) {
            card.classList.remove("hidden");
            const rect = targetEl.getBoundingClientRect();
            const cardW = Math.min(460, Math.floor(window.innerWidth * 0.86));
            const cardH = card.getBoundingClientRect().height || 310;
            const margin = 14;

            let left = rect.right + margin;
            if (left + cardW > window.innerWidth - margin) {
                left = Math.max(margin, rect.left - cardW - margin);
            }
            if (left + cardW > window.innerWidth - margin) {
                left = Math.max(margin, Math.floor((window.innerWidth - cardW) / 2));
            }

            let top = rect.top - 12;
            if (top + cardH > window.innerHeight - margin) {
                top = window.innerHeight - cardH - margin;
            }
            if (top < margin) top = margin;

            card.style.left = left + "px";
            card.style.top = top + "px";
        }

        function showFloatingPreview(thumbWrap) {
            if (!thumbWrap) return;
            const imgEl = thumbWrap.querySelector("img.ws-binder-thumb");
            if (!imgEl || !imgEl.getAttribute("src")) return;

            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
            const card = ensurePreviewCard();
            const pImg = card.querySelector("#wsHoverPreviewImg");
            const pTitle = card.querySelector("#wsHoverPreviewTitle");
            const pSub = card.querySelector("#wsHoverPreviewSub");

            const sceneRow = thumbWrap.closest(".ws-binder-scene");
            const titleText = sceneRow?.querySelector(".ws-binder-scene-title")?.textContent?.trim() || "Aperçu de scène";
            const subText = sceneRow?.querySelector(".ws-binder-scene-sub")?.textContent?.trim() || "";

            pImg.src = imgEl.getAttribute("src");
            pTitle.textContent = titleText;
            pSub.textContent = subText;
            pSub.style.display = subText ? "block" : "none";

            positionCardNearTarget(card, thumbWrap);
        }

        function hideFloatingPreview() {
            if (hideTimer) clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                if (previewCard) previewCard.classList.add("hidden");
            }, 60);
        }

        document.addEventListener("mouseover", (e) => {
            const wrap = e.target.closest ? e.target.closest(".ws-binder-thumb-wrap") : null;
            if (wrap) {
                showFloatingPreview(wrap);
            }
        });

        document.addEventListener("mouseout", (e) => {
            const fromWrap = e.target.closest ? e.target.closest(".ws-binder-thumb-wrap") : null;
            if (fromWrap) {
                const toWrap = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(".ws-binder-thumb-wrap") : null;
                if (!toWrap) hideFloatingPreview();
            }
        });

        document.addEventListener("scroll", () => {
            if (previewCard && !previewCard.classList.contains("hidden")) {
                previewCard.classList.add("hidden");
            }
        }, true);
    })();


