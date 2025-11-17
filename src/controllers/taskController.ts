import { Request, Response, NextFunction } from "express";
import { redisClient } from "../utils/redisClient";
import ITask from "../models/tasks";
import ApiError from "../utils/ApiError";
import { PrismaClient } from "@prisma/client";

export const getTaskById = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const cacheKey = `task:${id}`;
            const ttl = 600; // 10 minute cache

            // Check cache
            const cachedData = await redisClient.get(cacheKey);
            if (cachedData) {
                res.json(JSON.parse(cachedData));
                return;
            };

            // Hit database if cache miss
            const task = await prisma.task.findUnique({
                where: { id: Number(id) },
            });

            if (!task) {
                return next(new ApiError(404, "Task not found"));
            }

            await redisClient.setEx(cacheKey, ttl, JSON.stringify(task));
            res.json(task);
        } catch (err) {
            next(err);
        };
    };
}

export const createTask = (prisma: PrismaClient) => {
    return async (req: Request<any, any, ITask>, res: Response, next: NextFunction) => {
        try {
            const { title, description } = req.body;

            const newTask = {
                title: title,
                description: description,
                creatorId: (req as any).user.id
            };

            const task = await prisma.task.create({ data: newTask });

            res.status(201).json(task);
        } catch (err) {
            next(err);
        };
    };
}

export const updateTask = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const data = req.body;

            const task = await prisma.task.update({
                where: { id: Number(id) },
                data
            });

            await redisClient.del(`task:${id}`);

            res.json(task);
        } catch (err) {
            next(err);
        };
    };
}

export const deleteTask = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            await prisma.task.delete({ where: { id: Number(id) } });

            await redisClient.del(`task:${id}`);

            res.status(204).send();
        } catch (err) {
            next(err);
        };
    };
}