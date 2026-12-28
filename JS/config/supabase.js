
/**
 * Configuration du client Supabase.
 * Ce fichier centralise la connexion à notre projet.
 */

import { createClient } from
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// URL de notre projet Supabase
const SUPABASE_URL = "https://dsxtrjtvvirsbceyfhkc.supabase.co";

// Clé publique Supabase
const SUPABASE_KEY = "sb_publishable_97-bX0Kv9ENNXuUOFFNEgA_8OuzNZh8";

// ==========================================
// CLIENT ADMINISTRATEUR
// ==========================================

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true
        }
    }
);

// ==========================================
// CLIENT PUBLIC
// ==========================================

export const supabasePublic = createClient(
    SUPABASE_URL,
    SUPABASE_KEY,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false
        }
    }
);