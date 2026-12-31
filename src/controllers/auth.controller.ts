
import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { loginSchema } from "../validators/auth.validator";

const authService = new AuthService();

export class AuthController {

    static login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validation = loginSchema.safeParse(req.body);

            if (!validation.success) {
                res.status(400).json({
                    success: false,
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors
                });
                return;
            }

            const result = await authService.login(validation.data, req.get("user-agent"), req.ip);

            res.status(200).json({
                success: true,
                message: "Login successful",
                data: result
            });

        } catch (error) {
            next(error);
        }
    };

    static logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await authService.logout(
                req.auth!.sessionId,
                req.auth!.userId
            );

            res.status(200).json({
                success: true,
                ...result
            });

        } catch (error) {
            next(error);
        }
    };

    static profile = async (req: Request, res: Response) => {
        return res.status(200).json({
            success: true,
            data: req.auth
        });
    };
}
