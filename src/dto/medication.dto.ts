/** Medication request payloads shared by the application layers. */

/** Data required to add a medication to the catalog. */
export interface CreateMedicationDto {
  name: string;
  code: string;
  description?: string | null;
}

/** Fields accepted when partially updating a medication. */
export type UpdateMedicationDto = Partial<CreateMedicationDto>;
