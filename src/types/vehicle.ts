export interface Vehicle {
  id: string;
  name: string;
  licensePlate: string;
  currentOdo: number;
  initialOdo: number;
  purchaseDate: string;
  profileId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleDto {
  name: string;
  licensePlate: string;
  initialOdo: number;
  purchaseDate: string;
  profileId?: string;
}

export interface UpdateVehicleDto {
  name?: string;
  licensePlate?: string;
  currentOdo?: number;
  purchaseDate?: string;
  profileId?: string;
}
