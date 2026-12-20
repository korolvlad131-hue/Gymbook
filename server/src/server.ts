import express from "express";

import routes from "./routes/gym-routes";
import authRoutes from "./routes/auth-routes";
import middleware from "./middleware/error-middleware";

const app = express();

app.disable("x-powered-by");

app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

const PORT = Number(process.env.PORT ?? 5000);
const HOST = process.env.HOST ?? "127.0.0.1";

app.use(express.json());

app.use("/api", routes);
app.use("/api/auth", authRoutes);

app.use(middleware);

app.listen(PORT, HOST, () => {
    console.log(`Server is running on ${HOST}:${PORT}`);
});

export default app;