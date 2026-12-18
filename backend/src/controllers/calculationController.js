const { calculateSGPA, calculateCGPA } = require("../services/calculationService");
const { gradePoints } = require("../utils/gradePoints");

// GET /api/grades
function getGrades(req, res) {
  res.status(200).json({
    status: "ok",
    scheme: "2019",
    gradePoints,
  });
}

// POST /api/calculate/sgpa
function handleCalculateSGPA(req, res) {
  try {
    const { subjects } = req.body;
    const sgpa = calculateSGPA(subjects);

    res.status(200).json({
      status: "ok",
      sgpa,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
}

// POST /api/calculate/cgpa
function handleCalculateCGPA(req, res) {
  try {
    const { semesters, isLateralEntry = false } = req.body;
    const cgpa = calculateCGPA(semesters, { isLateralEntry });

    res.status(200).json({
      status: "ok",
      cgpa,
      isLateralEntry,
    });
  } catch (error) {
    res.status(400).json({
      status: "error",
      message: error.message,
    });
  }
}

module.exports = {
  getGrades,
  handleCalculateSGPA,
  handleCalculateCGPA,
};