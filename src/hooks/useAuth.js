/**
 * RouteWise AI - useAuth Hook
 * Custom React hook to consume the centralized authentication context.
 *
 * @throws {Error} If invoked outside an AuthProvider component
 * @returns {{
 *   user: Object|null,
 *   session: Object|null,
 *   isLoading: boolean,
 *   isAuthenticated: boolean
 * }}
 */
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined || context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export default useAuth;
