import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import bcrypt from 'bcrypt'
import User from "../models/users";
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
import ApiError from "../utils/ApiError";
import { PrismaClient } from "@prisma/client";
import { logger } from "../middleware/logger";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;

export const register = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            console.log("Prisma keys:", Object.keys(prisma));
            // Validate request
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                const error = new Error("Validation Failed.");
                (error as any).status = 400;
                (error as any).details = errors.array();
                throw error;
            }

            const { email, password, role } = req.body;

            const emailExists = await prisma.user.findUnique({
                where: { email: email }
            });

            if (emailExists) {
                throw new ApiError(400, "Email already in use");
            }

            // Defend against unauthorized admin registration
            if (role === "ADMIN" && req.headers['x-admin-secret'] !== process.env.JWT_SECRET) {
                throw new ApiError(401, "Unauthorized: Invalid admin secret. Stop trying to break in.");
            };

            // Hash password and add new user
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser: User = {
                email: email,
                password: hashedPassword,
                role: role || "BASIC"
            };

            logger.error({ newUser });
            const user = await prisma.user.create({ data: newUser });
            
            res.status(201).json(user);
        } catch (err) {
            console.error(err);
            next(err);
        }
    };
}

export const login = (prisma: PrismaClient) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email, password } = req.body;

            const user = await prisma.user.findUnique({
                where: { email }
            });

            // Invalid credentials
            if (!user || !(await bcrypt.compare(password, user.password))) {
                throw new ApiError(401, 'Invalid credentials');
            };

            // Create token
            const token = jwt.sign(
                { userId: user.id, role: user.role },
                JWT_SECRET!,
                { expiresIn: '1h' }
            );

            res.json({ token, role: user.role });
        } catch (err) {
            next(err);
        }
    }
}