describe("API client", () => {
    const baseUrl = "https://example.com/api";
    const originalUrl = process.env.EXPO_PUBLIC_AUTH_API_URL;

    let api: typeof import("../../interface/services/api");
    let fetchMock: jest.SpyInstance;

    beforeEach(async () => {
        jest.resetModules();

        process.env.EXPO_PUBLIC_AUTH_API_URL = baseUrl;

        fetchMock = jest.spyOn(globalThis, "fetch");

        api = await import("../../interface/services/api");
    });

    afterEach(() => {
        jest.restoreAllMocks();

        if (originalUrl === undefined) {
            delete process.env.EXPO_PUBLIC_AUTH_API_URL;
        } else {
            process.env.EXPO_PUBLIC_AUTH_API_URL = originalUrl;
        }
    });

    test("loads classes over HTTPS", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify([]), {
                status: 200,
                headers: {
                    "Content-Type": "application/json",
                },
            })
        );

        await expect(api.getClasses()).resolves.toEqual([]);

        expect(fetchMock).toHaveBeenCalledWith(
            `${baseUrl}/classes`,
            expect.any(Object)
        );
    });

    test("sends an authorization token", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify([]), {
                status: 200,
                headers: {
                    "Content-Type": "application/json",
                },
            })
        );

        await api.getBookings("test-token");

        const options = fetchMock.mock.calls[0][1];

        expect(
            new Headers(options.headers).get("Authorization")
        ).toBe("Bearer test-token");
    });

    test("handles unauthorized responses", async () => {
        fetchMock.mockResolvedValue(
            new Response(
                JSON.stringify({
                    message: "Invalid authorization token",
                }),
                {
                    status: 401,
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            )
        );

        await expect(
            api.getCurrentUser("invalid-token")
        ).rejects.toMatchObject({
            statusCode: 401,
        });
    });

    test("handles network errors", async () => {
        fetchMock.mockRejectedValue(
            new TypeError("Network error")
        );

        await expect(api.getClasses()).rejects.toThrow();
    });

    test("handles an empty sign-out response", async () => {
        fetchMock.mockResolvedValue(
            new Response(null, {
                status: 204,
            })
        );

        await expect(
            api.signOut("test-token")
        ).resolves.toBeUndefined();
    });
});