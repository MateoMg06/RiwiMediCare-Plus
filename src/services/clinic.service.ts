/** Clinic catalog business rules and conflict handling. */
import { CreateClinicDto, UpdateClinicDto } from '../dto/clinic.dto';
import errorhandler from '../error/errorHandler';
import { clinicRepository } from '../repositories/clinic.repository';

/** Coordinates clinic use cases without performing direct database queries. */
export class ClinicService {
  /** Creates a clinic when its normalized NIT is available. */
  async create(input: CreateClinicDto) {
    if (await clinicRepository.findByNit(input.nit)) {
      throw new errorhandler(409, 'Ya existe una clínica con ese NIT', 'NIT_IN_USE');
    }
    return clinicRepository.create(input);
  }

  /** Returns all active clinics. */
  list() {
    return clinicRepository.findAll();
  }

  /** Returns an active clinic or raises a uniform not-found error. */
  async getById(id: number) {
    const clinic = await clinicRepository.findById(id);
    if (!clinic) throw new errorhandler(404, 'Clínica no encontrada', 'CLINIC_NOT_FOUND');
    return clinic;
  }

  /** Updates an active clinic while preserving NIT uniqueness. */
  async update(id: number, input: UpdateClinicDto) {
    const clinic = await this.getById(id);
    if (input.nit && input.nit !== clinic.nit) {
      if (await clinicRepository.findByNit(input.nit)) {
        throw new errorhandler(409, 'Ya existe una clínica con ese NIT', 'NIT_IN_USE');
      }
    }
    return clinicRepository.update(clinic, input);
  }

  /** Soft-deletes an active clinic. */
  async delete(id: number): Promise<void> {
    await clinicRepository.deactivate(await this.getById(id));
  }
}

/** Shared clinic service instance. */
export const clinicService = new ClinicService();
export default clinicService;
