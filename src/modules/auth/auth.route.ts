import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/role.type";
import { userController } from "./auth.controller";

const router = Router();

//------------------//
//  USER SUB-ROUTE  //
//------------------//
//-/api/v1/auth/
router.post("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), userController.signupUser);

export const userRoute = router;