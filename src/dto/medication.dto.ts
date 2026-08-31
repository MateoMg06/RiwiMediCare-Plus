export interface CreateMedicationDto {
  name: string;
  code: string;
  description?: string | null;
}

export type UpdateMedicationDto = Partial<CreateMedicationDto>;
