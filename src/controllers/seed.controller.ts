import { NextFunction, Request, Response } from 'express';
import seedService from '../services/seed.service';

/** Carga un archivo JSON y devuelve el total procesado por colección. */
export const uploadSeed = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const summary = await seedService.import(req.file);
    res.status(201).json({
      success: true,
      data: { message: 'Datos cargados correctamente', summary },
    });
  } catch (error) {
    next(error);
  }
};
