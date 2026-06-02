import { Router } from "express";
import {
  issueDiploma,
  getAllDiplomas,
  getDiplomaById,
  verifyDiploma,
  revokeDiploma,
  deleteDiploma,
} from "../controllers/diplomaController.js";

const diplomaRouter = Router();

// Public verification — no auth required (employer portal)
diplomaRouter.get("/verify/:query", verifyDiploma);

// Authenticated university-admin routes
diplomaRouter.post("/issue", issueDiploma);
diplomaRouter.get("/", getAllDiplomas);
diplomaRouter.get("/:id", getDiplomaById);
diplomaRouter.patch("/:tokenId/revoke", revokeDiploma);
diplomaRouter.delete("/:id", deleteDiploma);

export default diplomaRouter;
