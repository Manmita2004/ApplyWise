import { Router } from "express";
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from "../controllers/applicationController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const applicationRoutes = Router();

applicationRoutes.use(requireAuth);
applicationRoutes.get("/", listApplications);
applicationRoutes.post("/", createApplication);
applicationRoutes.get("/:id", getApplication);
applicationRoutes.patch("/:id", updateApplication);
applicationRoutes.delete("/:id", deleteApplication);

export default applicationRoutes;
