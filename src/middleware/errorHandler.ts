import { NextFunction, Request, Response } from "express";
import ApiError from "../utils/ApiError";
import { logger } from "./logger";

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    let statusCode = 500;
    let message = "Internal Server Error"

    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
    };

    logger.error("Api Error", {
        message: err.message,
        stack: err.stack,
        method: req.method,
        url: req.originalUrl
    });

    res.status(statusCode).json({
        error: {
            message,
            ...(process.env.NODE_ENV === "development" && { stack: err.stack })
        }
    });
}