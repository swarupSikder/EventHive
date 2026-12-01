import { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {
    try {
        const organizerId = req.user?.id;
        console.log(req.user);

        if (!organizerId) {
            res.status(401).json({
                success: false,
                message: "Unauthorized: Invalid or missing token"
            });
            return;
        }

        const {
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price
        } = req.body;

        // Validation
        if (
            !title ||
            !description ||
            !category ||
            !date ||
            !location ||
            total_seats === undefined ||
            price === undefined ||
            !Number.isInteger(Number(total_seats)) ||
            Number(total_seats) <= 0 ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            isNaN(Date.parse(date))
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid event information"
            });
            return;
        }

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
}