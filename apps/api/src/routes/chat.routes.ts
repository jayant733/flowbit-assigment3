import { Router } from "express";
import axios from "axios";

const router = Router();

const VANNA_API_BASE_URL = process.env.VANNA_API_BASE_URL || "http://localhost:8000";

router.post("/", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Missing query" });
    }

    const response = await axios.post(`${VANNA_API_BASE_URL}/query`, { query });

    res.json({
      generatedSQL: response.data.generatedSQL,
      result: response.data.result,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Vanna service failed" });
  }
});

export default router;