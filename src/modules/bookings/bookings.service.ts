import { pool } from "../../config/database";
import { BookingData } from "../../types/express";

const createBooking = async (data: BookingData) => {
  const { customer_id, vehicle_id, rent_start_date, rent_end_date } = data;

  const startDate = new Date(rent_start_date);
  const endDate = new Date(rent_end_date);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    throw new Error("Invalid date format");
  }

  if (endDate <= startDate) {
    throw new Error("End date must be after start date");
  }

  const customerExists = await pool.query(
    "SELECT id FROM users WHERE id = $1",
    [customer_id]
  );

  if (customerExists.rows.length === 0) {
    throw new Error("Customer not found");
  }

  const vehicle = await pool.query("SELECT * FROM vehicles WHERE id = $1", [
    vehicle_id,
  ]);

  if (vehicle.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  if (vehicle.rows[0].availability_status !== "available") {
    throw new Error("Vehicle is not available for booking");
  }

  const numberOfDays = Math.ceil(
    (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const totalPrice =
    numberOfDays * parseFloat(vehicle.rows[0].daily_rent_price);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `INSERT INTO bookings (customer_id, vehicle_id, rent_start_date, rent_end_date, total_price, status)
         VALUES ($1, $2, $3, $4, $5, 'active')
         RETURNING *`,
      [customer_id, vehicle_id, rent_start_date, rent_end_date, totalPrice]
    );

    await client.query(
      "UPDATE vehicles SET availability_status = 'booked' WHERE id = $1",
      [vehicle_id]
    );

    await client.query("COMMIT");

    const completeBooking = {
      ...bookingResult.rows[0],
      vehicle: {
        vehicle_name: vehicle.rows[0].vehicle_name,
        daily_rent_price: vehicle.rows[0].daily_rent_price,
      },
    };

    return completeBooking;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const autoReturnExpiredBookings = async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const expiredBookings = await client.query(
      `SELECT id, vehicle_id FROM bookings 
       WHERE status = 'active' AND rent_end_date < CURRENT_DATE`
    );

    if (expiredBookings.rows.length > 0) {
      await client.query(
        `UPDATE bookings SET status = 'returned' 
         WHERE status = 'active' AND rent_end_date < CURRENT_DATE`
      );

      const vehicleIds = expiredBookings.rows.map((row) => row.vehicle_id);

      await client.query(
        `UPDATE vehicles SET availability_status = 'available' 
         WHERE id = ANY($1::int[])`,
        [vehicleIds]
      );
    }

    await client.query("COMMIT");
    return expiredBookings.rows.length;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getAllBookings = async (userId: number, userRole: string) => {
  await autoReturnExpiredBookings();
  if (userRole === "admin") {
    const result = await pool.query(
      `SELECT 
          b.id, b.customer_id, b.vehicle_id, b.rent_start_date, 
          b.rent_end_date, b.total_price, b.status,
          u.name as customer_name, u.email as customer_email,
          v.vehicle_name, v.registration_number
         FROM bookings b
         JOIN users u ON b.customer_id = u.id
         JOIN vehicles v ON b.vehicle_id = v.id
         ORDER BY b.id`
    );

    return result.rows.map((row) => ({
      id: row.id,
      customer_id: row.customer_id,
      vehicle_id: row.vehicle_id,
      rent_start_date: row.rent_start_date,
      rent_end_date: row.rent_end_date,
      total_price: row.total_price,
      status: row.status,
      customer: {
        name: row.customer_name,
        email: row.customer_email,
      },
      vehicle: {
        vehicle_name: row.vehicle_name,
        registration_number: row.registration_number,
      },
    }));
  } else {
    const result = await pool.query(
      `SELECT 
          b.id, b.vehicle_id, b.rent_start_date, 
          b.rent_end_date, b.total_price, b.status,
          v.vehicle_name, v.registration_number, v.type
         FROM bookings b
         JOIN vehicles v ON b.vehicle_id = v.id
         WHERE b.customer_id = $1
         ORDER BY b.id`,
      [userId]
    );

    return result.rows.map((row) => ({
      id: row.id,
      vehicle_id: row.vehicle_id,
      rent_start_date: row.rent_start_date,
      rent_end_date: row.rent_end_date,
      total_price: row.total_price,
      status: row.status,
      vehicle: {
        vehicle_name: row.vehicle_name,
        registration_number: row.registration_number,
        type: row.type,
      },
    }));
  }
};

const updateBooking = async (
  bookingId: number,
  status: string,
  userId: number,
  userRole: string
) => {
  if (!["cancelled", "returned"].includes(status)) {
    throw new Error("Status must be 'cancelled' or 'returned'");
  }

  const booking = await pool.query("SELECT * FROM bookings WHERE id = $1", [
    bookingId,
  ]);

  if (booking.rows.length === 0) {
    throw new Error("Booking not found");
  }

  const bookingData = booking.rows[0];

  if (status === "cancelled") {
    if (userRole === "customer" && bookingData.customer_id !== userId) {
      throw new Error("Forbidden: You can only cancel your own bookings");
    }

    const today = new Date();
    const startDate = new Date(bookingData.rent_start_date);
    if (today >= startDate) {
      throw new Error(
        "Cannot cancel booking. Cancellation is only allowed before the start date"
      );
    }
  }

  if (status === "returned") {
    if (userRole !== "admin") {
      throw new Error(
        "Forbidden: Only administrators can mark bookings as returned"
      );
    }
  }

  if (bookingData.status !== "active") {
    throw new Error(`Booking is already ${bookingData.status}`);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const updateResult = await client.query(
      "UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *",
      [status, bookingId]
    );

    await client.query(
      "UPDATE vehicles SET availability_status = 'available' WHERE id = $1",
      [bookingData.vehicle_id]
    );

    await client.query("COMMIT");

    if (status === "returned") {
      const vehicle = await pool.query(
        "SELECT availability_status FROM vehicles WHERE id = $1",
        [bookingData.vehicle_id]
      );

      return {
        ...updateResult.rows[0],
        vehicle: {
          availability_status: vehicle.rows[0].availability_status,
        },
      };
    }

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getAllBookings,
  updateBooking,
  autoReturnExpiredBookings,
};
