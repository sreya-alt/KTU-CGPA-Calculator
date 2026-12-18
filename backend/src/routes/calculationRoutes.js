const express = require("express");
const {
  getGrades,
  handleCalculateSGPA,
  handleCalculateCGPA,
} = require("../controllers/calculationController");

const router = express.Router();

router.get("/grades", getGrades);
router.post("/calculate/sgpa", handleCalculateSGPA);
router.post("/calculate/cgpa", handleCalculateCGPA);

module.exports = router;