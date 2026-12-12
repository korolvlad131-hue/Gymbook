import "dotenv/config";
import { OAuth2Client } from "google-auth-library";
import { AppError } from "../middleware/error-middleware";

const client = new OAuth2Client();

export async function verifyGoogleToken(idToken: string) {
    const webClientId = process.env.GOOGLE_WEB_CLIENT_ID;

    if (!webClientId) {
        throw new AppError("Google authentication is not configured", 500);
    }

    const ticket = await client.verifyIdToken({
        idToken,
        audience: webClientId
    }).catch(() => {
        throw new AppError("Google ID Token verification failed", 401);
    });

    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email || !payload.email_verified) {
        throw new AppError("Invalid Google user data", 401);
    }

    return {
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email
    };
}