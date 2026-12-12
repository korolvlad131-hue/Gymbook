import express from "express";
import controller from "../controller/auth-controller";
import { authMiddleware } from "../middleware/auth-middleware";

const router = express.Router();

router.post("/google", controller.googleSignIn);
router.get("/me", authMiddleware, controller.getCurrentUser);
router.delete("/session", authMiddleware, controller.signOut);

export default router;