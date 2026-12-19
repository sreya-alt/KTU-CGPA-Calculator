const pool = require("../config/db");
const { calculateSGPA } = require("../services/calculationService");
const { getGradePoint } = require("../utils/gradePoints");

// POST /api/semesters
async function createSemester(req, res) {
  const { semester, scheme = "2019", subjects } = req.body;

  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    return res.status(400).json({
      status: "error",
      message: "Semester must be an integer between 1 and 8",
    });
  }

  let sgpa;
  try {
    sgpa = calculateSGPA(subjects);
  } catch (error) {
    return res.status(400).json({
      status: "error",
      message: error.message,
    });
  }

  const totalCredits = subjects.reduce((sum, subject) => {
    if (subject.isCreditCourse === false) return sum;
    return sum + subject.credits;
  }, 0);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const semesterResult = await client.query(
      `INSERT INTO semester_results (semester, scheme, sgpa, total_credits)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [semester, scheme, sgpa, totalCredits]
    );

    const savedSemester = semesterResult.rows[0];
    const savedSubjects = [];

    for (const subject of subjects) {
      const isCreditCourse = subject.isCreditCourse !== false;
      const grade = subject.grade ? subject.grade.trim().toUpperCase() : "P";
      const gradePoint = isCreditCourse
        ? getGradePoint(grade)
        : subject.grade
        ? getGradePoint(grade)
        : 0;

      const subjectResult = await client.query(
        `INSERT INTO subjects
          (semester_result_id, course_code, name, credits, grade, grade_point, is_credit_course)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          savedSemester.id,
          subject.courseCode || null,
          subject.name || "Untitled Subject",
          subject.credits ?? 0,
          grade,
          gradePoint,
          isCreditCourse,
        ]
      );

      savedSubjects.push(subjectResult.rows[0]);
    }

    await client.query("COMMIT");

    res.status(201).json({
      status: "ok",
      data: {
        ...savedSemester,
        subjects: savedSubjects,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error saving semester:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to save semester result",
    });
  } finally {
    client.release();
  }
}

// GET /api/semesters
async function getAllSemesters(req, res) {
  try {
    const result = await pool.query(
      `SELECT * FROM semester_results
       ORDER BY semester ASC, created_at DESC`
    );

    res.status(200).json({
      status: "ok",
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching semesters:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch semester results",
    });
  }
}

// GET /api/semesters/:id
async function getSemesterById(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid semester result ID",
    });
  }

  try {
    const semesterResult = await pool.query(
      `SELECT * FROM semester_results WHERE id = $1`,
      [id]
    );

    if (semesterResult.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Semester result not found",
      });
    }

    const subjectsResult = await pool.query(
      `SELECT * FROM subjects WHERE semester_result_id = $1 ORDER BY id ASC`,
      [id]
    );

    res.status(200).json({
      status: "ok",
      data: {
        ...semesterResult.rows[0],
        subjects: subjectsResult.rows,
      },
    });
  } catch (error) {
    console.error("Error fetching semester:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to fetch semester result",
    });
  }
}

// DELETE /api/semesters/:id
async function deleteSemester(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      status: "error",
      message: "Invalid semester result ID",
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM semester_results WHERE id = $1 RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: "error",
        message: "Semester result not found",
      });
    }

    res.status(200).json({
      status: "ok",
      message: "Semester result deleted",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error deleting semester:", error.message);
    res.status(500).json({
      status: "error",
      message: "Failed to delete semester result",
    });
  }
}

module.exports = {
  createSemester,
  getAllSemesters,
  getSemesterById,
  deleteSemester,
};