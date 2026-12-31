
import { Router } from "express";

import { CategoryController } from "../controllers/category.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorizeAdmin } from "../middlewares/role.middleware";

const router = Router();

// All category routes require admin authentication.
router.use(authenticate, authorizeAdmin);

router.post("/", CategoryController.create);

router.get("/tree", CategoryController.getTree);

router.get("/", CategoryController.getAll);

router.get("/:id", CategoryController.getById);

router.patch("/:id", CategoryController.update);

router.delete("/:id", CategoryController.delete);

export default router;
