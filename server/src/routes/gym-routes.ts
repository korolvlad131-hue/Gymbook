import express from "express";
import controller from "../controller/gym-controller";
import { authMiddleware } from "../middleware/auth-middleware";

const router = express.Router();

router.get("/classes", controller.getClasses);

router.use("/bookings", authMiddleware);
router.use("/results", authMiddleware);

router.get("/bookings", controller.getBookings);
router.post("/bookings", controller.createBooking);

router.get("/results", controller.getResults);
router.post("/results", controller.createResult);
router.patch("/results/:id", controller.updateResult);
router.delete("/results/:id", controller.deleteResult);

export default router;