import { pool } from "../../config/database";
import { UserUpdateData } from "../../types/express";

const getAllUsers = async () => {
  const result = await pool.query(
    "SELECT id, name, email, phone, role FROM users ORDER BY id"
  );
  return result.rows;
};

const updateUser = async (
  userId: number,
  data: UserUpdateData,
  requestingUserId: number,
  requestingUserRole: string
) => {
  const existing = await pool.query("SELECT * FROM users WHERE id = $1", [
    userId,
  ]);

  if (existing.rows.length === 0) {
    throw new Error("User not found");
  }

  if (requestingUserRole !== "admin" && requestingUserId !== userId) {
    throw new Error("Forbidden: You can only update your own profile");
  }

  if (requestingUserRole === "customer" && data.role) {
    throw new Error("Forbidden: You cannot change your own role");
  }

  if (data.role && !["admin", "customer"].includes(data.role)) {
    throw new Error("Role must be either 'admin' or 'customer'");
  }

  if (data.email && data.email !== existing.rows[0].email) {
    const duplicate = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [data.email.toLowerCase()]
    );

    if (duplicate.rows.length > 0) {
      throw new Error("Email already exists");
    }
  }

  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (data.name !== undefined) {
    updates.push(`name = $${paramCount}`);
    values.push(data.name);
    paramCount++;
  }
  if (data.email !== undefined) {
    updates.push(`email = $${paramCount}`);
    values.push(data.email.toLowerCase());
    paramCount++;
  }
  if (data.phone !== undefined) {
    updates.push(`phone = $${paramCount}`);
    values.push(data.phone);
    paramCount++;
  }
  if (data.role !== undefined) {
    updates.push(`role = $${paramCount}`);
    values.push(data.role);
    paramCount++;
  }

  if (updates.length === 0) {
    const { password, ...userWithoutPassword } = existing.rows[0];
    return userWithoutPassword;
  }

  values.push(userId);

  const result = await pool.query(
    `UPDATE users SET ${updates.join(", ")} WHERE id = $${paramCount} 
       RETURNING id, name, email, phone, role`,
    values
  );

  return result.rows[0];
};

const deleteUser = async (userId: number) => {
  const existing = await pool.query("SELECT * FROM users WHERE id = $1", [
    userId,
  ]);

  if (existing.rows.length === 0) {
    throw new Error("User not found");
  }

  const activeBookings = await pool.query(
    "SELECT id FROM bookings WHERE customer_id = $1 AND status = 'active'",
    [userId]
  );

  if (activeBookings.rows.length > 0) {
    throw new Error(
      "Cannot delete user with active bookings. Please complete or cancel all active bookings first"
    );
  }

  await pool.query("DELETE FROM users WHERE id = $1", [userId]);
};

export const userService = {
  getAllUsers,
  updateUser,
  deleteUser,
};
