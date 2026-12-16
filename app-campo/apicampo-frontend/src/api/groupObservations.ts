import { apiClient } from "./client";
import type { GroupObservationDto } from "../types";

export interface CreateGroupObservationRequest {
  title: string;
  descripcion?: string | null;
}

export interface UpdateGroupObservationRequest {
  title: string;
  descripcion?: string | null;
}

export const groupObservationsApi = {
  getAll: async (): Promise<GroupObservationDto[]> => {
    const { data } = await apiClient.get<GroupObservationDto[]>("/groupObservation");
    return data;
  },

  getById: async (id: number): Promise<GroupObservationDto> => {
    const { data } = await apiClient.get<GroupObservationDto>(`/groupObservation/${id}`);
    return data;
  },

  // Observaciones grupales en las que participa el animal con esa caravana.
  getByCaravan: async (caravanNumber: number): Promise<GroupObservationDto[]> => {
    const { data } = await apiClient.get<GroupObservationDto[]>(
      `/groupObservation/animal/${caravanNumber}`
    );
    return data;
  },

  create: async (request: CreateGroupObservationRequest): Promise<GroupObservationDto> => {
    const { data } = await apiClient.post<GroupObservationDto>("/groupObservation", request);
    return data;
  },

  // Devuelve el grupo completo ya actualizado.
  update: async (id: number, request: UpdateGroupObservationRequest): Promise<GroupObservationDto> => {
    const { data } = await apiClient.put<GroupObservationDto>(`/groupObservation/${id}`, request);
    return data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/groupObservation/${id}`);
  },

  // Estos dos responden solo texto (ASOCIATED / DISASSOCIATED): no traen el
  // grupo actualizado, así que quien los llama debe volver a pedirlo con getById.
  associate: async (id: number, caravanNumber: number): Promise<void> => {
    await apiClient.put(`/groupObservation/${id}/associate/caravan/${caravanNumber}`);
  },

  disassociate: async (id: number, caravanNumber: number): Promise<void> => {
    await apiClient.put(`/groupObservation/${id}/disassociate/caravan/${caravanNumber}`);
  },
};
