import express from "express";

import {
  createAgent,
  getAgents
} from "../controllers/adminController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));

router.post("/agents", createAgent);
router.get("/agents", getAgents);

export default router;