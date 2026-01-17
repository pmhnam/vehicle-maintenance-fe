export enum MaintenanceStatus {
  OK = 'OK',
  DUE_SOON = 'DUE_SOON',
  OVERDUE = 'OVERDUE',
}

export enum MaintenanceType {
  REPLACE = 'replace',
  CHECK = 'check',
  CLEAN = 'clean',
}

export interface MaintenanceConfig {
  id: string;
  profileId: string;
  itemName: string;
  maintenanceType: MaintenanceType;
  intervalKm: number | null;
  intervalMonths: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  configId: string | null;
  itemName: string;
  performedAtKm: number;
  performedAtDate: string;
  cost: number | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConfigDto {
  profileId: string;
  itemName: string;
  maintenanceType?: MaintenanceType;
  intervalKm?: number;
  intervalMonths?: number;
}

export interface UpdateConfigDto {
  itemName?: string;
  maintenanceType?: MaintenanceType;
  intervalKm?: number;
  intervalMonths?: number;
}

export interface LogMaintenanceDto {
  vehicleId: string;
  configId?: string;
  itemName: string;
  performedAtKm: number;
  performedAtDate: string;
  cost?: number;
  note?: string;
}

export interface MaintenanceItemStatus {
  configId: string;
  itemName: string;
  maintenanceType: MaintenanceType;
  status: MaintenanceStatus;
  lastPerformedKm: number | null;
  nextDueKm: number | null;
  remainingKm: number | null;
  lastPerformedDate: string | null;
  nextDueDate: string | null;
  remainingDays: number | null;
  overallStatus: MaintenanceStatus;
  urgencyReason: 'km' | 'date' | null;
}

export interface MaintenanceStatusReport {
  vehicleId: string;
  currentOdo: number;
  reportDate: string;
  items: MaintenanceItemStatus[];
  overallStatus: MaintenanceStatus;
}

export interface MaintenanceProfile {
  id: string;
  name: string;
  code: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProfileDto {
  name: string;
  code: string;
  description?: string;
}

export interface UpdateProfileDto {
  name?: string;
  code?: string;
  description?: string;
}
