
import { Request, Response } from "express";
import { eventService } from "./event.service";
import { IEvent } from "./event.interface";

//--------------------//
//  CREATE NEW EVENT  //
//--------------------//
const createEvent = async (req: Request, res: Response) => {
    try {
        // 1. Authentication check
        const organizerId = req.user?.id;

        if (!organizerId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid or missing token"
            });
            return;
        }

        // 2. Authorization check
        if (req.user?.role !== "organizer") {
            res.status(403).json({
                success: false,
                message: "Forbidden: Only organizers can create events"
            });
            return;
        }

        // 3. Extract event information
        const {
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price
        } = req.body;

        // 4. Validation
        if (
            typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof category !== "string" || !category.trim() ||
            typeof location !== "string" || !location.trim() ||
            typeof date !== "string" ||
            !Number.isInteger(total_seats) ||
            total_seats <= 0 ||
            typeof price !== "number" ||
            !Number.isFinite(price) ||
            price < 0 ||
            isNaN(Date.parse(date))
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid event information"
            });
            return;
        }

        // 5. Create event
        const result = await eventService.createEventIntoDB(
            req.body,
            organizerId
        );

        res.status(201).json({
            success: true,
            message: "Event created successfully",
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


//-------------------//
//  SHOW ALL EVENTS  //
//-------------------//
const getAllEvents = async (req: Request, res: Response) => {
    try {
        const search = req.query.search as string | undefined;

        const result = await eventService.getAllEventsFromDB(search);

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result.rows,
        });

    } catch (err: unknown) {
        const errorMessage = err instanceof Error
            ? err.message
            : "Something went wrong";

        res.status(500).json({
            success: false,
            message: errorMessage,
        });
    }
};


//--------------------//
//  SHOW EVENT by ID  //
//--------------------//
const getEventById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!/^\d+$/.test(id as string)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }

        const result = await eventService.getEventFromDB(id as string);

        // Check if event exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result.rows[0],
        });

    } catch (err: unknown) {
        const errorMessage = err instanceof Error
            ? err.message
            : "Something went wrong";

        res.status(500).json({
            success: false,
            message: errorMessage,
        });
    }
};


//----------------------//
//  UPDATE EVENT by ID  //
//----------------------//

const updateEventById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!/^\d+$/.test(id as string)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }

        // Authentication check
        const organizerId = req.user?.id;

        if (!organizerId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid or missing token"
            });
            return;
        }

        const result = await eventService.updateEventIntoDB(
            req.body,
            id as string,
            organizerId
        );

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result.rows[0],
        });

    } catch (err: unknown) {
        const error = err as Error & { statusCode?: number };

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Something went wrong",
        });
    }
};



//----------------------//
//  DELETE EVENT by ID  //
//----------------------//
const deleteEventById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!/^\d+$/.test(id as string)) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID",
            });
        }

        // Authentication check
        const organizerId = req.user?.id;

        if (!organizerId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid or missing token"
            });
            return;
        }

        await eventService.deleteEventFromDB(
            id as string,
            organizerId
        );

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null,
        });

    } catch (err: unknown) {
        const error = err as Error & { statusCode?: number };

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Something went wrong",
        });
    }
};



export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEventById,
    deleteEventById
};