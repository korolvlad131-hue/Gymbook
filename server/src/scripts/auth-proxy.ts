import express from "express";

const app = express();

const PORT = 5001;
const BACKEND_URL = "http://127.0.0.1:5000";

app.use(express.json({ limit: "16kb" }));

const allowedRoutes = new Set([
    "POST /api/auth/google",
    "GET /api/auth/me",
    "DELETE /api/auth/session"
]);

app.use(async (req, res) => {
    const route = `${req.method} ${req.path}`;

    if (!allowedRoutes.has(route)) {
        res.status(403).json({
            message: "Access denied"
        });
        return;
    }

    try {
        const headers = new Headers();

        headers.set("Content-Type", "application/json");

        if (req.headers.authorization) {
            headers.set(
                "Authorization",
                req.headers.authorization
            );
        }

        const response = await fetch(
            `${BACKEND_URL}${req.path}`,
            {
                method: req.method,
                headers,
                body: req.method === "POST"
                    ? JSON.stringify(req.body)
                    : undefined,
                signal: AbortSignal.timeout(10000),
                redirect: "error"
            }
        );

        res.setHeader("Cache-Control", "no-store");

        if (response.status === 204) {
            res.status(204).end();
            return;
        }

        if (response.status >= 500) {
            res.status(502).json({
                message: "Authentication service unavailable"
            });
            return;
        }

        const data = await response.json();

        res.status(response.status).json(data);

    } catch {
        res.status(502).json({
            message: "Authentication service unavailable"
        });
    }
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Auth Proxy is running on Port ${PORT}`);
});