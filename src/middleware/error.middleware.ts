import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { z } from 'zod';

export const errorMiddleware = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.error(`[Error] ${err.message}`);

    // Handle Zod Validation Errors
    if (err instanceof z.ZodError) {
        return res.status(400).json({
            error: 'Validation Error',
            details: err.errors.map(e => ({
                path: e.path,
                message: e.message
            }))
        });
    }

    // Handle Custom App Errors
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: err.message
        });
    }

    // Handle Prisma Errors (Optional - can be expanded)
    if (err.code && err.code.startsWith('P')) {
        return res.status(400).json({
            error: 'Database error',
            message: err.message
        });
    }

    // Fallback for unexpected errors
    return res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
};
