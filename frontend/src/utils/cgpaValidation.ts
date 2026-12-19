
export interface SemesterEntry {
  id: number;
  semester: number;
  sgpa: string;
  credits: string;
}

export interface SemesterErrors {
  semester?: string;
  sgpa?: string;
  credits?: string;
}

export interface CGPAValidationResult {
  isValid: boolean;
  semesterErrors: Record<number, SemesterErrors>;
  formError: string;
}

export function validateSemesters(
  semesters: SemesterEntry[],
  isLateralEntry: boolean = false
): CGPAValidationResult {
  const semesterErrors: Record<number, SemesterErrors> = {};
  const seenSemesters = new Set<number>();
  let formError = "";

  const minimumSemester = isLateralEntry ? 3 : 1;

  if (semesters.length === 0) {
    formError = "Add at least one semester.";
  }

  for (const entry of semesters) {
    const errors: SemesterErrors = {};

    if (
      !Number.isInteger(entry.semester) ||
      entry.semester < minimumSemester ||
      entry.semester > 8
    ) {
      errors.semester = "Please select a valid semester.";
    } else if (seenSemesters.has(entry.semester)) {
      errors.semester = "Duplicate semesters are not allowed.";
    }

    seenSemesters.add(entry.semester);

    const sgpa = Number(entry.sgpa);

    if (
      !entry.sgpa.trim() ||
      !Number.isFinite(sgpa) ||
      sgpa < 0 ||
      sgpa > 10
    ) {
      errors.sgpa = "Enter an SGPA between 0 and 10.";
    }

    const credits = Number(entry.credits);

    if (
      !entry.credits.trim() ||
      !Number.isInteger(credits) ||
      credits <= 0
    ) {
      errors.credits = "Enter valid positive whole-number credits.";
    }

    if (Object.keys(errors).length > 0) {
      semesterErrors[entry.id] = errors;
    }
  }

  return {
    isValid:
      Object.keys(semesterErrors).length === 0 &&
      formError === "",
    semesterErrors,
    formError,
  };
}
