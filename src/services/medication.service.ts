/** Medication catalog business rules and conflict handling. */
import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import errorhandler from '../error/errorHandler';
import { medicationRepository } from '../repositories/medication.repository';

/** Coordinates medication use cases without performing direct database queries. */
export class MedicationService {
  /** Creates a medication when its code is available. */
  async create(input: CreateMedicationDto) {
    if (await medicationRepository.findByCode(input.code)) {
      throw new errorhandler(409, 'Ya existe un medicamento con ese código', 'CODE_IN_USE');
    }
    return medicationRepository.create(input);
  }

  /** Returns all active medications. */
  list() {
    return medicationRepository.findAll();
  }

  /** Returns an active medication or raises a uniform not-found error. */
  async getById(id: number) {
    const medication = await medicationRepository.findById(id);
    if (!medication) {
      throw new errorhandler(404, 'Medicamento no encontrado', 'MEDICATION_NOT_FOUND');
    }
    return medication;
  }

  /** Updates an active medication while preserving code uniqueness. */
  async update(id: number, input: UpdateMedicationDto) {
    const medication = await this.getById(id);
    if (input.code && input.code !== medication.code) {
      if (await medicationRepository.findByCode(input.code)) {
        throw new errorhandler(409, 'Ya existe un medicamento con ese código', 'CODE_IN_USE');
      }
    }
    return medicationRepository.update(medication, input);
  }

  /** Soft-deletes an active medication. */
  async delete(id: number): Promise<void> {
    await medicationRepository.deactivate(await this.getById(id));
  }
}

/** Shared medication service instance. */
export const medicationService = new MedicationService();
export default medicationService;
