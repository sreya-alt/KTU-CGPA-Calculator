import type { Subject } from "../components/SubjectInputForm";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export async function calculateSGPA(
  subjects: Subject[]
): Promise<number> {
  const response = await fetch(
    `${API_URL}/calculate/sgpa`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subjects: subjects.map((subject) => ({
          name: subject.name.trim(),
          credits: subject.isCreditCourse
            ? Number(subject.credits)
            : 0,
          grade: subject.grade,
          isCreditCourse: subject.isCreditCourse,
        })),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok || data.status !== "ok") {
    throw new Error(
      data.message || "Failed to calculate SGPA."
    );
  }

  if (
    typeof data.sgpa !== "number" ||
    !Number.isFinite(data.sgpa) ||
    data.sgpa < 0 ||
    data.sgpa > 10
  ) {
    throw new Error("Invalid SGPA response from server.");
  }

  return data.sgpa;
}
export interface CGPASemester {
  semester: number;
  sgpa: number;
  credits: number;
}

export async function calculateCGPA(
  semesters: CGPASemester[],
  isLateralEntry: boolean = false
): Promise<number> {
  const response = await fetch(
    `${API_URL}/calculate/cgpa`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        semesters,
        isLateralEntry,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok || data.status !== "ok") {
    throw new Error(
      data.message || "Failed to calculate CGPA."
    );
  }

  if (
    typeof data.cgpa !== "number" ||
    !Number.isFinite(data.cgpa) ||
    data.cgpa < 0 ||
    data.cgpa > 10
  ) {
    throw new Error("Invalid CGPA response from server.");
  }

  return data.cgpa;
}
// ==========================================
// Semester Database API Integration
// ==========================================

export interface SavedSubject {
  id: number;
  semester_result_id: number;
  course_code: string | null;
  name: string;
  credits: number | string;
  grade: string;
  grade_point: number | string;
  is_credit_course: boolean;
}

export interface SavedSemester {
  id: number;
  semester: number;
  scheme: string;
  sgpa: number | string;
  total_credits: number | string;
  created_at: string;
}

export interface SavedSemesterDetails extends SavedSemester {
  subjects: SavedSubject[];
}

// Common API response handler
async function handleSemesterResponse<T>(
  response: Response
): Promise<T> {
  const result = await response.json();

  if (!response.ok || result.status !== "ok") {
    throw new Error(
      result.message || "Semester operation failed."
    );
  }

  return result.data as T;
}

// Save semester result
export async function saveSemester(
  semester: number,
  subjects: Subject[],
  scheme: string = "2019"
): Promise<SavedSemesterDetails> {
  const response = await fetch(`${API_URL}/semesters`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      semester,
      scheme,
      subjects: subjects.map((subject) => ({
        name: subject.name.trim(),
        credits: subject.isCreditCourse
          ? Number(subject.credits)
          : 0,
        grade: subject.isCreditCourse
          ? subject.grade
          : "",
        isCreditCourse: subject.isCreditCourse,
      })),
    }),
  });

  return handleSemesterResponse<SavedSemesterDetails>(
    response
  );
}

// Retrieve all saved semester results
export async function getAllSemesters(): Promise<
  SavedSemester[]
> {
  const response = await fetch(`${API_URL}/semesters`, {
    method: "GET",
    cache: "no-store",
  });

  return handleSemesterResponse<SavedSemester[]>(
    response
  );
}

// Retrieve a specific semester result
export async function getSemesterById(
  id: number
): Promise<SavedSemesterDetails> {
  const response = await fetch(
    `${API_URL}/semesters/${id}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  return handleSemesterResponse<SavedSemesterDetails>(
    response
  );
}

// Delete a saved semester result
export async function deleteSemester(
  id: number
): Promise<SavedSemester> {
  const response = await fetch(
    `${API_URL}/semesters/${id}`,
    {
      method: "DELETE",
    }
  );

  return handleSemesterResponse<SavedSemester>(
    response
  );
}