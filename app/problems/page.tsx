// app/problems/page.tsx
import QuestionFetcher from "../../components/QuestionFetcher";

export default function ProblemsPage() {
  return (
    <main className="min-h-screen py-8">
      <QuestionFetcher />
    </main>
  );
}