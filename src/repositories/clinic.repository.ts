/** Sequelize queries for clinic persistence. */
import { CreateClinicDto, UpdateClinicDto } from '../dto/clinic.dto';
import { Clinic } from '../models';

/** Encapsulates all database access for clinics. */
export class ClinicRepository {
  /** Inserts a clinic while normalizing optional values to SQL null. */
  create(data: CreateClinicDto): Promise<Clinic> {
    return Clinic.create({
      ...data,
      responsibleEmail: data.responsibleEmail ?? null,
      responsiblePhone: data.responsiblePhone ?? null,
      address: data.address ?? null,
    });
  }

  /** Returns active clinics ordered by name. */
  findAll(): Promise<Clinic[]> {
    return Clinic.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  /** Finds one active clinic by primary key. */
  findById(id: number): Promise<Clinic | null> {
    return Clinic.findOne({ where: { id, isActive: true } });
  }

  /** Finds a clinic by its unique tax identifier, including inactive rows. */
  findByNit(nit: string): Promise<Clinic | null> {
    return Clinic.findOne({ where: { nit } });
  }

  /** Persists a partial clinic update. */
  update(clinic: Clinic, data: UpdateClinicDto): Promise<Clinic> {
    return clinic.update(data);
  }

  /** Marks a clinic as inactive instead of deleting its row. */
  async deactivate(clinic: Clinic): Promise<void> {
    await clinic.update({ isActive: false });
  }
}

/** Shared clinic repository instance. */
export const clinicRepository = new ClinicRepository();
export default clinicRepository;
