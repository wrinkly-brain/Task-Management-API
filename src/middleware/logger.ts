import { Request, Response, NextFunction } from 'express';
import morgan from 'morgan';
import { createLogger, format, transports } from 'winston';

export const logger = createLogger({
    level: 'info',
    format: format.combine(
        format.timestamp(),
        format.json()
    ),
    transports: [
        new transports.File({ filename: 'logs/error.log', level: 'error' }),
        new transports.File({ filename: 'logs/combined.log' })
    ]
});

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const dur = Date.now() - startTime;

        logger.info("API Request", {
            method: req.method,
            url: req.originalUrl,
            status: req.statusCode,
            duration: `${dur}ms`,
            ip: req.ip
        });
    });

    next();
}

export const morganMiddleware = morgan('dev');