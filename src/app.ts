import express, { Request, Response } from "express";
import { initDB } from "./config/database";
import authRoutes from "./modules/auth/auth.routes";
import vehicleRoutes from "./modules/vehicles/vehicles.routes";
import userRoutes from "./modules/users/users.routes";
import bookingRoutes from "./modules/bookings/bookings.routes";
import logger from "./middleware/logger";
const app = express();

app.use(express.json());
app.use(logger);

initDB().catch((error) => {
  console.error(error);
  process.exit(1);
});

app.get("/", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Vehicle Rental System API",
    version: "1.0.0",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/vehicles", vehicleRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Error 404 : not found",
  });
});

app.use((error: any, req: Request, res: Response, next: any) => {
  res.status(500).json({
    success: false,
    message: error.message,
  });
});

export default app;
