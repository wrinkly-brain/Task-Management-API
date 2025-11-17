import { Request, Response, NextFunction } from "express";
import { redisClient } from "../utils/redisClient";
import ApiError from "../utils/ApiError";
import { PrismaClient } from "@prisma/client";

export const getUserById = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const cacheKey = `user:${id}`;
            const ttl = 600; // 10 minute cache

            // Check cache
            const cachedData = await redisClient.get(cacheKey);
            if (cachedData) {
                res.json(JSON.parse(cachedData));
                return;
            };

            // Hit database if cache miss
            const user = await prisma.user.findUnique({
                where: { id: Number(id) },
                select: { id: true, email: true, role: true, tasks: true, createdAt: true, updatedAt: true }
            });

            if (!user) {
                return next(new ApiError(404, "User not found"));
            }

            await redisClient.setEx(cacheKey, ttl, JSON.stringify(user));
            res.json(user);
        } catch (err) {
            next(err);
        };
    };
}

export const updateUser = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const data = req.body;

            const user = await prisma.user.update({
                where: { id: Number(id) },
                data
            });

            await redisClient.del(`user:${id}`);

            const { password, ...safeUser } = user;
            res.json(safeUser);
        } catch (err) {
            next(err);
        };
    };
}

export const deleteUser = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            await prisma.user.delete({ where: { id: Number(id) } });

            await redisClient.del(`user:${id}`);

            res.status(204).send();
        } catch (err) {
            next(err);
        };
    };
}