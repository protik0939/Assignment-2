import { JwtPayload } from "jsonwebtoken";

export interface SignupData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}

export interface SigninData {
  email: string;
  password: string;
}

export interface VehicleData {
  vehicle_name: string;
  type: string;
  registration_number: string;
  daily_rent_price: number;
  availability_status: string;
}

export interface UserUpdateData {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export interface BookingData {
  customer_id: number;
  vehicle_id: number;
  rent_start_date: string;
  rent_end_date: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        userId: number;
        email: string;
        role: string;
      };
    }
  }
}
