
import { Request, Response } from "express";
import { eventService } from "./event.service";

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

export const eventController = {
    createEvent
};