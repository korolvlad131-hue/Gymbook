import { db } from "../../server/src/prisma/db";
import authService, {
    hashToken
} from "../../server/src/services/auth-service";
import { authMiddleware } from "../../server/src/middleware/auth-middleware";
import { verifyGoogleToken } from "../../server/src/services/google-auth";

jest.mock("../../server/src/prisma/db", () => ({
    db: {
        orm: {
            public: {
                User: {
                    where: jest.fn(),
                    create: jest.fn(),
                },
                Session: {
                    where: jest.fn(),
                    create: jest.fn(),
                },
            },
        },
    },
}));

jest.mock("../../server/src/services/google-auth", () => ({
    verifyGoogleToken: jest.fn(),
}));

describe("Authentication", () => {
    const token = "a".repeat(64);

    const user = {
        id: 1,
        name: "Test User",
        email: "test@example.com",
    };

    beforeEach(() => {
        jest.resetAllMocks();
    });

    test("hashes session token", () => {
        const hash = hashToken(token);

        expect(hash).toHaveLength(64);
        expect(hash).not.toBe(token);
        expect(hashToken(token)).toBe(hash);
    });

    test("accepts a valid session", async () => {
        const session = {
            userId: 1,
            expiresAt: new Date(Date.now() + 60000).toISOString(),
        };

        (db.orm.public.Session.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue(session),
            });

        await expect(
            authService.verifySession(token)
        ).resolves.toEqual(session);
    });

    test("rejects an unknown session", async () => {
        (db.orm.public.Session.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue(null),
            });

        await expect(
            authService.verifySession(token)
        ).rejects.toMatchObject({ statusCode: 401 });
    });

    test("rejects an expired session", async () => {
        (db.orm.public.Session.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue({
                    userId: 1,
                    expiresAt: new Date(Date.now() - 60000).toISOString(),
                }),
            });

        await expect(
            authService.verifySession(token)
        ).rejects.toMatchObject({ statusCode: 401 });
    });

    test("returns the current user", async () => {
        (db.orm.public.User.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue(user),
            });

        await expect(
            authService.getCurrentUser(1)
        ).resolves.toEqual(user);
    });

    test("rejects a missing user", async () => {
        (db.orm.public.User.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue(null),
            });

        await expect(
            authService.getCurrentUser(999)
        ).rejects.toMatchObject({ statusCode: 401 });
    });

    test("signs in an existing user", async () => {
        (verifyGoogleToken as jest.Mock).mockResolvedValue({
            googleId: "google-test-id",
            name: user.name,
            email: user.email,
        });

        (db.orm.public.User.where as jest.Mock)
            .mockReturnValue({
                first: jest.fn().mockResolvedValue(user),
            });

        const response = await authService.signInWithGoogle("test-token");

        expect(response.user).toEqual(user);
        expect(response.token).toMatch(/^[a-f0-9]{64}$/);

        expect(db.orm.public.Session.create)
            .toHaveBeenCalledWith(
                expect.objectContaining({
                    userId: 1,
                    tokenHash: hashToken(response.token),
                })
            );

        expect(db.orm.public.User.create)
            .not.toHaveBeenCalled();
    });

    test("deletes a session on sign out", async () => {
        const deleteSession = jest.fn().mockResolvedValue(undefined);

        (db.orm.public.Session.where as jest.Mock)
            .mockReturnValue({
                delete: deleteSession,
            });

        await authService.signOut(token);

        expect(db.orm.public.Session.where)
            .toHaveBeenCalledWith({
                tokenHash: hashToken(token),
            });

        expect(deleteSession).toHaveBeenCalled();
    });

    test("rejects a request without authorization", async () => {
        const req = {
            headers: {},
        } as Parameters<typeof authMiddleware>[0];

        const res = {
            locals: {},
        } as Parameters<typeof authMiddleware>[1];

        const next = jest.fn();

        await authMiddleware(req, res, next);

        expect(next).toHaveBeenCalledWith(
            expect.objectContaining({
                statusCode: 401,
            })
        );
    });
});