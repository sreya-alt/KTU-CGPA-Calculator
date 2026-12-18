
// KTU 2019 Scheme - Grade Point Mapping

const gradePoints = {
    S: 10,
    "A+": 9,
    A: 8.5,
    "B+": 8,
    B: 7.5,
    "C+": 7,
    C: 6.5,
    D: 6,
    P: 5.5,
    LP: 4,
    F: 0,
    FE: 0,
    I: 0
};

// Function to get grade point
function getGradePoint(grade) {

    if (typeof grade !== "string") {
    throw new Error("Grade must be a string");
}
    const normalizedGrade = grade.trim().toUpperCase();

    if (!Object.prototype.hasOwnProperty.call(gradePoints, normalizedGrade)) {
        throw new Error(`Invalid grade: ${grade}`);
    }

    return gradePoints[normalizedGrade];
}

module.exports = {
    gradePoints,
    getGradePoint
};
