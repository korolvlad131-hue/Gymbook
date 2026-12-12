import express from "express";

import routes from "./routes/gym-routes";
import authRoutes from "./routes/auth-routes";
import middleware from "./middleware/error-middleware";

const app = express();

const PORT = 5000;

app.use(express.json());

app.use("/api", routes);
app.use("/api/auth", authRoutes);

app.use(middleware);

app.listen(PORT, () => {
    console.log(`Server is running on Port ${PORT}`)
})

export default app;