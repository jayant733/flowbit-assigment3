import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// routes
import statsRouter from "./routes/stats.routes";
import invoiceRouter from "./routes/invoice.routes"
import vendorRouter from "./routes/vendor.routes";
import chatRouter from "./routes/chat.routes"

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (_, res) => res.json({ status: "ok" }));

// Routes
app.use("/stats", statsRouter);
app.use("/invoices", invoiceRouter);
app.use("/vendors", vendorRouter);
app.use("/chat-with-data", chatRouter);

app.listen(PORT, () => console.log( `API running on port ${PORT}`));