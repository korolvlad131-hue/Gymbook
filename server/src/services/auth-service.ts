import { randomBytes, createHash } from "node:crypto";
import { db } from "../prisma/db";
import { verifyGoogleToken } from "./google-auth";
import { AppError } from "../middleware/error-middleware";

const SESSION_DURATION = 30 * 24 * 60 * 60 * 1000;

export function hashToken(token: string): string {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}

class AuthService {

    async signInWithGoogle(idToken: string) {

        const googleUser = await verifyGoogleToken(idToken);

        let user = await db.orm.public.User
            .where({ googleId: googleUser.googleId })
            .first();

        if (!user) {
            user = await db.orm.public.User.create({
                googleId: googleUser.googleId,
                email: googleUser.email,
                name: googleUser.name
            });
        }

        const token = randomBytes(32).toString("hex");

        const tokenHash = hashToken(token);

        const expiresAt = new Date(
            Date.now() + SESSION_DURATION
        ).toISOString();

        await db.orm.public.Session.create({
            userId: user.id,
            tokenHash,
            expiresAt
        });

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        };
    }

    async verifySession(token: string) {

        const tokenHash = hashToken(token);

        const session = await db.orm.public.Session
            .where({ tokenHash })
            .first();

        if (!session) {
            throw new AppError("Invalid session", 401);
        }

        if (new Date(session.expiresAt).getTime() <= Date.now()) {
            throw new AppError("Session expired", 401);
        }

        return session;
    }

    async getCurrentUser(userId: number) {

        const user = await db.orm.public.User
            .where({ id: userId })
            .first();

        if (!user) {
            throw new AppError("User not found", 401);
        }

        return {
            id: user.id,
            name: user.name,
            email: user.email
        };
    }

    async signOut(token: string): Promise<void> {

        const tokenHash = hashToken(token);

        await db.orm.public.Session
            .where({ tokenHash })
            .delete();
    }
}

export default new AuthService();