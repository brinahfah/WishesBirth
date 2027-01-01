
/* ==========================================
   WISHESBIRTH - PROTECTION DU DASHBOARD
========================================== */

import { supabase } from "../config/supabase.js";

// ==========================================
// VERIFICATION DE L'ACCES ADMINISTRATEUR
// ==========================================

async function verifierAccesAdministrateur() {

    try {

        // 1. Vérifier si une session existe
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

        if (sessionError) {
            throw sessionError;
        }

        const session = sessionData.session;

        // 2. Si aucune session, redirection
        if (!session) {
            window.location.replace("./connexion.html");
            return;
        }

        // 3. Vérifier les droits administrateur
        const { data, error } = await supabase.rpc(
            "est_administrateur"
        );

        if (error) {
            throw error;
        }

        // 4. Refuser l'accès si l'utilisateur
        // n'est pas administrateur
        if (data !== true) {
            window.location.replace("./connexion.html");
            return;
        }

        // 5. Autoriser l'affichage du dashboard
        document.body.classList.remove("verif-acces");

        console.log("Accès administrateur autorisé.");

    } catch (error) {

        console.error(
            "Erreur lors de la vérification des droits :",
            error
        );

        // En cas d'erreur, on refuse l'accès
        window.location.replace("./connexion.html");
    }
}

// ==========================================
// LANCEMENT DE LA VERIFICATION
// ==========================================

verifierAccesAdministrateur();
