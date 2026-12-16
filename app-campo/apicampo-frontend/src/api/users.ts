import { apiClient } from "./client";
import type { UserDto } from "../types";

export interface ChangeRoleRequest {
  username: string;
  role: string;
}

export const usersApi = {
  // Solo ENCARGADO.
  getAll: async (): Promise<UserDto[]> => {
    const { data } = await apiClient.get<unknown>("/users");
    // Si el backend devolviera otra forma (por ejemplo una página con "content"),
    // mejor fallar con un mensaje claro que mostrar una lista vacía sin explicación.
    if (!Array.isArray(data)) throw new Error("Respuesta inesperada de GET /users");
    return data as UserDto[];
  },

  // Solo ENCARGADO. 404 si el usuario no existe.
  changeRole: async (request: ChangeRoleRequest): Promise<void> => {
    await apiClient.put("/users/changeRole", request);
  },
};
