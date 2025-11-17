import { Request, Response, NextFunction } from "express"
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv';
dotenv.config();

export const authGuard = (requiredRole?: "ADMIN" | "BASIC") => {
    return (req: Request, res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            res.status(401).json({ message: "No token provided" });
            return;
        };

        try {
            // Retrieve and decode token
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
                userId: string;
                role: "ADMIN" | "BASIC";
            };

            // Attach user info to request
            (req as any).user = { id: decoded.userId, role: decoded.role };

            // Block access if role associated with token doesn't match required role
            if (requiredRole && decoded.role !== requiredRole) {
                res.status(403).json({ error: "Forbidden. Get out of here." });
                return;
            };

            next();
        } catch (err) {
            res.status(401).json({ error: "Invalid token" });
        };
    };
};