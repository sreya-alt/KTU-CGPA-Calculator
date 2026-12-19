
const test = require("node:test");
const assert = require("node:assert/strict");

const {
    calculateSGPA,
    calculateCGPA
} = require("../services/calculationService");

// Test 1: SGPA calculation
test("Calculate SGPA correctly", () => {
    const subjects = [
        { credits: 4, grade: "S" },
        { credits: 3, grade: "A" }
    ];

    assert.equal(calculateSGPA(subjects), 9.36);
});

// Test 2: CGPA calculation
test("Calculate CGPA correctly", () => {
    const semesters = [
        {
            semester: 1,
            subjects: [
                { credits: 4, grade: "S" },
                { credits: 3, grade: "A" }
            ]
        },
        {
            semester: 2,
            subjects: [
                { credits: 4, grade: "B+" },
                { credits: 3, grade: "S" }
            ]
        }
    ];

    assert.equal(calculateCGPA(semesters), 9.11);
});

// Test 3: Failed subject
test("Include failed subject credits with zero grade points", () => {
    const subjects = [
        { credits: 4, grade: "S" },
        { credits: 3, grade: "F" }
    ];

    assert.equal(calculateSGPA(subjects), 5.71);
});

// Test 4: Invalid grade
test("Reject invalid grade", () => {
    assert.throws(
        () => calculateSGPA([{ credits: 4, grade: "X" }]),
        /Invalid grade/
    );
});

// Test 5: Negative credits
test("Reject negative credits", () => {
    assert.throws(
        () => calculateSGPA([{ credits: -4, grade: "S" }]),
        /Invalid credits/
    );
});

// Test 6: Empty subjects
test("Reject empty subjects", () => {
    assert.throws(
        () => calculateSGPA([]),
        /non-empty array/
    );
});

// Test 7: Lateral-entry CGPA
test("Exclude first two semesters for lateral-entry students", () => {
    const semesters = [
        {
            semester: 1,
            subjects: [{ credits: 4, grade: "S" }]
        },
        {
            semester: 2,
            subjects: [{ credits: 4, grade: "A" }]
        },
        {
            semester: 3,
            subjects: [{ credits: 4, grade: "B+" }]
        }
    ];

    assert.equal(
        calculateCGPA(semesters, { isLateralEntry: true }),
        8
    );
});

// Test 8: Non-credit subject
test("Ignore explicitly non-credit subjects", () => {
    const subjects = [
        { credits: 4, grade: "S" },
        {
            credits: 0,
            grade: "P",
            isCreditCourse: false
        }
    ];

    assert.equal(calculateSGPA(subjects), 10);
});


// Test 9: Reject invalid grade data type
test("Should reject non-string grades", () => {
    assert.throws(
        () => calculateSGPA([{ credits: 4, grade: 10 }]),
        /Grade must be a string/
    );
});

// Test 10: Reject duplicate semesters
test("Should reject duplicate semester numbers", () => {
    const semesters = [
        { semester: 1, sgpa: 8.5, credits: 22 },
        { semester: 1, sgpa: 9.0, credits: 24 }
    ];

    assert.throws(
        () => calculateCGPA(semesters),
        /Duplicate semester/
    );
});



test("CGPA using semester SGPA and credits", () => {
    const semesters = [
        { semester: 1, sgpa: 8.5, credits: 22 },
        { semester: 2, sgpa: 9.0, credits: 24 }
    ];

    assert.equal(calculateCGPA(semesters), 8.76);
});

test("CGPA using mixed input formats", () => {
    const semesters = [
        {
            semester: 1,
            sgpa: 8.5,
            credits: 22
        },
        {
            semester: 2,
            subjects: [
                { name: "Mathematics", credits: 4, grade: "S" },
                { name: "Physics", credits: 4, grade: "A" }
            ]
        }
    ];

    assert.equal(calculateCGPA(semesters), 8.70);
});

test("Reject duplicate semester numbers", () => {
    const semesters = [
        { semester: 1, sgpa: 8.5, credits: 22 },
        { semester: 1, sgpa: 9.0, credits: 24 }
    ];

    assert.throws(
        () => calculateCGPA(semesters),
        /Duplicate semester/
    );
});
