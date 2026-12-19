
import { GRADES } from "../components/SubjectInputForm";
import type { Subject } from "../components/SubjectInputForm";

export interface SubjectErrors {
  name?: string;
  credits?: string;
  grade?: string;
}

export interface ValidationResult {
  isValid: boolean;
  subjectErrors: Record<number, SubjectErrors>;
  formError: string;
}

export function validateSubjects(
  subjects: Subject[]
): ValidationResult {
  const subjectErrors: Record<number, SubjectErrors> = {};

  let formError = "";

  subjects.forEach((subject) => {
    const errors: SubjectErrors = {};

    // Validate subject name
    if (!subject.name.trim()) {
      errors.name = "Please enter the subject name.";
    }

    // Validate credit-bearing subjects
    if (subject.isCreditCourse) {
      const credits = Number(subject.credits);

      if (
        !subject.credits.trim() ||
        !Number.isFinite(credits) ||
        credits <= 0
      ) {
        errors.credits = "Please enter valid positive credits.";
      }

      if (!GRADES.some((grade) => grade === subject.grade)) {
        errors.grade = "Please select a valid grade.";
      }
    }

    if (Object.keys(errors).length > 0) {
      subjectErrors[subject.id] = errors;
    }
  });

  // At least one credit-bearing subject is required
  if (!subjects.some((subject) => subject.isCreditCourse)) {
    formError = "Add at least one credit-bearing subject.";
  }

  return {
    isValid:
      Object.keys(subjectErrors).length === 0 &&
      formError === "",
    subjectErrors,
    formError,
  };
}
