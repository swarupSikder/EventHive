
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { Role } from "../utils/role.type";
import { pool } from "../config/db";
import config from "../config/env";

const auth = (...roles: Role[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            // 1. Check token
            const authHeader = req.headers.authorization;

            if (!authHeader) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access detected!!!"
                });
            }

            // Support both "Bearer TOKEN" and "TOKEN"
            const token = authHeader.startsWith("Bearer ")
                ? authHeader.split(" ")[1]
                : authHeader;

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access detected!!!"
                });
            }

            // 2. Verify token
            const decoded = jwt.verify(token, config.jwt_secret);

            if (
                typeof decoded === "string" ||
                !decoded.email ||
                !decoded.id ||
                !decoded.role
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token"
                });
            }

            // 3. Check user in database
            const user = await pool.query(
                `SELECT * FROM users WHERE email = $1`,
                [decoded.email]
            );

            if (user.rowCount === 0) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid token"
                });
            }

            // 4. Attach authenticated user
            req.user = {
                id: decoded.id as number,
                name: decoded.name as string,
                email: decoded.email as string,
                role: decoded.role as string
            };

            // 5. Check role
            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden: Insufficient permissions"
                });
            }

            next();

        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }
    };
};

export default auth;