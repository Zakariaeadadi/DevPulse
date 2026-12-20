import api from "./api";

export const register = (registerData) => {
    return api.post('/auth/register', registerData);
};

export const login = (loginData) => {
    return api.post('/auth/login', loginData);
};

export const resendVerificationEmail = (email) => {
    return api.post('/auth/resend-verification', null, {
        params: { email }
    });
};

export const getCurrentUser = () => {
    return api.get("/users/me");
};

export const updateUsername = (username) => {
    return api.put("/users/me", { username });
};

export const deleteCurrentUser = () => {
    return api.delete("/users/me");
};


export const forgotPassword = (email) => {
    return api.post("/auth/forgot-password", { email });
};

export const resetPassword = (token, newPassword) => {
    return api.post("/auth/reset-password", { token, newPassword });
};

export const exchangeGoogleCode = (code) => {
  return api.post('/auth/oauth2/exchange', { code });
};

export const changePassword = (data) => {
    return api.post('/auth/change-password', data);
};