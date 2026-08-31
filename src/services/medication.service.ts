import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import errorhandler from '../error/errorHandler';
import { medicationRepository } from '../repositories/medication.repository';

export class MedicationService {
  async create(input: CreateMedicationDto) {
    if (await medicationRepository.findByCode(input.code)) {
      throw new errorhandler(409, 'Ya existe un medicamento con ese código', 'CODE_IN_USE');
    }
    return medicationRepository.create(input);
  }

  list() {
    return medicationRepository.findAll();
  }

  async getById(id: number) {
    const medication = await medicationRepository.findById(id);
    if (!medication) {
      throw new errorhandler(404, 'Medicamento no encontrado', 'MEDICATION_NOT_FOUND');
    }
    return medication;
  }

  async update(id: number, input: UpdateMedicationDto) {
    const medication = await this.getById(id);
    if (input.code && input.code !== medication.code) {
      if (await medicationRepository.findByCode(input.code)) {
        throw new errorhandler(409, 'Ya existe un medicamento con ese código', 'CODE_IN_USE');
      }
    }
    return medicationRepository.update(medication, input);
  }

  async delete(id: number): Promise<void> {
    await medicationRepository.deactivate(await this.getById(id));
  }
}

export const medicationService = new MedicationService();
export default medicationService;
