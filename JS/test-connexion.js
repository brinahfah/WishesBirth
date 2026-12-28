
import { supabase } from "./config/supabase.js";

/**
 * Test de connexion à Supabase.
 */
async function testerConnexion() {

    const resultat = document.getElementById("resultat");

    resultat.textContent = "Connexion en cours...";

    try {

        // Appel de la fonction PostgreSQL
        const { data, error } = await supabase.rpc(
            "tester_connexion"
        );

        // Vérification des erreurs
        if (error) {
            throw error;
        }

        console.log("Réponse Supabase :", data);

        // Vérification de la connexion
        if (!data || !data.tables) {
            throw new Error("Réponse Supabase invalide.");
        }

        const tables = data.tables;

        const toutesLesTablesExiste =
            Object.values(tables).every(Boolean);

        if (data.connexion === "OK" && toutesLesTablesExiste) {

            resultat.textContent =
                "Connexion réussie ! Toutes les tables existent.";

            resultat.style.color = "green";

        } else {

            resultat.textContent =
                "Connexion établie, mais certaines tables sont absentes.";

            resultat.style.color = "orange";
        }

        console.log("Statut de connexion :", data.connexion);
        console.log("État des tables :", tables);

    } catch (error) {

        console.error("Erreur Supabase :", error);

        resultat.textContent =
            "Échec de la connexion : " +
            (error.message || "Erreur inconnue.");

        resultat.style.color = "red";
    }
}

// Lancement du test
testerConnexion();
