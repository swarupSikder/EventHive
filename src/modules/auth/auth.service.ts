import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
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

export const userService = {
    createUserIntoDB
}