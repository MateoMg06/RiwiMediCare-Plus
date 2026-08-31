export interface CreateClinicDto {
  name: string;
  nit: string;
  responsibleName: string;
  responsibleEmail?: string | null;
  responsiblePhone?: string | null;
  address?: string | null;
}

export type UpdateClinicDto = Partial<CreateClinicDto>;
