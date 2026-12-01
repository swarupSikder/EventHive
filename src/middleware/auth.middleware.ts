import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Role } from '../utils/role.type';
import { pool } from "../config/db";
import config from "../config/env";

const auth = (...roles: Role[]) => {
    //console.log(roles);

    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            //console.log(req.headers.authorization);
            //1-> Check if the token exists
            const token = req.headers.authorization;
            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access detected!!!"
                });
            }

            //2-> Check validity of the token
            const decode = jwt.verify(token as string, config.jwt_secret) as JwtPayload;
            // console.log(decode);
            const user = await pool.query(
                `SELECT * FROM users WHERE email=$1;
        `, [decode.email]
            );
            if (user.rowCount === 0) {
                return res.status(404).json({
                    success: false,
                    message: "User Not Found!!!"
                });
            }

            if (!user.rows[0].is_active) {
                return res.status(403).json({
                    success: false,
                    message: "Forbidden!!!"
                });
            }



            //3-> Check Role
            if (roles.length && !roles.includes(user.rows[0].role)) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized access detected!!!"
                });
            }

            req.user = decode;
            //console.log(req);

            next();
        } catch (error) {
            next(error);
        }
    }
}

export default auth;