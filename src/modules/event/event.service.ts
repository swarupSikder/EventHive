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



const getEventFromDB = async (id: string) => {
    const result = await pool.query(
        `
        SELECT 
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.id = $1
        `,
        [id]
    );

    return result;
};


export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getEventFromDB
}