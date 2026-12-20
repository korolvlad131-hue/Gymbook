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
    _req: Request,
    res: Response,
    next: NextFunction
) {
    if (res.headersSent) {
        next(err);
        return;
    }

    if (
        err instanceof AppError &&
        err.statusCode >= 400 &&
        err.statusCode < 500
    ) {
        res.status(err.statusCode).json({
            message: err.message
        });
        return;
    }

    const type = (err as Error & { type?: string }).type;

    if (type === "entity.parse.failed") {
        res.status(400).json({
            message: "Invalid JSON"
        });
        return;
    }

    if (type === "entity.too.large") {
        res.status(413).json({
            message: "Request body is too large"
        });
        return;
    }

    console.error("Internal API error", err.name);

    res.status(500).json({
        message: "Internal server error"
    });
}

export default errorMiddleware;