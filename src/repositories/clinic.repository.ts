import { CreateClinicDto, UpdateClinicDto } from '../dto/clinic.dto';
import { Clinic } from '../models';

export class ClinicRepository {
  create(data: CreateClinicDto): Promise<Clinic> {
    return Clinic.create({
      ...data,
      responsibleEmail: data.responsibleEmail ?? null,
      responsiblePhone: data.responsiblePhone ?? null,
      address: data.address ?? null,
    });
  }

  findAll(): Promise<Clinic[]> {
    return Clinic.findAll({ where: { isActive: true }, order: [['name', 'ASC']] });
  }

  findById(id: number): Promise<Clinic | null> {
    return Clinic.findOne({ where: { id, isActive: true } });
  }

  findByNit(nit: string): Promise<Clinic | null> {
    return Clinic.findOne({ where: { nit } });
  }

  update(clinic: Clinic, data: UpdateClinicDto): Promise<Clinic> {
    return clinic.update(data);
  }

  async deactivate(clinic: Clinic): Promise<void> {
    await clinic.update({ isActive: false });
  }
}

export const clinicRepository = new ClinicRepository();
export default clinicRepository;
