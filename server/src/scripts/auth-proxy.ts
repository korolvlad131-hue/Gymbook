import express from "express";
import "dotenv/config";
import { createHmac } from "node:crypto";

const app = express();

const PORT = 5001;
const BACKEND_URL = "http://127.0.0.1:5000";

const WORKER_PROXY_SECRET = process.env.WORKER_PROXY_SECRET;

if (!WORKER_PROXY_SECRET || !/^[a-f0-9]{64}$/.test(WORKER_PROXY_SECRET)) {
    throw new Error("Invalid WORKER_PROXY_SECRET")
}

app.get("/internal/verify", (req, res) => {
    const nonce = req.query.nonce;

    if (
        typeof nonce !== "string" ||
        !/^[a-f0-9]{64}$/.test(nonce)
    ) {
        res.status(400).json({
            message: "Invalid verification request"
        });
        return;
    }

    const signature = createHmac("sha256", WORKER_PROXY_SECRET)
        .update(nonce)
        .digest("hex");

    res.setHeader("Cache-Control", "no-store");

    res.json({ signature });
});

app.use(express.json({ limit: "16kb" }));

const allowedRoutes = new Set([
    "GET /api/classes",
    "POST /api/auth/google",
    "GET /api/auth/me",
    "DELETE /api/auth/session",
    "GET /api/bookings",
    "POST /api/bookings",
    "GET /api/results",
    "POST /api/results"
]);

app.use(async (req, res) => {
    const route = `${req.method} ${req.path}`;

    const isResultRoute = 
        /^\/api\/results\/[1-9]\d*$/.test(req.path) &&
        (req.method === "PATCH" || req.method === "DELETE");

    if (!allowedRoutes.has(route) && !isResultRoute) {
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
            `${BACKEND_URL}${req.originalUrl}`,
            {
                method: req.method,
                headers,
                body: req.method === "POST" || req.method === "PATCH"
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
                message: "Backend service unavailable"
            });
            return;
        }

        const data = await response.json();

        res.status(response.status).json(data);

    } catch {
        res.status(502).json({
            message: "Backend service unavailable"
        });
    }
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Auth Proxy is running on Port ${PORT}`);
});