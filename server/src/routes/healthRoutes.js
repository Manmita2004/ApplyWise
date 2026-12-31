import { Router } from "express";

const healthRoutes = Router();

healthRoutes.get("/", (req, res) => {
  res.json({ status: "ok" });
});

export default healthRoutes;
