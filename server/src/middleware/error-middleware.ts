import type { Request, Response, NextFunction } from "express";

export class AppError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
    }
}

function errorMiddleware(
    err: Error | AppError,
    req: Request,
    res: Response,
    _next: NextFunction
) {
    console.error(err);

    const statusCode = err instanceof AppError
        ? err.statusCode
        : 500;

    res.status(statusCode).json({
        message: err.message || "Internal server error"
    });
}

export default errorMiddleware;