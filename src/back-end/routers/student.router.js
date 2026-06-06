import { Router } from "express";
import { viewDip } from "../controllers/studentController.js";

const studentRouter = Router();
studentRouter.get("/:student_wallet_address", viewDip);

export default studentRouter;
