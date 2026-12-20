import { createContext, useContext, useState } from 'react';
import { login as loginApi,register as registerApi, exchangeGoogleCode } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  // Restaurer la session après un rechargement
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(false);

  const isAuthenticated = Boolean(token);

  // Inscription
  const register = async (formData) => {
    const response = await registerApi(formData);

    // Le backend retourne UserResponse
    return response.data;
  };

  // Connexion
  const login = async (formData) => {
    const response = await loginApi(formData);

    const { token, tokenType, user } = response.data;

    setToken(token);
    setUser(user);

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token, tokenType, user };
  };

  const completeGoogleLogin = async (code) => {
    const response = await exchangeGoogleCode(code);

    const { token, user } = response.data;

    setToken(token);
    setUser(user);

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    return { token, user };
};

  // Déconnexion
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        completeGoogleLogin
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}