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



const updateEventIntoDB = async (
    payLoad: Partial<IEvent>,
    id: string,
    organizerId: number
) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Check whether the event exists and lock it
        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            const error = new Error("Event not found") as Error & {
                statusCode: number;
            };
            error.statusCode = 404;
            throw error;
        }

        const event = eventResult.rows[0];

        // 2. Check event ownership
        if (Number(event.organizer_id) !== Number(organizerId)) {
            const error = new Error(
                "You are not authorized to update this event"
            ) as Error & { statusCode: number };

            error.statusCode = 403;
            throw error;
        }

        // 3. Allowed fields
        const allowedFields = [
            "title",
            "description",
            "category",
            "date",
            "location",
            "total_seats",
            "price",
        ] as const;

        const payload = payLoad as Record<string, unknown>;

        // Reject unknown fields
        const invalidFields = Object.keys(payload).filter(
            key => !allowedFields.includes(key as typeof allowedFields[number])
        );

        if (invalidFields.length > 0) {
            const error = new Error(
                `Invalid fields: ${invalidFields.join(", ")}`
            ) as Error & { statusCode: number };

            error.statusCode = 400;
            throw error;
        }

        // 4. Check empty body
        const fields = allowedFields.filter(
            field => payload[field] !== undefined
        );

        if (fields.length === 0) {
            const error = new Error(
                "At least one field is required to update"
            ) as Error & { statusCode: number };

            error.statusCode = 400;
            throw error;
        }

        // 5. Basic validation
        for (const field of fields) {
            if (payload[field] === null) {
                const error = new Error(
                    `${field} cannot be null`
                ) as Error & { statusCode: number };

                error.statusCode = 400;
                throw error;
            }
        }

        // 6. Handle seat adjustment
        let availableSeats = event.available_seats;

        if (payload.total_seats !== undefined) {
            const newTotalSeats = payload.total_seats;

            if (
                typeof newTotalSeats !== "number" ||
                !Number.isInteger(newTotalSeats) ||
                newTotalSeats <= 0
            ) {
                const error = new Error(
                    "total_seats must be a positive integer"
                ) as Error & { statusCode: number };

                error.statusCode = 400;
                throw error;
            }

            // Count confirmed tickets
            const soldResult = await client.query(
                `
                SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'
                `,
                [id]
            );

            const sold = Number(soldResult.rows[0].sold);

            // Cannot reduce seats below sold tickets
            if (newTotalSeats < sold) {
                const error = new Error(
                    `Cannot reduce total seats below confirmed tickets (${sold})`
                ) as Error & { statusCode: number };

                error.statusCode = 400;
                throw error;
            }

            availableSeats = newTotalSeats - sold;
        }

        // 7. Build dynamic UPDATE query
        const values: unknown[] = [];
        const setClauses: string[] = [];

        fields.forEach((field) => {
            values.push(payload[field]);
            setClauses.push(
                `${field} = $${values.length}`
            );
        });

        // Update available seats only when total_seats is supplied
        if (payload.total_seats !== undefined) {
            values.push(availableSeats);
            setClauses.push(
                `available_seats = $${values.length}`
            );
        }

        // Automatically update timestamp
        setClauses.push("updated_at = NOW()");

        values.push(id);

        const updateQuery = `
            UPDATE events
            SET ${setClauses.join(", ")}
            WHERE id = $${values.length}
            RETURNING *
        `;

        const result = await client.query(updateQuery, values);

        await client.query("COMMIT");

        return result;

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;

    } finally {
        client.release();
    }
};




const deleteEventFromDB = async (id: string, organizerId: number) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Check event existence and lock the event
        const eventResult = await client.query(
            `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
            [id]
        );

        if (eventResult.rows.length === 0) {
            const error = new Error("Event not found") as Error & {
                statusCode: number;
            };
            error.statusCode = 404;
            throw error;
        }

        const event = eventResult.rows[0];

        // 2. Check ownership
        if (Number(event.organizer_id) !== Number(organizerId)) {
            const error = new Error(
                "You are not authorized to delete this event"
            ) as Error & { statusCode: number };

            error.statusCode = 403;
            throw error;
        }

        // 3. Check confirmed bookings
        const bookingResult = await client.query(
            `
            SELECT COUNT(*) AS total
            FROM bookings
            WHERE event_id = $1
            AND status = 'confirmed'
            `,
            [id]
        );

        const confirmedBookings = Number(bookingResult.rows[0].total);

        if (confirmedBookings > 0) {
            const error = new Error(
                "Cannot delete event because it has confirmed bookings"
            ) as Error & { statusCode: number };

            error.statusCode = 400;
            throw error;
        }

        // 4. Delete event
        // Cancelled bookings will be deleted through ON DELETE CASCADE
        await client.query(
            `DELETE FROM events WHERE id = $1`,
            [id]
        );

        await client.query("COMMIT");

        return true;

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;

    } finally {
        client.release();
    }
};


export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB
}