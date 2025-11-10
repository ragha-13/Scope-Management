// src/controllers/apiRoutes.js
import express from "express";
import { handleAgentCall, handleBreakdown } from "./agentController.js";

const router = express.Router();

// Quick agent raw call (returns whatever agent prints)
router.post("/agent", handleAgentCall);

// Breakdown endpoint: sends a stricter prompt expecting JSON array response
router.post("/breakdown", handleBreakdown);

export default router;
