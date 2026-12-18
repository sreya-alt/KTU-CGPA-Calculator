const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

const calculationRoutes = require("./routes/calculationRoutes");
const semesterRoutes = require("./routes/semesterRoutes");

app.use("/api", calculationRoutes);
app.use("/api", semesterRoutes);

// Check route
app.get("/api/check", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "KTU CGPA Calculator API is running",
  });
});

// Database connection test route
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.status(200).json({
      status: "ok",
      database: "connected",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});