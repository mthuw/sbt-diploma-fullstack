import { Router } from "express";
import {
  saveStudent,
  hashMetadata,
  getAllDiplomas,
  getStats,
  verifyDiploma,
  revokeDip,
} from "../controllers/diplomaController.js";

const diplomaRouter = Router();
diplomaRouter.post("/hash", hashMetadata);
diplomaRouter.post("/issue", saveStudent);
diplomaRouter.get("/", getAllDiplomas);
diplomaRouter.get("/stats", getStats);
diplomaRouter.get("/verify", verifyDiploma);
diplomaRouter.post("/:token_id/revoke", revokeDip);
export default diplomaRouter;
