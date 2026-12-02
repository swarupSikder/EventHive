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

export const eventRouter = router;