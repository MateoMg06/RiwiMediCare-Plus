import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import { Medication } from '../models';

export class MedicationRepository {
  create(data: CreateMedicationDto): Promise<Medication> {
    return Medication.create({ ...data, description: data.description ?? null });
  }

  findAll(): Promise<Medication[]> {
    return Medication.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  findById(id: number): Promise<Medication | null> {
    return Medication.findOne({ where: { id, isActive: true } });
  }

  findByCode(code: string): Promise<Medication | null> {
    return Medication.findOne({ where: { code } });
  }

  update(medication: Medication, data: UpdateMedicationDto): Promise<Medication> {
    return medication.update(data);
  }

  async deactivate(medication: Medication): Promise<void> {
    await medication.update({ isActive: false });
  }
}

export const medicationRepository = new MedicationRepository();
export default medicationRepository;
