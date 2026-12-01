import { Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types/role.type";

const router = Router();

//------------------//
//  USER SUB-ROUTE  //
//------------------//
//-/api/v1/users
router.post("/", auth(USER_ROLE.admin, USER_ROLE.agent, USER_ROLE.user), userController.createUser);
router.get("/", auth(USER_ROLE.admin, USER_ROLE.agent, USER_ROLE.user), userController.showAllUser);
router.get("/:id", auth(USER_ROLE.admin, USER_ROLE.agent, USER_ROLE.user), userController.showSingleUser);
router.put("/:id", auth(USER_ROLE.admin, USER_ROLE.user), userController.updateSingleUser);
router.delete("/:id", auth(USER_ROLE.admin, USER_ROLE.user), userController.deleteSingleUser);

export const userRoute = router;