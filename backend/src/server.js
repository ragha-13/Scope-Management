import express from "express";
import cors from "cors";
import axios from "axios";

const app = express();
app.use(express.json());
app.use(cors());

app.post("/breakdown", async (req, res) => {
  try {
    const { prompt } = req.body;
    const response = await axios.post("http://127.0.0.1:8001/agent", { prompt });

    // Extract AI output and ensure valid JSON
    let data = response.data.output;
    if (typeof data === "string") {
      try {
        data = JSON.parse(data);
      } catch (err) {
        console.error("Agent returned non-JSON output");
      }
    }

    res.json(data);
  } catch (error) {
    console.error("Breakdown failed:", error.message);
    res.status(500).json({ error: "Breakdown failed", details: error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Node backend running on port ${PORT}`));
