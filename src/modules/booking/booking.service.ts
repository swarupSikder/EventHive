import { pool } from "../../config/db";

const bookEventIntoDB = async (payLoad: any, attendee_id: number, total_price: number, status: string) => {
    const {
        event_id,
        tickets_booked
    } = payLoad;

    const result = await pool.query(
        `INSERT INTO bookings (
            event_id,
            attendee_id,
            tickets_booked,
            total_price,
            status
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
            event_id,
            attendee_id,
            tickets_booked,
            total_price,
            status
        ]
    );

    return result;
};

export const bookingService = {
    bookEventIntoDB
}