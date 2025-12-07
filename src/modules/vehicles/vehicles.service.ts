import { pool } from "../../config/database";
import { VehicleData } from "../../types/express";

const createVehicle = async (data: VehicleData) => {
  const {
    vehicle_name,
    type,
    registration_number,
    daily_rent_price,
    availability_status,
  } = data;

  if (!["car", "bike", "van", "SUV"].includes(type)) {
    throw new Error("Type must be 'car', 'bike', 'van' or 'SUV'");
  }

  if (daily_rent_price <= 0) {
    throw new Error("Daily rent price must be positive");
  }

  if (!["available", "booked"].includes(availability_status)) {
    throw new Error("Availability status must be 'available' or 'booked'");
  }

  const existing = await pool.query(
    "SELECT id FROM vehicles WHERE registration_number = $1",
    [registration_number]
  );

  if (existing.rows.length > 0) {
    throw new Error("Registration number already exists");
  }

  const result = await pool.query(
    `INSERT INTO vehicles (vehicle_name, type, registration_number, daily_rent_price, availability_status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
    [
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    ]
  );

  return result.rows[0];
};

const getAllVehicles = async () => {
  const result = await pool.query("SELECT * FROM vehicles ORDER BY id");
  return result.rows;
};

const getVehicleById = async (id: number) => {
  const result = await pool.query("SELECT * FROM vehicles WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  return result.rows[0];
};

const updateVehicle = async (id: number, data: Partial<VehicleData>) => {
  const existing = await pool.query("SELECT * FROM vehicles WHERE id = $1", [
    id,
  ]);

  if (existing.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  if (data.type && !["car", "bike", "van", "SUV"].includes(data.type)) {
    throw new Error("Type must be 'car', 'bike', 'van' or 'SUV'");
  }

  if (data.daily_rent_price !== undefined && data.daily_rent_price <= 0) {
    throw new Error("Daily rent price must be positive");
  }

  if (
    data.availability_status &&
    !["available", "booked"].includes(data.availability_status)
  ) {
    throw new Error("Availability status must be 'available' or 'booked'");
  }

  if (
    data.registration_number &&
    data.registration_number !== existing.rows[0].registration_number
  ) {
    const duplicate = await pool.query(
      "SELECT id FROM vehicles WHERE registration_number = $1",
      [data.registration_number]
    );

    if (duplicate.rows.length > 0) {
      throw new Error("Registration number already exists");
    }
  }

  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.vehicle_name !== undefined) {
    updates.push(`vehicle_name = $${paramCount}`);
    values.push(data.vehicle_name);
    paramCount++;
  }
  if (data.type !== undefined) {
    updates.push(`type = $${paramCount}`);
    values.push(data.type);
    paramCount++;
  }
  if (data.registration_number !== undefined) {
    updates.push(`registration_number = $${paramCount}`);
    values.push(data.registration_number);
    paramCount++;
  }
  if (data.daily_rent_price !== undefined) {
    updates.push(`daily_rent_price = $${paramCount}`);
    values.push(data.daily_rent_price);
    paramCount++;
  }
  if (data.availability_status !== undefined) {
    updates.push(`availability_status = $${paramCount}`);
    values.push(data.availability_status);
    paramCount++;
  }

  values.push(id);

  const result = await pool.query(
    `UPDATE vehicles SET ${updates.join(
      ", "
    )} WHERE id = $${paramCount} RETURNING *`,
    values
  );

  return result.rows[0];
};

const deleteVehicle = async (id: number) => {
  const existing = await pool.query("SELECT * FROM vehicles WHERE id = $1", [
    id,
  ]);

  if (existing.rows.length === 0) {
    throw new Error("Vehicle not found");
  }

  const activeBookings = await pool.query(
    "SELECT id FROM bookings WHERE vehicle_id = $1 AND status = 'active'",
    [id]
  );

  if (activeBookings.rows.length > 0) {
    throw new Error(
      "Cannot delete vehicle with active bookings. please complete or cancel all active bookings first"
    );
  }

  await pool.query("DELETE FROM vehicles WHERE id = $1", [id]);
};

export const vehicleService = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
