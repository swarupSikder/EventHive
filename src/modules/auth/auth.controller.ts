import { Request, Response } from "express";
import { userService } from "./auth.service";

const signupUser = async (req: Request, res: Response) => {
    try {
        const result = await userService.createUserIntoDB(req.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });

    } catch (err: unknown) {

        // Email already exists
        if (typeof err === "object" && err !== null && "code" in err && err.code === "23505") {
            res.status(409).json({
                success: false,
                message: "Email already registered",
            });
            return;
        }

        // Validation error
        if (err instanceof Error && "statusCode" in err && err.statusCode === 400) {
            res.status(400).json({
                success: false,
                message: err.message,
            });
            return;
        }

        // Other errors
        res.status(500).json({
            success: false,
            message: err instanceof Error ? err.message : "Internal Server Error",
        });
    }
};

export const userController = {
    signupUser
}