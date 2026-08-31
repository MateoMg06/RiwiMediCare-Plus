import { NextFunction, Request, Response } from 'express';
import { Role } from '../models/User';
import { getAuthenticatedUser } from '../middlewares/auth.middleware';
import userService from '../services/user.service';

export const listUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 10, 100);
    const result = await userService.list(page, limit);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    const currentUserId = getAuthenticatedUser(req).id;
    const user = await userService.updateRole(id, req.body.role as Role, currentUserId);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id as string, 10);
    await userService.delete(id, getAuthenticatedUser(req).id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
