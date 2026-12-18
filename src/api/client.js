import axios from 'axios';

// Base URL of the backend API, e.g. http://localhost:4000/api
export const API_BASE = import.meta.env.VITE_API_BASE_URL;

/** Axios instance for the backend, sending the login token if there is one. */
export const apiClient = (token) =>
  axios.create({
    baseURL: API_BASE,
    headers: token ? { 'x-auth-token': token } : {},
  });

/** Origin of the backend (where socket.io listens), or null if not configured. */
export const socketOrigin = () => {
  try {
    return new URL(API_BASE).origin;
  } catch {
    return null;
  }
};

/** Validation messages from a failed request, by field name: { email: '…' }. */
export const fieldErrors = (err) => {
  const list = err?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  // Keep the first message for each field.
  return list.reduce((byField, { path, field, msg }) => ({ [path ?? field]: msg, ...byField }), {});
};

/** A message to show the user for a failed request. */
export const errorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!API_BASE) return 'The app isn’t set up to reach the server (VITE_API_BASE_URL is missing).';
  if (err?.response?.status === 401) return 'Your login has expired. Please log out and log in again.';
  if (!err?.response) return 'Can’t reach the server. Check your connection and try again.';
  return err.response.data?.msg || fallback;
};
