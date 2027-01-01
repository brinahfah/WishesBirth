
/**
 * ==========================================
 * WISHESBIRTH
 * TABLEAU DE BORD ADMINISTRATEUR
 * ==========================================
 */

import { supabase } from "../config/supabase.js";

// ==========================================
// ELEMENTS HTML
// ==========================================

const nombreInvites = document.getElementById("nombre-invites");

const nombreMessages = document.getElementById("nombre-messages");

const listeLettres = document.getElementById("liste-lettres");

const messageStatistiques = document.getElementById(
    "message-statistiques"
);

const messageLettres = document.getElementById(
    "message-lettres"
);

const boutonDeconnexion = document.getElementById(
    "bouton-deconnexion"
);


// ==========================================
// VERIFICATION ADMINISTRATEUR
// ==========================================

async function verifierAccesAdministrateur() {

    try {

        const { data, error } = await supabase.auth.getSession();

        if (error) {
            throw error;
        }

        const session = data.session;

        // Vérifier la connexion

        if (!session || !session.user) {

            window.location.replace("./connexion.html");

            return false;
        }

        // Vérifier les droits administrateur

        const { data: estAdmin, error: erreurAdmin } =
            await supabase.rpc("est_administrateur");

        if (erreurAdmin) {
            throw erreurAdmin;
        }

        if (estAdmin !== true) {

            await supabase.auth.signOut();

            window.location.replace("./connexion.html");

            return false;
        }

        // Accès autorisé

        document.body.classList.remove("dashboard-loading");

        return true;

    } catch (error) {

        console.error(
            "Erreur de vérification administrateur :",
            error
        );

        await supabase.auth.signOut();

        window.location.replace("./connexion.html");

        return false;
    }

}


// ==========================================
// CHARGEMENT DES STATISTIQUES
// ==========================================

async function chargerStatistiques() {

    try {

        messageStatistiques.textContent = "";

        const { data, error } = await supabase.rpc(
            "obtenir_statistiques"
        );

        if (error) {
            throw error;
        }

        // La fonction RETURNS TABLE renvoie un tableau

        const statistiques = Array.isArray(data)
            ? data[0]
            : data;

        if (!statistiques) {

            throw new Error(
                "Aucune statistique reçue."
            );
        }

        nombreInvites.textContent =
            statistiques.nombre_invites;

        nombreMessages.textContent =
            statistiques.nombre_lettres;

    } catch (error) {

        console.error(
            "Erreur chargement statistiques :",
            error
        );

        nombreInvites.textContent = "—";

        nombreMessages.textContent = "—";

        messageStatistiques.textContent =
            "Impossible de charger les statistiques.";

    }

}


// ==========================================
// FORMATAGE DES DATES
// ==========================================

function formaterDate(date) {

    if (!date) {
        return "Date non disponible";
    }

    const dateFormatee = new Date(date);

    if (Number.isNaN(dateFormatee.getTime())) {
        return "Date non disponible";
    }

    return new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    }).format(dateFormatee);

}

// ==========================================
// FERMETURE FLUIDE D'UNE LETTRE
// ==========================================

function fermerLettre(carte) {

    if (
        !carte.classList.contains("is-open") ||
        carte.classList.contains("is-closing")
    ) {
        return;
    }

    // Déclencher l'animation de fermeture

    carte.classList.add("is-closing");

    // Attendre la fin de l'animation

    setTimeout(() => {

        carte.classList.remove(
            "is-open",
            "is-closing"
        );

        const boutonEnveloppe =
            carte.querySelector(".envelope-trigger");

        const indication =
            carte.querySelector(".envelope-hint");

        if (boutonEnveloppe) {

            boutonEnveloppe.setAttribute(
                "aria-expanded",
                "false"
            );

            boutonEnveloppe.focus();

        }

        if (indication) {

            indication.textContent =
                "Cliquer pour ouvrir";

        }

    }, 550);

}


// ==========================================
// CREATION D'UNE ENVELOPPE
// ==========================================

