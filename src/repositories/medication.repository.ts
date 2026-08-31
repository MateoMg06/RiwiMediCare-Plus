/** Sequelize queries for medication persistence. */
import { CreateMedicationDto, UpdateMedicationDto } from '../dto/medication.dto';
import { Medication } from '../models';

/** Encapsulates all database access for medications. */
export class MedicationRepository {
  /** Inserts a medication while normalizing its optional description. */
  create(data: CreateMedicationDto): Promise<Medication> {
    return Medication.create({ ...data, description: data.description ?? null });
  }

  /** Returns active medications ordered by name. */
  findAll(): Promise<Medication[]> {
    return Medication.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  /** Finds one active medication by primary key. */
  findById(id: number): Promise<Medication | null> {
    return Medication.findOne({ where: { id, isActive: true } });
  }

  /** Finds a medication by its unique code, including inactive rows. */
  findByCode(code: string): Promise<Medication | null> {
    return Medication.findOne({ where: { code } });
  }

  /** Persists a partial medication update. */
  update(medication: Medication, data: UpdateMedicationDto): Promise<Medication> {
    return medication.update(data);
  }

  /** Marks a medication as inactive instead of deleting its row. */
  async deactivate(medication: Medication): Promise<void> {
    await medication.update({ isActive: false });
  }
}

/** Shared medication repository instance. */
export const medicationRepository = new MedicationRepository();
export default medicationRepository;
