import { Router } from "express";
import { USER_ROLE } from "../../utils/role.type";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

//-----------------//
//  BOOKING ROUTE  //
//-----------------//
router.post("/", auth(USER_ROLE.organizer, USER_ROLE.attendee), bookingController.bookEvent);

export const bookingRouter = router;