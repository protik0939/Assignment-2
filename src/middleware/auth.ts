import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";

const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({
          success: false,
          message: "You are not authorized!",
          errors: "No token provided",
        });
      }

      let token = authHeader;
      if (authHeader.startsWith("Bearer ")) {
        token = authHeader.substring(7);
      }

      const decoded = jwt.verify(
        token,
        config.jwtSecret as string
      ) as JwtPayload;

      console.log({ decoded });
      req.user = decoded as JwtPayload & {
        userId: number;
        email: string;
        role: string;
      };

      if (roles.length && !roles.includes(decoded.role as string)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden",
          errors: "You do not have permssion",
        });
      }

      next();
    } catch (err: any) {
      res.status(401).json({
        success: false,
        message: "Something Went wrong!",
        errors: err.message,
      });
    }
  };
};

export default auth;
