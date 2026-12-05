import { Router } from "express";
import { USER_ROLE } from "../../utils/role.type";
import auth from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

//-----------------//
//  BOOKING ROUTE  //
//-----------------//
router.post("/", auth(USER_ROLE.organizer, USER_ROLE.attendee), bookingController.bookEvent);
router.get("/", auth(USER_ROLE.organizer, USER_ROLE.attendee), bookingController.getAllBookings);
router.patch("/:id/cancel", auth(USER_ROLE.organizer, USER_ROLE.attendee), bookingController.cancelBooking);

export const bookingRouter = router;