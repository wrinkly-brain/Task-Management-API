import { Request, Response, NextFunction } from "express"
import dotenv from 'dotenv';
import { prisma } from "../utils/prisma";
import ApiError from "../utils/ApiError";
dotenv.config();

export const ownershipGuard = (resource: 'task' | 'user') => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const id = Number(req.params.id);
            const user = (req as any).user;

            if (!user) {
                return next(new ApiError(401, "Unauthorized"));
            }

            // Allow admin delete
            if (req.method === "DELETE" && user.role === "ADMIN") {
                return next();
            };

            // Handle user ownership
            if (resource === "user") {
                if (user.id !== id) {
                    return next(new ApiError(403, "Forbidden. Get out of here"));
                }
                next();
            }

            // Handle task ownership
            const task = await prisma.task.findUnique({ where: { id } })
            if (!task) {
                return next(new ApiError(404, 'Task not found'));
            }

            if (task.creatorId && task.creatorId !== user.id) {
                return next(new ApiError(403, "Forbidden. Get out of here"));
            }
            next();
        } catch (err) {
            next(err);
        };
    };
};