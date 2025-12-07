import { Request, Response } from "express";
import { bookingService } from "./bookings.service";

const createBooking = async (req: Request, res: Response) => {
  try {
    const { customer_id, vehicle_id, rent_start_date, rent_end_date } =
      req.body;

    if (
      customer_id === undefined ||
      vehicle_id === undefined ||
      !rent_start_date ||
      !rent_end_date
    ) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
      });
      return;
    }

    const booking = await bookingService.createBooking({
      customer_id,
      vehicle_id,
      rent_start_date,
      rent_end_date,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to create booking",
      errors: error.message,
    });
  }
};

const getAllBookings = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
        errors: "User not authenticated",
      });
      return;
    }

    const bookings = await bookingService.getAllBookings(
      req.user.userId,
      req.user.role
    );

    const message =
      req.user.role === "admin"
        ? "Bookings retrieved successfully"
        : "Your bookings retrieved successfully";

    res.status(200).json({
      success: true,
      message,
      data: bookings,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve bookings",
      errors: error.message,
    });
  }
};

const updateBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = parseInt(req.params.bookingId as string);
    const { status } = req.body;

    if (isNaN(bookingId)) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
        errors: "Booking ID must be a number",
      });
      return;
    }

    if (!status) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: "Status is required",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
        errors: "User not authenticated",
      });
      return;
    }

    const booking = await bookingService.updateBooking(
      bookingId,
      status,
      req.user.userId,
      req.user.role
    );

    const message =
      status === "cancelled"
        ? "Booking cancelled successfully"
        : "Booking marked as returned. Vehicle is now available";

    res.status(200).json({
      success: true,
      message,
      data: booking,
    });
  } catch (error: any) {
    if (error.message === "Booking not found") {
      res.status(404).json({
        success: false,
        message: "Booking not found",
        errors: error.message,
      });
      return;
    }

    if (error.message.startsWith("Forbidden")) {
      res.status(403).json({
        success: false,
        message: "Forbidden",
        errors: error.message,
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: "Failed to update booking",
      errors: error.message,
    });
  }
};

export const bookingController = {
  createBooking,
  getAllBookings,
  updateBooking,
};
