import { Router } from "express";
import { TaskController } from "../controllers/task.controller";
import { authMiddleware } from "../middlewares/authMiddleware";
import { validate, validateParams, validateQuery } from "../middlewares/validate";
import { taskValidators } from "../validators/task.validators";

const router = Router();
const controller = new TaskController();

router.use(authMiddleware);

router.get("/", validateQuery(taskValidators.listQuery), controller.list);
router.post("/", validate(taskValidators.create), controller.create);
router.get("/:id", validateParams(taskValidators.idParam), controller.getById);
router.patch("/:id", validateParams(taskValidators.idParam), validate(taskValidators.update), controller.update);
router.delete("/:id", validateParams(taskValidators.idParam), controller.remove);
router.patch("/:id/toggle", validateParams(taskValidators.idParam), controller.toggle);

export const taskRoutes = router;

