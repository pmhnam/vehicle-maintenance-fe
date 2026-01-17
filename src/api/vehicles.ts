import { apiClient } from './client';
import type { Vehicle, CreateVehicleDto, UpdateVehicleDto } from '../types';

export const vehiclesApi = {
  getAll: () => 
    apiClient.get<Vehicle[]>('/vehicles'),

  getById: (id: string) => 
    apiClient.get<Vehicle>(`/vehicles/${id}`),

  create: (data: CreateVehicleDto) => 
    apiClient.post<Vehicle>('/vehicles', data),

  update: (id: string, data: UpdateVehicleDto) => 
    apiClient.put<Vehicle>(`/vehicles/${id}`, data),

  delete: (id: string) => 
    apiClient.delete(`/vehicles/${id}`),
};
