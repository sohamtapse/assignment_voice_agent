import express from "express";
import cors from "cors";
import agentRoutes from "./routes/agent.routes.js";
import bookingRoutes from "./routes/booking.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/agent", agentRoutes);
app.use("/bookings", bookingRoutes);

export default app;
