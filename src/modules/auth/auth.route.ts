import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../utils/role.type";
import { authController } from "./auth.controller";

const router = Router();

//--------------//
//  AUTH ROUTE  //
//--------------//
//-/api/v1/auth/
router.post("/signup", authController.signupUser);
router.post("/login", authController.loginUser);

export const authRoute = router;