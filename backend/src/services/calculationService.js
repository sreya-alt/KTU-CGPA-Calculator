
const { getGradePoint } = require("../utils/gradePoints");

// Calculate total credits and weighted grade points from individual subjects
function calculateTotals(subjects) {
    if (!Array.isArray(subjects) || subjects.length === 0) {
        throw new Error("Subjects must be a non-empty array");
    }

    let totalCredits = 0;
    let totalWeightedPoints = 0;

    for (const subject of subjects) {
        if (
            !subject ||
            typeof subject !== "object" ||
            Array.isArray(subject)
        ) {
            throw new Error("Each subject must be a valid object");
        }

        // Skip non-credit courses
        if (subject.isCreditCourse === false) {
            continue;
        }

        const credits = subject.credits;

        if (
            typeof credits !== "number" ||
            !Number.isFinite(credits) ||
            credits <= 0
        ) {
            throw new Error(
                `Invalid credits for subject: ${subject.name || "Unknown"}`
            );
        }

        const gradePoint = getGradePoint(subject.grade);

        totalCredits += credits;
        totalWeightedPoints += credits * gradePoint;
    }

    if (totalCredits === 0) {
        throw new Error("No credit-bearing subjects available");
    }

    return {
        totalCredits,
        totalWeightedPoints
    };
}


// Calculate SGPA from individual subject grades
function calculateSGPA(subjects) {
    const totals = calculateTotals(subjects);

    const sgpa =
        totals.totalWeightedPoints / totals.totalCredits;

    return Number(sgpa.toFixed(2));
}


// Calculate CGPA using subject-based or semester-based data
function calculateCGPA(semesters, options = {}) {
    if (!Array.isArray(semesters) || semesters.length === 0) {
        throw new Error("Semesters must be a non-empty array");
    }

    if (
        !options ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw new Error("Options must be a valid object");
    }

    const { isLateralEntry = false } = options;

    if (typeof isLateralEntry !== "boolean") {
        throw new Error("isLateralEntry must be a boolean");
    }

    let totalCredits = 0;
    let totalWeightedPoints = 0;

    const seenSemesters = new Set();

    for (const semester of semesters) {
        if (
            !semester ||
            typeof semester !== "object" ||
            Array.isArray(semester)
        ) {
            throw new Error("Each semester must be a valid object");
        }

        // Validate semester number
        if (
            !Number.isInteger(semester.semester) ||
            semester.semester < 1 ||
            semester.semester > 8
        ) {
            throw new Error("Invalid semester number");
        }

        // Prevent duplicate semesters
        if (seenSemesters.has(semester.semester)) {
            throw new Error(
                `Duplicate semester: ${semester.semester}`
            );
        }

        seenSemesters.add(semester.semester);

        // Exclude semesters 1 and 2 for lateral-entry students
        if (
            isLateralEntry &&
            (semester.semester === 1 || semester.semester === 2)
        ) {
            continue;
        }

        let totals;

        // FORMAT A: Individual subjects
        if (Array.isArray(semester.subjects)) {
            totals = calculateTotals(semester.subjects);
        }

        // FORMAT B: Semester SGPA and total credits
        else if (
            typeof semester.sgpa === "number" &&
            Number.isFinite(semester.sgpa) &&
            semester.sgpa >= 0 &&
            semester.sgpa <= 10 &&
            typeof semester.credits === "number" &&
            Number.isFinite(semester.credits) &&
            semester.credits > 0
        ) {
            totals = {
                totalCredits: semester.credits,
                totalWeightedPoints:
                    semester.sgpa * semester.credits
            };
        }

        // Invalid semester data
        else {
            throw new Error(
                `Semester ${semester.semester} must contain valid subjects or SGPA and credits`
            );
        }

        totalCredits += totals.totalCredits;
        totalWeightedPoints += totals.totalWeightedPoints;
    }

    if (totalCredits === 0) {
        throw new Error(
            "No eligible credits available for CGPA calculation"
        );
    }

    const cgpa = totalWeightedPoints / totalCredits;

    return Number(cgpa.toFixed(2));
}


// Export calculation functions
module.exports = {
    calculateSGPA,
    calculateCGPA
};
