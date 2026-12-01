import { Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/role.type";

const router = Router();

//------------------//
//  USER SUB-ROUTE  //
//------------------//
//-/api/v1/users
router.post("/", auth(USER_ROLE.attendee, USER_ROLE.organizer), userController.signupUser);

export const userRoute = router;