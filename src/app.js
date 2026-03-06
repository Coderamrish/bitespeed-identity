const express = require("express");
const identifyRoutes = require("./routes/identifyRoutes");
const { errorHandler } = require("./middleware/errorHandler");
const app = express();
// Parse JSON request bodies
app.use(express.json());
// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
// Routes
app.use("/", identifyRoutes);
// Global error handler (must be last)
app.use(errorHandler);
module.exports = app;