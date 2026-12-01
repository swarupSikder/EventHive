import { Router } from "express";
import { eventController } from "./event.controller";

const router = Router();

//---------------//
//  EVENT ROUTE  //
//---------------//
router.post("/", eventController.createEvent);

export const eventRouter = router;