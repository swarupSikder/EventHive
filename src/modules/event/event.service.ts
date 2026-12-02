import { pool } from "../../config/db";
import { IEvent } from "./event.interface";

const createEventIntoDB = async (payLoad: IEvent, organizerId: number) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payLoad;

    const result = await pool.query(
        `INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizerId
        ]
    );

    return result;
};


const getAllEventsFromDB = async (search?: string) => {
    let query = `
        SELECT * FROM events
    `;

    const values: string[] = [];

    if (search) {
        query += `
            WHERE title ILIKE $1 OR description ILIKE $1
        `;
        values.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);

    return result;
};

export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB
}