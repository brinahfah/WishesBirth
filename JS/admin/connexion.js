
/**
 * ==========================================
 * WISHESBIRTH - CONNEXION ADMINISTRATEUR
 * ==========================================
 */

import { supabase } from "../config/supabase.js";

// ==========================================
// ELEMENTS HTML
// ==========================================

const formulaire = document.getElementById("formulaire-connexion");

const emailInput = document.getElementById("email");

const passwordInput = document.getElementById("password");

const messageConnexion = document.getElementById("message-connexion");

const boutonConnexion = document.getElementById("bouton-connexion");

// ==========================================
// AFFICHAGE DES MESSAGES
// ==========================================

function afficherMessage(message) {

    messageConnexion.textContent = message;

}

// ==========================================
// CONNEXION ADMINISTRATEUR
// ==========================================

formulaire.addEventListener("submit", async (event) => {

    event.preventDefault();

    // Récupération des informations
    const email = emailInput.value.trim();

    const password = passwordInput.value;

    // Réinitialisation du message
    afficherMessage("");

    // Désactivation du bouton
    boutonConnexion.disabled = true;

    boutonConnexion.textContent = "Connexion en cours...";

    try {

        // ==================================
        // 1. AUTHENTIFICATION SUPABASE
        // ==================================

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {

            console.error("Erreur authentification :", error);

            afficherMessage(
                "Adresse e-mail ou mot de passe incorrect."
            );

            return;
        }

        // Vérification de l'utilisateur connecté
        if (!data.user) {

            afficherMessage(
                "Impossible de récupérer votre compte."
            );

            return;
        }

        // ==================================
        // 2. VERIFICATION DES DROITS ADMIN
        // ==================================

        const { data: estAdmin, error: erreurAdmin } =
            await supabase.rpc("est_administrateur");

        if (erreurAdmin) {

            console.error(
                "Erreur vérification administrateur :",
                erreurAdmin
            );

            afficherMessage(
                "Impossible de vérifier vos droits administrateur."
            );

            await supabase.auth.signOut();

            return;
        }

        // ==================================
        // 3. REFUS SI NON ADMINISTRATEUR
        // ==================================

        if (estAdmin !== true) {

            afficherMessage(
                "Accès refusé : vous n'êtes pas administrateur."
            );

            await supabase.auth.signOut();

            return;
        }

        // ==================================
        // 4. ACCES AUTORISE
        // ==================================

        console.log("Administrateur authentifié.");

        window.location.href = "./dashboard.html";

    } catch (error) {

        console.error(
            "Erreur inattendue :",
            error
        );

        afficherMessage(
            "Une erreur est survenue. Veuillez réessayer."
        );

    } finally {

        boutonConnexion.disabled = false;

        boutonConnexion.textContent = "Se connecter";

    }

});
