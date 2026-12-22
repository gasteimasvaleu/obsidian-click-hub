/** Some game texts in the database spell "quizz"; show "quiz" (the plural "quizzes" is right and stays). */
export const fixQuiz = (text: string | null | undefined): string => (text ?? "").replace(/\b(quiz)z\b/gi, "$1");
