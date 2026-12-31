/* ==========================================
   ELY&BRI — GUIDE INTERACTIF
   Le guide s'ouvre depuis le lien du hero.
========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const launch = document.querySelector("#ely-guide-launch");
    if (!launch) return;

    const steps = [
        { selector: ".primary-button", title: "Bienvenue ! ✨", message: "Je suis ton assistante ELY&BRI. Je vais t'accompagner pour laisser un joli message. Clique sur Suivant pour commencer." },
        { selector: "#nom", title: "Ton nom", message: "Inscris ton nom de famille dans ce champ." },
        { selector: "#prenom", title: "Ton prénom", message: "Ajoute ton prénom pour que ton message puisse être identifié." },
        { selector: "#telephone", title: "Ton numéro", message: "Indique ton numéro avec son indicatif international, par exemple +33 ou +241." },
        { selector: "#message", title: "Ton petit mot 💌", message: "Écris tes vœux, tes pensées, tes prières ou quelques mots remplis d'affection." },
        { selector: ".privacy-check", title: "La confidentialité", message: "Coche cette case après avoir pris connaissance de la politique de confidentialité." },
        { selector: "#bouton-envoi", title: "Prêt à envoyer ?", message: "Clique sur ce bouton pour transmettre ton message au livre d'or. Et voilà !" }
    ];

    const guide = document.createElement("aside");
    guide.id = "ely-guide";
    guide.hidden = true;
    guide.setAttribute("role", "dialog");
    guide.setAttribute("aria-modal", "false");
    guide.setAttribute("aria-label", "Guide d'utilisation");
    guide.innerHTML = `
        <img id="ely-guide-character" src="./IMAGES/Élégance moderne en blazer crème.png" alt="Assistante virtuelle ELY&BRI">
        <div class="ely-guide-content">
            <h3 id="ely-guide-title"></h3>
            <p id="ely-guide-message"></p>
            <div class="ely-guide-progress"><div id="ely-guide-progress-bar"></div></div>
            <div class="ely-guide-actions">
                <button id="ely-guide-prev" type="button">← Retour</button>
                <button id="ely-guide-next" type="button">Suivant →</button>
                <button id="ely-guide-close" type="button">Fermer</button>
            </div>
            <div id="ely-guide-counter"></div>
        </div>`;
    //document.body.appendChild(guide);

    const arrow = document.createElement("div");
    arrow.id = "ely-guide-arrow";
    arrow.textContent = "↓";
    arrow.hidden = true;
    arrow.setAttribute("aria-hidden", "true");
    document.body.appendChild(arrow);

    const title = guide.querySelector("#ely-guide-title");
    const message = guide.querySelector("#ely-guide-message");
    const progress = guide.querySelector("#ely-guide-progress-bar");
    const counter = guide.querySelector("#ely-guide-counter");
    const next = guide.querySelector("#ely-guide-next");
    const prev = guide.querySelector("#ely-guide-prev");
    const close = guide.querySelector("#ely-guide-close");
    let currentStep = 0;
    let highlighted = null;
    let positionTimer = null;

    function removeHighlight() {
        if (highlighted) highlighted.classList.remove("ely-guide-highlight");
        highlighted = null;
        arrow.hidden = true;
    }

    function positionArrow() {
        if (!highlighted || !guide.classList.contains("is-open")) return;
        const rect = highlighted.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) { arrow.hidden = true; return; }
        arrow.style.left = `${Math.max(5, Math.min(window.innerWidth - 35, rect.left + rect.width / 2 - 15))}px`;
        arrow.style.top = `${Math.max(5, rect.top - 40)}px`;
        arrow.hidden = false;
    }

    function showStep(index) {
        removeHighlight();
        currentStep = Math.max(0, Math.min(index, steps.length - 1));
        const step = steps[currentStep];
        const target = document.querySelector(step.selector);
        title.textContent = step.title;
        message.textContent = step.message;
        progress.style.width = `${((currentStep + 1) / steps.length) * 100}%`;
        counter.textContent = `Étape ${currentStep + 1} sur ${steps.length}`;
        prev.hidden = currentStep === 0;
        next.textContent = currentStep === steps.length - 1 ? "Terminer ✓" : "Suivant →";
        if (!target) { message.textContent = "Cette zone n'a pas été trouvée sur la page."; return; }
        highlighted = target;
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        clearTimeout(positionTimer);
        positionTimer = setTimeout(() => {
            if (highlighted === target) { target.classList.add("ely-guide-highlight"); positionArrow(); }
        }, 450);
    }

    function openGuide() {
        guide.hidden = false;
        guide.classList.add("is-open");
        launch.setAttribute("aria-expanded", "true");
        showStep(0);
    }

    function closeGuide() {
        clearTimeout(positionTimer);
        removeHighlight();
        guide.classList.remove("is-open");
        guide.hidden = true;
        launch.setAttribute("aria-expanded", "false");
        launch.focus();
    }

    launch.addEventListener("click", openGuide);
    next.addEventListener("click", () => currentStep < steps.length - 1 ? showStep(currentStep + 1) : closeGuide());
    prev.addEventListener("click", () => { if (currentStep > 0) showStep(currentStep - 1); });
    close.addEventListener("click", closeGuide);
    window.addEventListener("resize", positionArrow);
    window.addEventListener("scroll", positionArrow, { passive: true });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !guide.hidden) closeGuide(); });
});
