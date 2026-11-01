import { apiClient } from "./client";
import type { UserDto } from "../types";

export interface ChangeRoleRequest {
  username: string;
  role: string;
}

export const usersApi = {
  // Solo ENCARGADO.
  getAll: async (): Promise<UserDto[]> => {
    const { data } = await apiClient.get<UserDto[]>("/users");
    return data;
  },

  // Solo ENCARGADO. 404 si el usuario no existe.
  changeRole: async (request: ChangeRoleRequest): Promise<void> => {
    await apiClient.put("/users/changeRole", request);
  },
};