function creerEnveloppe(lettre, index) {

    // Création de la carte principale

    const carte = document.createElement("article");

    carte.className = "letter-card";

    carte.style.animationDelay = `${index * 0.08}s`;

    // ==================================
    // PAPIER DE LA LETTRE
    // ==================================

    const papier = document.createElement("div");

    papier.className = "letter-paper";

    const titreLettre = document.createElement("h3");

    titreLettre.textContent =
        `Un mot de ${lettre.prenom}`;

    const contenuLettre = document.createElement("p");

    const messageOriginal = lettre.message || "";

    contenuLettre.setAttribute("aria-label", messageOriginal);

    // Découper le message en mots et espaces
    const morceaux = messageOriginal.match(/\S+|\s+/g) || [];

    let compteurMot = 0;

    morceaux.forEach((morceau) => {

        // Conserver les espaces entre les mots
        if (/^\s+$/.test(morceau)) {

            contenuLettre.appendChild(
                document.createTextNode(morceau)
            );

            return;
        }

        const mot = document.createElement("span");

        mot.className = "letter-word";

        mot.textContent = morceau;

        mot.style.animationDelay =
            `${Math.min(compteurMot * 45, 1800)}ms`;

        contenuLettre.appendChild(mot);

        compteurMot++;

    });

    const dateLettre = document.createElement("span");

    // ==================================
    // BOUTON FERMETURE
    // ==================================

    const boutonFermer = document.createElement("button");

    boutonFermer.type = "button";

    boutonFermer.className = "letter-close-button";

    boutonFermer.textContent = "×";

    boutonFermer.setAttribute(
        "aria-label",
        "Fermer la lettre"
    );

    boutonFermer.addEventListener("click", () => {

        fermerLettre(carte);

    });

    dateLettre.className = "letter-date";

    dateLettre.textContent =
        formaterDate(lettre.date_envoi);

    papier.append(
    boutonFermer,
    titreLettre,
    contenuLettre,
    dateLettre
    );

    // ==================================
    // ENVELOPPE
    // ==================================

    const boutonEnveloppe = document.createElement("button");

    boutonEnveloppe.type = "button";

    boutonEnveloppe.className = "envelope-trigger";

    boutonEnveloppe.setAttribute(
        "aria-expanded",
        "false"
    );

    boutonEnveloppe.setAttribute(
        "aria-label",
        `Ouvrir la lettre de ${lettre.prenom} ${lettre.nom}`
    );

    const enveloppe = document.createElement("div");

    enveloppe.className = "envelope";

    // Rabat

    const rabat = document.createElement("div");

    rabat.className = "envelope-flap";

    // Devant de l'enveloppe

    const devant = document.createElement("div");

    devant.className = "envelope-pocket";

    // Nom de l'expéditeur

    const nomExpediteur = document.createElement("span");

    nomExpediteur.className = "envelope-name";

    nomExpediteur.textContent =
        `${lettre.prenom} ${lettre.nom}`;

    // Sceau doré

    const sceau = document.createElement("span");

    sceau.className = "envelope-seal";

    sceau.textContent = "✦";

    // Indication

    const indication = document.createElement("span");

    indication.className = "envelope-hint";

    indication.textContent = "Cliquer pour ouvrir";

    enveloppe.append(
        rabat,
        devant,
        nomExpediteur,
        sceau,
        indication
    );

    boutonEnveloppe.appendChild(enveloppe);

    // ==========================================
    // OUVERTURE / FERMETURE
    // ==========================================

    boutonEnveloppe.addEventListener("click", () => {

        const estOuverte =
            carte.classList.contains("is-open");

        if (estOuverte) {

            fermerLettre(carte);

            return;

        }

        carte.classList.add("is-open");

        boutonEnveloppe.setAttribute(
            "aria-expanded",
            "true"
        );

        indication.textContent =
            "Cliquer pour refermer";

    });

    // ==================================
    // BOUTON DE SUPPRESSION
    // ==================================

    const boutonSupprimer = document.createElement("button");

    boutonSupprimer.type = "button";

    boutonSupprimer.className = "delete-letter-button";

    boutonSupprimer.textContent = "✕ Supprimer cette lettre";

    boutonSupprimer.addEventListener("click", async () => {

        const confirmation = window.confirm(
            `Voulez-vous vraiment supprimer la lettre de ${lettre.prenom} ${lettre.nom} ?\n\nL'expéditeur sera également supprimé.`
        );

        if (!confirmation) {
            return;
        }

        await supprimerLettre(
            lettre.id_lettre,
            carte,
            boutonSupprimer
        );

    });

    // Assemblage final

    carte.append(
        papier,
        boutonEnveloppe,
        boutonSupprimer
    );

    return carte;

}

