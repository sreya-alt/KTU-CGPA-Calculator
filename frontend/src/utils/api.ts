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