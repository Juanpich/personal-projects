import { apiClient } from "./client";

interface AuthenticateResponse {
  id_token: string;
}

// Todas estas rutas son públicas: sin header Authorization (skipAuth).
// Salvo el login, el backend responde TEXTO PLANO, tanto en éxito como en
// error (el mensaje viene en el body). responseType "text" evita que axios
// intente interpretarlo como JSON.
const publicText = { skipAuth: true, responseType: "text" as const };

export const authApi = {
  // LoginDto del backend: { userName, password } — ojo, userName con N mayúscula.
  login: async (userName: string, password: string): Promise<string> => {
    const { data } = await apiClient.post<AuthenticateResponse>(
      "/authenticate",
      { userName, password },
      { skipAuth: true }
    );
    return data.id_token;
  },

  // RegisterDto: { username, email, password }. 201 = creado; no se loguea solo,
  // primero hay que confirmar el email.
  register: async (username: string, email: string, password: string): Promise<void> => {
    await apiClient.post("/users", { username, email, password }, publicText);
  },

  // 200 = confirmado. 400 = link inválido o vencido (mensaje en el body).
  verifyEmail: async (token: string): Promise<void> => {
    await apiClient.post("/users/verify-email", { token }, publicText);
  },

  // Siempre 200, exista o no el email.
  resendVerification: async (email: string): Promise<void> => {
    await apiClient.post("/users/resend-verification", { email }, publicText);
  },

  // Siempre 200, exista o no el email.
  forgotPassword: async (email: string): Promise<void> => {
    await apiClient.post("/users/forgot-password", { email }, publicText);
  },

  // 200 = actualizada. 400 = link inválido/vencido o contraseña de menos de 8 caracteres.
  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await apiClient.post("/users/reset-password", { token, newPassword }, publicText);
  },
};
