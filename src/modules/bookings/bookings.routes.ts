import { Router } from "express";
import { bookingController } from "./bookings.controller";
import auth from "../../middleware/auth";

const router = Router();

router.post("/", auth("customer", "admin"), bookingController.createBooking);
router.get("/", auth("customer", "admin"), bookingController.getAllBookings);
router.put(
  "/:bookingId",
  auth("customer", "admin"),
  bookingController.updateBooking
);

export default router;
