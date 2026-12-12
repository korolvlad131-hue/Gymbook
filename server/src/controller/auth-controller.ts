import type { Request, Response } from "express";
import { AppError } from "../middleware/error-middleware";
import authService from "../services/auth-service";

async function googleSignIn(req: Request, res: Response){

    const { idToken } = req.body ?? {};

    if (typeof idToken !== "string" || !idToken.trim()) {
        throw new AppError("Google ID Token is required", 400);
    }

    const result = await authService.signInWithGoogle(idToken);

    res.status(200).json(result);
}


async function getCurrentUser(req: Request, res: Response) {

    const user = await authService.getCurrentUser(
        res.locals.userId
    );

    res.status(200).json(user);
}

async function signOut(req: Request, res: Response) {

    await authService.signOut(res.locals.token);

    res.status(204).send();
}

export default {
    googleSignIn,
    getCurrentUser,
    signOut
 };
