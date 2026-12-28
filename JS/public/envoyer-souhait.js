
import { supabasePublic } from "../config/supabase.js";

// ======================================
// RÉCUPÉRATION DES ÉLÉMENTS HTML
// ======================================

const formulaire = document.getElementById("formulaire-souhait");

const nomInput = document.getElementById("nom");
const prenomInput = document.getElementById("prenom");
const telephoneInput = document.getElementById("telephone");
const messageInput = document.getElementById("message");

const compteur = document.getElementById("compteur");
const boutonEnvoi = document.getElementById("bouton-envoi");
const texteBouton = boutonEnvoi.querySelector(".button-text");

const messageErreur = document.getElementById("message-erreur");

const confirmation = document.getElementById("confirmation");
const formulaireConteneur = formulaire;

const confirmationMessage = document.getElementById("confirmation-message");
const confirmationAuteur = document.getElementById("confirmation-auteur");
const confirmationDate = document.getElementById("confirmation-date");

const nouveauMessage = document.getElementById("nouveau-message");

// ======================================
// COMPTEUR DE CARACTÈRES
// ======================================

messageInput.addEventListener("input", () => {
    compteur.textContent = `${messageInput.value.length} / 2000`;
});

// ======================================
// AFFICHAGE DES ERREURS
// ======================================

function afficherErreur(message) {
    messageErreur.textContent = message;
    messageErreur.className = "form-feedback error";
}

function effacerErreur() {
    messageErreur.textContent = "";
    messageErreur.className = "form-feedback";
}

// ======================================
// VALIDATION DES DONNÉES
// ======================================

function verifierDonnees(nom, prenom, telephone, message) {

    if (!nom || !prenom || !telephone || !message) {
        return "Tous les champs sont obligatoires.";
    }

    if (nom.length > 100 || prenom.length > 100) {
        return "Le nom et le prénom ne doivent pas dépasser 100 caractères.";
    }

    // Format international : +33, +241, etc.
    const telephoneValide = /^\+[1-9][0-9]{7,14}$/;

    if (!telephoneValide.test(telephone)) {
        return "Le numéro doit être au format international, par exemple +33123456789.";
    }

    if (message.length > 2000) {
        return "Ton message ne peut pas dépasser 2000 caractères.";
    }

    if (message.trim().length === 0) {
        return "Ton message ne peut pas être vide.";
    }

    return null;
}

// ======================================
// ENVOI DU SOUHAIT
// ======================================

formulaire.addEventListener("submit", async (event) => {

    event.preventDefault();

    effacerErreur();

    const nom = nomInput.value.trim();
    const prenom = prenomInput.value.trim();
    const telephone = telephoneInput.value.trim().replace(/\s+/g, "");
    const message = messageInput.value.trim();

    // Vérification des données
    const erreur = verifierDonnees(
        nom,
        prenom,
        telephone,
        message
    );

    if (erreur) {
        afficherErreur(erreur);
        return;
    }

    // Protection contre les doubles clics
    boutonEnvoi.disabled = true;
    texteBouton.textContent = "Envoi en cours...";

    try {

        // Appel de la fonction PostgreSQL
        const { data: { session } } =
            await supabasePublic.auth.getSession();

        if (session) {
            const payload = JSON.parse(
                atob(session.access_token.split(".")[1])
            );

            console.log("Session active :", true);
            console.log("Rôle JWT utilisé :", payload.role);
        } else {
            console.log("Session active :", false);
            console.log("Rôle JWT utilisé : anon");
        }
        const { data, error } = await supabasePublic.rpc("envoyer_souhait",
            {
                p_nom: nom,
                p_prenom: prenom,
                p_telephone: telephone,
                p_message: message
            }
        );

        if (error) {
            throw error;
        }

        console.log("Message envoyé :", data);

        // Affichage de la confirmation
        afficherConfirmation(nom, prenom, message);

    } catch (error) {

        console.error("Erreur lors de l'envoi :", error);

        if (
            error.code === "23505" ||
            error.message?.toLowerCase().includes("déjà") ||
            error.message?.toLowerCase().includes("unique")
        ) {
            afficherErreur(
                "Ce numéro de téléphone a déjà été utilisé pour envoyer un message."
            );
        } else {
            afficherErreur(
                "Une erreur est survenue pendant l'envoi. Réessaie dans quelques instants."
            );
        }

    } finally {

        boutonEnvoi.disabled = false;
        texteBouton.textContent = "Envoyer mon message";

    }

});

// ======================================
// AFFICHAGE DE LA CARTE DE CONFIRMATION
// ======================================

function afficherConfirmation(nom, prenom, message) {

    formulaireConteneur.classList.add("hidden");
    confirmation.classList.remove("hidden");

    confirmationMessage.textContent = message;

    confirmationAuteur.textContent = `${prenom} ${nom}`;

    const dateActuelle = new Date();

    confirmationDate.textContent = dateActuelle.toLocaleDateString(
        "fr-FR",
        {
            day: "2-digit",
            month: "long",
            year: "numeric"
        }
    );

    confirmation.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// ======================================
// RETOUR À L'ACCUEIL
// ======================================

nouveauMessage.addEventListener("click", () => {

    confirmation.classList.add("hidden");
    formulaireConteneur.classList.remove("hidden");

    formulaire.reset();

    compteur.textContent = "0 / 2000";

    effacerErreur();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});

// ======================================
// ANNÉE DU FOOTER
// ======================================

document.getElementById("annee").textContent =
    new Date().getFullYear();
