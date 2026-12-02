import { Router } from "express";
import { eventController } from "./event.controller";
import auth from '../../middleware/auth.middleware';
import { USER_ROLE } from "../../utils/role.type";

const router = Router();

//---------------//
//  EVENT ROUTE  //
//---------------//
router.post("/", auth(USER_ROLE.organizer), eventController.createEvent);
router.get("/", auth(USER_ROLE.organizer, USER_ROLE.attendee), eventController.getAllEvents);
router.get("/:id", auth(USER_ROLE.organizer, USER_ROLE.attendee), eventController.getEventById);
router.patch("/:id", auth(USER_ROLE.organizer), eventController.updateEventById);
router.delete("/:id", auth(USER_ROLE.organizer), eventController.deleteEventById);

export const eventRouter = router;