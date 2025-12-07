import { Request, Response } from "express";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password || !phone || !role) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: "All fields are require!",
      });
      return;
    }

    if (!["admin", "customer"].includes(role)) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: "Only 'admin' or 'customer'",
      });
      return;
    }

    const user = await authService.signup({
      name,
      email,
      password,
      phone,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Registration failed",
      errors: error.message,
    });
  }
};

const signin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: "Email and password are required",
      });
      return;
    }

    const result = await authService.signin({ email, password });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Login failed",
      errors: error.message,
    });
  }
};

export const authController = {
  signup,
  signin,
};
