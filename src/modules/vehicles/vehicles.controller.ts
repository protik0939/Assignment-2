import { Request, Response } from "express";
import { vehicleService } from "./vehicles.service";

const createVehicle = async (req: Request, res: Response) => {
  try {
    const {
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    } = req.body;

    if (
      !vehicle_name ||
      !type ||
      !registration_number ||
      daily_rent_price === undefined ||
      !availability_status
    ) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors:
          "All fields are required: vehicle_name, type, registration_number, daily_rent_price, availability_status",
      });
      return;
    }

    const vehicle = await vehicleService.createVehicle({
      vehicle_name,
      type,
      registration_number,
      daily_rent_price,
      availability_status,
    });

    res.status(201).json({
      success: true,
      message: "Vehicle created successfully",
      data: vehicle,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: "Failed to create vehicle",
      errors: error.message,
    });
  }
};

const getAllVehicles = async (req: Request, res: Response) => {
  try {
    const vehicles = await vehicleService.getAllVehicles();

    if (vehicles.length === 0) {
      res.status(200).json({
        success: true,
        message: "No vehicles found",
        data: [],
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Vehicles retrieved successfully",
      data: vehicles,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve vehicles",
      errors: error.message,
    });
  }
};

const getVehicleById = async (req: Request, res: Response) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId as string);

    if (isNaN(vehicleId)) {
      res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
        errors: "Vehicle ID must be a number",
      });
      return;
    }

    const vehicle = await vehicleService.getVehicleById(vehicleId);

    res.status(200).json({
      success: true,
      message: "Vehicle retrieved successfully",
      data: vehicle,
    });
  } catch (error: any) {
    if (error.message === "Vehicle not found") {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
        errors: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to retrieve vehicle",
      errors: error.message,
    });
  }
};

const updateVehicle = async (req: Request, res: Response) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId as string);

    if (isNaN(vehicleId)) {
      res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
        errors: "Vehicle ID must be a number",
      });
      return;
    }

    const vehicle = await vehicleService.updateVehicle(vehicleId, req.body);

    res.status(200).json({
      success: true,
      message: "Vehicle updated successfully",
      data: vehicle,
    });
  } catch (error: any) {
    if (error.message === "Vehicle not found") {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
        errors: error.message,
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: "Failed to update vehicle",
      errors: error.message,
    });
  }
};

const deleteVehicle = async (req: Request, res: Response) => {
  try {
    const vehicleId = parseInt(req.params.vehicleId as string);

    if (isNaN(vehicleId)) {
      res.status(400).json({
        success: false,
        message: "Invalid vehicle ID",
        errors: "Vehicle ID must be a number",
      });
      return;
    }

    await vehicleService.deleteVehicle(vehicleId);

    res.status(200).json({
      success: true,
      message: "Vehicle deleted successfully",
    });
  } catch (error: any) {
    if (error.message === "Vehicle not found") {
      res.status(404).json({
        success: false,
        message: "Vehicle not found",
        errors: error.message,
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: "Failed to delete vehicle",
      errors: error.message,
    });
  }
};

export const vehicleController = {
  createVehicle,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
};
