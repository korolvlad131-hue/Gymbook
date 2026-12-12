import type { Request, Response, NextFunction } from "express";
import { AppError } from "./error-middleware";
import authService from "../services/auth-service";

export async function authMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const authorization = req.headers.authorization;

        const match = authorization?.match(
            /^Bearer ([a-f0-9]{64})$/i
        );

        if (!match) {
            throw new AppError("Invalid authorization token", 401);
        }

        const token = match[1]!;

        const session = await authService.verifySession(token);

        res.locals.userId = session.userId;
        res.locals.token = token;

        next();

    } catch (error) {
        next(error);
    }
}