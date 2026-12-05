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


const getAllBookingsFromDB = async (attendee_id: number) => {
    return await pool.query(
        `SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY b.created_at DESC`,
        [attendee_id]
    );
};


const getSingleBookingFromDB = async (bookingID: string) => {
    return await pool.query(
        `SELECT
            b.*,
            e.date
         FROM bookings b
         JOIN events e ON b.event_id = e.id
         WHERE b.id = $1`,
        [bookingID]
    );
};



const cancelBookingFromDB = async (
    id: string,
    event_id: number,
    tickets_booked: number
) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Update booking status
        const bookingResult = await client.query(
            `UPDATE bookings
             SET status = $1,
                 updated_at = NOW()
             WHERE id = $2
             RETURNING *`,
            ["cancelled", id]
        );

        // Add cancelled tickets back to available seats
        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        await client.query("COMMIT");

        return bookingResult;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


export const bookingService = {
    bookEventIntoDB,
    getAllBookingsFromDB,
    getSingleBookingFromDB,
    cancelBookingFromDB
}