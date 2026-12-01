import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../../config/env";
import { IUser } from "../../utils/user.interface";

const createUserIntoDB = async (payLoad: IUser) => {
    const { name, email, password, role } = payLoad;

    const hashPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role)
                    values ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *;
        `, [name, email, hashPassword, role]
    );

    delete result.rows[0].password;
    return result;
}


const loginUserIntoDB = async (payLoad: {
    email: string;
    password: string;
}) => {
    const { email, password } = payLoad;

    // Validation
    if (!email || !password) {
        const error = new Error("Email and password are required");
        Object.assign(error, { statusCode: 400 });
        throw error;
    }

    const user = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    // Invalid email
    if (user.rowCount === 0) {
        const error = new Error("Invalid email or password");
        Object.assign(error, { statusCode: 401 });
        throw error;
    }

    // Invalid password
    const checkPassword = await bcrypt.compare(
        password,
        user.rows[0].password
    );

    if (!checkPassword) {
        const error = new Error("Invalid email or password");
        Object.assign(error, { statusCode: 401 });
        throw error;
    }

    const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    };

    const accessToken = jwt.sign(
        jwtPayload,
        config.jwt_secret,
        { expiresIn: "1h" }
    );

    const refreshToken = jwt.sign(
        jwtPayload,
        config.refresh_secret,
        { expiresIn: "10d" }
    );

    return {
        token: accessToken,
        refreshToken,
        user: jwtPayload
    };
};


export const authService = {
    createUserIntoDB,
    loginUserIntoDB
}