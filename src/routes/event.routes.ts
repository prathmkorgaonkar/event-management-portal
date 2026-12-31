
import { Router } from "express";
import { EventController } from "../controllers/event.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorizeAdmin } from "../middlewares/role.middleware";
import { uploadEventPhotos } from "../middlewares/upload.middleware";

const router = Router();

// PUBLIC ROUTES
router.get("/", EventController.getPublishedEvents);

// ADMIN ROUTES - Register before /:id
router.get("/admin", authenticate, authorizeAdmin, EventController.getAdminEvents);

router.get("/admin/:id", authenticate, authorizeAdmin, EventController.getAdminEventById);

router.post("/", authenticate, authorizeAdmin, uploadEventPhotos, EventController.create);

router.delete("/:id/permanent", authenticate, authorizeAdmin, EventController.permanentlyDelete);

router.delete("/:id", authenticate, authorizeAdmin, EventController.softDelete);

// PUBLIC EVENT DETAILS - Keep this after /admin routes
router.get("/:id", EventController.getPublicEventById);

export default router;
