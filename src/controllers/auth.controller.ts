import { NextFunction, Request, Response } from 'express';
import { LoginDto, RegisterDto } from '../dto/auth.dto';
import { getAuthenticatedUser } from '../middlewares/auth.middleware';
import authService from '../services/auth.service';

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await authService.register(req.body as RegisterDto);
    res.status(201).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await authService.login(req.body as LoginDto);
    res.status(200).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await authService.me(getAuthenticatedUser(req).id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
