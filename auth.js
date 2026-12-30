
import { createClient } from '@supabase/supabase-js';

// Ρυθμίσεις σύνδεσης με το Supabase
const SUPABASE_URL = 'https://hmveawubaeghmegjmrox.supabase.co';

const SUPABASE_KEY = 'sb_publishable_efTvx5OMkz3UjKo1S-0rng_KbSu1UCM';

// Δημιουργία Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);


// Αναγνώριση συνεδρίας επαναφοράς κωδικού
let recoveryUserId = null;

supabase.auth.onAuthStateChange((event, session) => {

    if (event === 'PASSWORD_RECOVERY') {
        recoveryUserId = session?.user?.id ?? null;
    }

    if (event === 'SIGNED_OUT') {
        recoveryUserId = null;
    }
});

// Έλεγχος συνεδρίας ανάκτησης
async function isPasswordRecovery() {
    const session = await getSession();

    return Boolean(
        recoveryUserId &&
        session?.user?.id === recoveryUserId
    );
}

// Εγγραφή νέου χρήστη
async function register(email, password) {

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo:
                window.location.origin + '/?go=profile'
        }
    });

    if (error) throw error;

    return data;
}

// Σύνδεση υπάρχοντος χρήστη
async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) throw error;

    return data;
}

// Αποσύνδεση χρήστη
async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
}

// Ανάκτηση ενεργής συνεδρίας
async function getSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) throw error;

    return data.session;
}

// Ανάκτηση access token για το backend
async function getAccessToken() {
    const session = await getSession();

    return session?.access_token ?? null;
}


// Αποστολή email επαναφοράς κωδικού
async function resetPassword(email) {

    const { data, error } =
        await supabase.auth.resetPasswordForEmail(email, {
            redirectTo:
                window.location.origin + '/?go=reset-password'
        });

    if (error) throw error;

    return data;
}

// Ενημέρωση κωδικού πρόσβασης
async function updatePassword(password) {

    const { data, error } =
        await supabase.auth.updateUser({
            password: password
        });

    if (error) throw error;

    return data;
}


// Σύνδεση μέσω λογαριασμού Google
async function loginWithGoogle() {

    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: window.location.origin + '/?go=profile'
        }
    });

    if (error) throw error;

    return data;
}

// Διαθέσιμες λειτουργίες στην υπόλοιπη εφαρμογή
window.Auth = {
    register,
    login,
    logout,
    getSession,
    getAccessToken,
    resetPassword,
    updatePassword,
    isPasswordRecovery,
    loginWithGoogle
};
