/**
 * RouteWise AI Authentication Service
 * Centralized authentication service powered by Supabase Auth SDK.
 *
 * Provides authentication methods for:
 * - Email & Password (Sign up / Sign in)
 * - OAuth Social Providers (Google, Discord, GitHub)
 * - Password Recovery & Update
 * - PKCE Authorization Code Exchange
 * - Session and Current User management
 * - Auth State Change subscription
 */

import supabase from './supabaseClient.js';

/**
 * Sign up a new user with email and password, with optional metadata (e.g. full_name).
 *
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @param {Object} [options] - Additional options (e.g. { data: { full_name } })
 * @returns {Promise<{ user: Object|null, session: Object|null }>}
 */
export async function signUp(email, password, options = {}) {
  if (!email || !password) {
    throw new Error('Email and password are required for sign up.');
  }

  const signUpParams = {
    email: email.trim(),
    password,
  };

  if (options && typeof options === 'object') {
    if (options.data || options.emailRedirectTo) {
      signUpParams.options = options;
    } else if (options.options) {
      signUpParams.options = options.options;
    }
  }

  const { data, error } = await supabase.auth.signUp(signUpParams);

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Sign in an existing user with email and password.
 *
 * @param {string} email - User's email address
 * @param {string} password - User's password
 * @returns {Promise<{ user: Object, session: Object }>}
 */
export async function signIn(email, password) {
  if (!email || !password) {
    throw new Error('Email and password are required for sign in.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Sign out the currently authenticated user.
 * Clears local session and tokens.
 *
 * @returns {Promise<void>}
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

/**
 * Send a password reset email to the specified user.
 *
 * @param {string} email - User's email address
 * @param {Object} [options] - Additional options (e.g. redirectTo)
 * @returns {Promise<Object>}
 */
export async function resetPasswordForEmail(email, options = {}) {
  if (!email || typeof email !== 'string' || !email.trim()) {
    throw new Error('A valid email address is required to reset your password.');
  }

  const redirectTo =
    options.redirectTo ||
    `${(typeof window !== 'undefined' && window?.location?.origin) || ''}/reset-password`;

  const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
    ...options,
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Update the password for the currently authenticated user (used in password reset recovery flow).
 *
 * @param {string} newPassword - New password
 * @returns {Promise<Object>}
 */
export async function updatePassword(newPassword) {
  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }

  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Exchange an authorization code (e.g. from PKCE recovery redirect) for a session.
 *
 * @param {string} code - Authorization code from query string
 * @returns {Promise<Object>}
 */
export async function exchangeCodeForSession(code) {
  if (!code || typeof code !== 'string') {
    throw new Error('Authorization code is required for exchange.');
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Retrieve the current active session.
 *
 * @returns {Promise<Object|null>} Active Supabase session or null
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
}

/**
 * Retrieve the currently authenticated user.
 * Validates session against Supabase Auth.
 *
 * @returns {Promise<Object|null>} Authenticated user object or null
 */
export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw error;
  }
  return data.user;
}

/**
 * Subscribe to Supabase authentication state changes (SIGN_IN, SIGN_OUT, TOKEN_REFRESHED, PASSWORD_RECOVERY, etc.).
 *
 * @param {Function} callback - Function receiving (event, session)
 * @returns {{ data: { subscription: { unsubscribe: Function } } }}
 */
export function onAuthStateChange(callback) {
  if (typeof callback !== 'function') {
    throw new Error('A valid callback function is required for onAuthStateChange.');
  }
  return supabase.auth.onAuthStateChange(callback);
}

/**
 * Initiate OAuth sign in with Google.
 * Redirects the user to Google authentication flow.
 *
 * @param {Object} [options] - Additional OAuth options
 * @returns {Promise<{ provider: string, url: string }>}
 */
export async function signInWithGoogle(options = {}) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window?.location?.origin,
      ...options,
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Initiate OAuth sign in with Discord.
 * Redirects the user to Discord authentication flow.
 *
 * @param {Object} [options] - Additional OAuth options
 * @returns {Promise<{ provider: string, url: string }>}
 */
export async function signInWithDiscord(options = {}) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'discord',
    options: {
      redirectTo: window?.location?.origin,
      ...options,
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Initiate OAuth sign in with GitHub.
 * Redirects the user to GitHub authentication flow.
 *
 * @param {Object} [options] - Additional OAuth options
 * @returns {Promise<{ provider: string, url: string }>}
 */
export async function signInWithGitHub(options = {}) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: window?.location?.origin,
      ...options,
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

const authService = {
  signUp,
  signIn,
  signOut,
  resetPasswordForEmail,
  updatePassword,
  exchangeCodeForSession,
  getSession,
  getCurrentUser,
  onAuthStateChange,
  signInWithGoogle,
  signInWithDiscord,
  signInWithGitHub,
};

export default authService;
