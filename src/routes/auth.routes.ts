
import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { AuthController } from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    }
});

router.post("/login", loginLimiter, AuthController.login);

router.post("/logout", authenticate, AuthController.logout);

router.get("/profile", authenticate, AuthController.profile);

export default router;