// ==========================================
// FERMETURE AVEC LA TOUCHE ECHAP
// ==========================================

document.addEventListener("keydown", (event) => {

    if (event.key !== "Escape") {
        return;
    }

    const carteOuverte =
        document.querySelector(
            ".letter-card.is-open:not(.is-closing)"
        );

    if (carteOuverte) {

        fermerLettre(carteOuverte);

    }

});

// ==========================================
// CHARGEMENT DES LETTRES
// ==========================================

async function chargerLettres() {

    listeLettres.replaceChildren();

    messageLettres.textContent =
        "Les souvenirs arrivent... ✨";

    try {

        const { data, error } = await supabase.rpc(
            "obtenir_lettres"
        );

        if (error) {
            throw error;
        }

        // Aucune lettre

        if (!data || data.length === 0) {

            messageLettres.textContent =
                "Aucune lettre pour le moment. La boîte aux merveilles attend ses premiers souvenirs. 💌";

            return;
        }

        messageLettres.textContent = "";

        // Création des enveloppes

        data.forEach((lettre, index) => {

            const enveloppe = creerEnveloppe(
                lettre,
                index
            );

            listeLettres.appendChild(enveloppe);

        });

    } catch (error) {

        console.error(
            "Erreur chargement des lettres :",
            error
        );

        messageLettres.textContent =
            "Impossible de récupérer les lettres. Veuillez réessayer.";

    }

}


// ==========================================
// SUPPRESSION D'UNE LETTRE
// ==========================================

async function supprimerLettre(
    idLettre,
    carte,
    bouton
) {

    bouton.disabled = true;

    bouton.textContent = "Suppression...";

    try {

        const { data, error } = await supabase.rpc(
            "supprimer_lettre",
            {
                p_id_lettre: idLettre
            }
        );

        if (error) {
            throw error;
        }

        if (data !== true) {

            throw new Error(
                "Cette lettre n'existe plus."
            );
        }

        // Retirer la carte de l'affichage

        carte.style.transition = "opacity 0.3s ease";

        carte.style.opacity = "0";

        setTimeout(() => {

            carte.remove();

            if (listeLettres.children.length === 0) {

                messageLettres.textContent =
                    "La boîte aux merveilles est maintenant vide. 💌";

            }

        }, 300);

        // Actualiser les statistiques

        await chargerStatistiques();

    } catch (error) {

        console.error(
            "Erreur suppression lettre :",
            error
        );

        window.alert(
            "Impossible de supprimer cette lettre. Veuillez réessayer."
        );

        bouton.disabled = false;

        bouton.textContent = "✕ Supprimer cette lettre";

    }

}


// ==========================================
// DECONNEXION
// ==========================================

boutonDeconnexion.addEventListener("click", async () => {

    const confirmation = window.confirm(
        "Souhaites-tu vraiment te déconnecter ?"
    );

    if (!confirmation) {
        return;
    }

    boutonDeconnexion.disabled = true;

    boutonDeconnexion.textContent = "Déconnexion...";

    try {

        const { error } = await supabase.auth.signOut();

        if (error) {
            throw error;
        }

        window.location.replace("./connexion.html");

    } catch (error) {

        console.error(
            "Erreur déconnexion :",
            error
        );

        boutonDeconnexion.disabled = false;

        boutonDeconnexion.textContent = "✧ Déconnexion";

        window.alert(
            "La déconnexion n'a pas pu être effectuée."
        );

    }

});


// ==========================================
// INITIALISATION DU DASHBOARD
// ==========================================

async function initialiserDashboard() {

    const accesAutorise =
        await verifierAccesAdministrateur();

    if (!accesAutorise) {
        return;
    }

    // Charger les données

    await Promise.all([
        chargerStatistiques(),
        chargerLettres()
    ]);

}

initialiserDashboard();
