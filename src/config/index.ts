import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
  jwtSecret: process.env.JWT_SECRET,
  port: process.env.PORT || 5000,
  connectionString: process.env.CONNECTION_STRING,
};

export default config;
