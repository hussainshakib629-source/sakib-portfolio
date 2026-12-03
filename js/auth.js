/**
 * Single-Administrator Authentication & Session Guard
 */
import { APP_CONFIG, isSupabaseConfigured } from './config.js';
import { getSupabase } from './supabase.js';

export async function verifyAdminAuthorization(supabase) {
  if (!supabase) return { isAdmin: false, user: null, reason: 'Supabase is not configured yet.' };
  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
  if (sessionErr || !sessionData?.session?.user) {
    return { isAdmin: false, user: null, reason: 'No active session.' };
  }
  const { data: isAdminFlag, error: rpcErr } = await supabase.rpc('is_admin');
  if (rpcErr || !isAdminFlag) {
    return {
      isAdmin: false,
      user: sessionData.session.user,
      reason: 'This account is not authorized as the portfolio administrator.'
    };
  }
  return { isAdmin: true, user: sessionData.session.user, reason: null };
}

export async function requireAdminAuth() {
  if (!isSupabaseConfigured()) {
    window.location.replace(APP_CONFIG.ADMIN_LOGIN_PATH);
    return null;
  }
  const supabase = await getSupabase();
  const auth = await verifyAdminAuthorization(supabase);
  if (!auth.isAdmin) {
    if (auth.user && supabase) {
      await supabase.auth.signOut();
    }
    window.location.replace(APP_CONFIG.ADMIN_LOGIN_PATH);
    return null;
  }
  return { supabase, user: auth.user };
}

export async function signInAdmin(email, password) {
  const supabase = await getSupabase();
  if (!supabase) {
    throw new Error('Supabase credentials are not configured in js/config.js.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const { data: isAdminFlag, error: rpcErr } = await supabase.rpc('is_admin');
  if (rpcErr || !isAdminFlag) {
    await supabase.auth.signOut();
    throw new Error('Unauthorized account: this user is not registered in public.admin_users.');
  }
  return data;
}

export async function signOutAdmin() {
  const supabase = await getSupabase();
  if (supabase) {
    await supabase.auth.signOut();
  }
  window.location.replace(APP_CONFIG.ADMIN_LOGIN_PATH);
}

export async function sendPasswordReset(email) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Supabase is not configured yet.');
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}

export async function updateAdminPassword(newPassword) {
  const supabase = await getSupabase();
  if (!supabase) throw new Error('Supabase is not configured yet.');
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
