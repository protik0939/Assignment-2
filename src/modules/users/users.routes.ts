import { Router } from "express";
import { userController } from "./users.controller";
import auth from "../../middleware/auth";

const router = Router();

router.get("/", auth("admin"), userController.getAllUsers);
router.delete("/:userId", auth("admin"), userController.deleteUser);

router.put("/:userId", auth("admin", "customer"), userController.updateUser);

export default router;
