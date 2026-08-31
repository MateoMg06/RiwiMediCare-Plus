/** Clinic request payloads shared by controllers, services, and repositories. */

/** Data required to create a clinic and its responsible contact profile. */
export interface CreateClinicDto {
  name: string;
  nit: string;
  responsibleName: string;
  responsibleEmail?: string | null;
  responsiblePhone?: string | null;
  address?: string | null;
}

/** Fields accepted when partially updating a clinic. */
export type UpdateClinicDto = Partial<CreateClinicDto>;
