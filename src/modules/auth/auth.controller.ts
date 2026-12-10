import { Request, Response } from "express";
import { authService } from "./auth.service";
import config from "../../config/env";

//-----------//
//  SIGN UP  //
//-----------//
const signupUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.createUserIntoDB(req.body);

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



//----------//
//  LOG IN  //
//----------//
const loginUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.loginUserIntoDB(req.body);
        const { refreshToken, ...responseData } = result;

        res.cookie("refreshToken", refreshToken, {
            secure: process.env.NODE_ENV === "production",
            httpOnly: true,
            sameSite: "lax",
            maxAge: config.expiry_time,
            path: "/",
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: responseData
        });

    } catch (err: unknown) {

        if (err instanceof Error && "statusCode" in err) {
            const statusCode = err.statusCode;

            if (statusCode === 400 || statusCode === 401) {
                res.status(statusCode).json({
                    success: false,
                    message: err.message
                });
                return;
            }
        }

        res.status(500).json({
            success: false,
            message: err instanceof Error
                ? err.message
                : "Internal Server Error"
        });
    }
};

export const authController = {
    signupUser,
    loginUser
}