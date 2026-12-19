const express = require("express");
const {
  createSemester,
  getAllSemesters,
  getSemesterById,
  deleteSemester,
} = require("../controllers/semesterController");

const router = express.Router();

router.post("/semesters", createSemester);
router.get("/semesters", getAllSemesters);
router.get("/semesters/:id", getSemesterById);
router.delete("/semesters/:id", deleteSemester);

module.exports = router;
