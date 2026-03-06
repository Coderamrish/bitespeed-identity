require("dotenv").config();
const app = require("./app");
const { runMigrations } = require("./db/migrate");
const PORT = parseInt(process.env.PORT || "3000", 10);
// Run DB migrations before accepting traffic
runMigrations();
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`POST http://localhost:${PORT}/identify`);
  console.log(`GET  http://localhost:${PORT}/health`);
});