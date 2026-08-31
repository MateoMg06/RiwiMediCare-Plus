import { CreateClinicDto, UpdateClinicDto } from '../dto/clinic.dto';
import errorhandler from '../error/errorHandler';
import { clinicRepository } from '../repositories/clinic.repository';

export class ClinicService {
  async create(input: CreateClinicDto) {
    if (await clinicRepository.findByNit(input.nit)) {
      throw new errorhandler(409, 'Ya existe una clínica con ese NIT', 'NIT_IN_USE');
    }
    return clinicRepository.create(input);
  }

  list() {
    return clinicRepository.findAll();
  }

  async getById(id: number) {
    const clinic = await clinicRepository.findById(id);
    if (!clinic) throw new errorhandler(404, 'Clínica no encontrada', 'CLINIC_NOT_FOUND');
    return clinic;
  }

  async update(id: number, input: UpdateClinicDto) {
    const clinic = await this.getById(id);
    if (input.nit && input.nit !== clinic.nit) {
      if (await clinicRepository.findByNit(input.nit)) {
        throw new errorhandler(409, 'Ya existe una clínica con ese NIT', 'NIT_IN_USE');
      }
    }
    return clinicRepository.update(clinic, input);
  }

  async delete(id: number): Promise<void> {
    await clinicRepository.deactivate(await this.getById(id));
  }
}

export const clinicService = new ClinicService();
export default clinicService;
