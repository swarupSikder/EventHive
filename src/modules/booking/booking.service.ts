import { pool } from '../../config/db';
import { IBooking } from './booking.interface';

const bookEventIntoDB = async (payLoad: IBooking, attendee_id: number, total_price: number, available_seats: number, status: string) => {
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

    await pool.query(
        `UPDATE events SET
                available_seats = $1,
                updated_at = NOW()
            WHERE id = $2
            RETURNING *`,
        [
            available_seats,
            event_id
        ]
    );

    return result;
};

export const bookingService = {
    bookEventIntoDB
}