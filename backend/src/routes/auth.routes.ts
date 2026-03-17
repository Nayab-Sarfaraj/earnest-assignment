import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import { validate } from "../middlewares/validate";
import { authMiddleware } from "../middlewares/authMiddleware";
import { authValidators } from "../validators/auth.validators";

const router = Router();
const controller = new AuthController();

router.post("/register", validate(authValidators.register), controller.register);
router.post("/login", validate(authValidators.login), controller.login);
router.post("/refresh", validate(authValidators.refresh), controller.refresh);
router.post("/logout", authMiddleware, validate(authValidators.logout), controller.logout);

export const authRoutes = router;

