
const { getGradePoint } = require("../utils/gradePoints");

// Helper function to calculate total credits and weighted points

function calculateTotals(subjects) {

    if (!Array.isArray(subjects) || subjects.length === 0) {
        throw new Error("Subjects must be a non-empty array");
    }

    let totalCredits = 0;
    let totalWeightedPoints = 0;

    for (const subject of subjects) {

        if (!subject || typeof subject !== "object" || Array.isArray(subject)) {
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
            throw new Error(`Invalid credits for subject: ${subject.name || "Unknown"}`);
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



// Function to calculate SGPA
function calculateSGPA(subjects) {

    const totals = calculateTotals(subjects);

    const sgpa = totals.totalWeightedPoints / totals.totalCredits;

    return Number(sgpa.toFixed(2));
}


// Function to calculate CGPA

function calculateCGPA(semesters, options = {}) {

    if (!Array.isArray(semesters) || semesters.length === 0) {
        throw new Error("Semesters must be a non-empty array");
    }

    const { isLateralEntry = false } = options;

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

        if (
    !Number.isInteger(semester.semester) ||
    semester.semester < 1 ||
    semester.semester > 8
) {
    throw new Error("Invalid semester number");
}

if (seenSemesters.has(semester.semester)) {
    throw new Error("Duplicate semester number");
}

seenSemesters.add(semester.semester);

        // Lateral-entry students exclude semesters 1 and 2
        if (
            isLateralEntry &&
            (semester.semester === 1 || semester.semester === 2)
        ) {
            continue;
        }

        const totals = calculateTotals(semester.subjects);

        totalCredits += totals.totalCredits;
        totalWeightedPoints += totals.totalWeightedPoints;
    }

    if (totalCredits === 0) {
        throw new Error("No eligible credits available for CGPA calculation");
    }

    const cgpa = totalWeightedPoints / totalCredits;

    return Number(cgpa.toFixed(2));
}



module.exports = {
    calculateSGPA,
    calculateCGPA
};
