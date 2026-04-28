import { apiClient } from './client';
import type { 
  MaintenanceConfig, 
  MaintenanceLog, 
  MaintenanceStatusReport,
  MaintenanceProfile,
  CreateConfigDto,
  UpdateConfigDto,
  CreateProfileDto,
  UpdateProfileDto,
  LogMaintenanceDto 
} from '../types';

export const maintenanceApi = {
  // Status
  getStatus: (vehicleId: string) =>
    apiClient.get<MaintenanceStatusReport>(`/vehicles/${vehicleId}/maintenance-status`),

  // Configs
  getConfigs: (vehicleId: string) =>
    apiClient.get<MaintenanceConfig[]>(`/vehicles/${vehicleId}/maintenance-configs`),

  getConfigsByProfile: (profileId: string) =>
    apiClient.get<MaintenanceConfig[]>(`/profiles/${profileId}/configs`),

  createConfig: (data: CreateConfigDto) =>
    apiClient.post<MaintenanceConfig>('/maintenance/config', data),

  updateConfig: (id: string, data: UpdateConfigDto) =>
    apiClient.put<MaintenanceConfig>(`/maintenance/config/${id}`, data),

  deleteConfig: (id: string) =>
    apiClient.delete(`/maintenance/config/${id}`),

  // Logs
  getLogs: (vehicleId: string) =>
    apiClient.get<MaintenanceLog[]>(`/vehicles/${vehicleId}/maintenance-logs`),

  logMaintenance: (data: LogMaintenanceDto) =>
    apiClient.post<MaintenanceLog>('/maintenance/log', data),

  deleteLog: (id: string) =>
    apiClient.delete(`/maintenance/log/${id}`),

  // Profiles
  getProfiles: () =>
    apiClient.get<MaintenanceProfile[]>('/profiles'),

  getProfileById: (id: string) =>
    apiClient.get<MaintenanceProfile>(`/profiles/${id}`),

  createProfile: (data: CreateProfileDto) =>
    apiClient.post<MaintenanceProfile>('/profiles', data),

  updateProfile: (id: string, data: UpdateProfileDto) =>
    apiClient.put<MaintenanceProfile>(`/profiles/${id}`, data),

  deleteProfile: (id: string) =>
    apiClient.delete(`/profiles/${id}`),
};
