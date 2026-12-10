import { Request, Response } from "express";
import { eventService } from "../event/event.service";
import { bookingService } from "./booking.service";

//-----------------//
//  BOOK AN EVENT  //
//-----------------//
const bookEvent = async (req: Request, res: Response) => {
    try {
        // get ID from Request Body
        const eventID = req.body?.event_id;

        // Check the event_ID exists or not
        const eventInfo = await eventService.getEventFromDB(eventID as string);

        // Check if event exists
        if (eventInfo.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        // If the event's organizer_id equals req.user.id, return 403 Forbidden (organizers cannot book their own events)
        if (eventInfo.rows[0].organizer_id === req.user?.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden",
            });
        }

        // If the event date has already passed, return 400 Bad Request.
        if (eventInfo.rows[0].date < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Bad Request",
            });
        }

        // Check if available_seats >= tickets_booked. If insufficient, return 400 Bad Request (Sold Out / Insufficient seats).
        if (eventInfo.rows[0].available_seats < req.body.tickets_booked) {
            return res.status(400).json({
                success: false,
                message: "Bad Request (Sold Out / Insufficient seats)",
            });
        }

        // Calculate total_price = event.price * tickets_booked
        const total_price = eventInfo.rows[0].price * req.body.tickets_booked;


        // Decrement available_seats on the event and insert the booking record with status confirmed
        const available_seats = eventInfo.rows[0].available_seats - req.body.tickets_booked;

        // Book an Event
        const result = await bookingService.bookEventIntoDB(
            req.body,
            req.user?.id as number,
            total_price,
            available_seats,
            "confirmed"
        );

        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0]
        });

    } catch (error: unknown) {
        res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Internal Server Error"
        });
    }
};


//---------------------//
//  GET USER BOOKINGS  //
//---------------------//
const getAllBookings = async (req: Request, res: Response) => {
    try {
        // Get User ID from Request
        const userID = req.user?.id;

        // Show All Bookings of Logged-in User
        const result = await bookingService.getAllBookingsFromDB(userID as number);

        if (result.rowCount === 0) {
            return res.status(200).json({
                success: true,
                message: "Bookings retrieved successfully",
                data: []
            });
        }

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows
        });

    } catch (error: unknown) {
        res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Internal Server Error"
        });
    }
};


//------------------//
//  CANCEL BOOKING  //
//------------------//

const cancelBooking = async (req: Request, res: Response) => {
    try {
        const userID = req.user?.id;
        const bookingID = req.params.id as string;

        // Check authentication
        if (!userID) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            });
        }

        // Validate booking ID
        if (!/^\d+$/.test(bookingID)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        // Find booking (without attendee_id filter)
        const booking = await bookingService.getSingleBookingFromDB(
            bookingID
        );

        // Check booking exists
        if (booking.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const existingBooking = booking.rows[0];

        // Check booking ownership
        if (Number(existingBooking.attendee_id) !== Number(userID)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden"
            });
        }

        // Check booking status
        if (existingBooking.status === "cancelled") {
            return res.status(409).json({
                success: false,
                message: "Booking already cancelled"
            });
        }

        // Check event date
        if (new Date(existingBooking.date).getTime() <= Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Cannot cancel booking after event has started"
            });
        }

        // Cancel booking
        const result = await bookingService.cancelBookingFromDB(
            bookingID,
            existingBooking.event_id,
            existingBooking.tickets_booked
        );

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result.rows[0]
        });

    } catch (error: unknown) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Internal Server Error"
        });
    }
};


export const bookingController = {
    bookEvent,
    getAllBookings,
    cancelBooking
}