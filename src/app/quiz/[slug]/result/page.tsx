"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

interface SessionData {
  session: {
    id: string;
    quiz_slug: string;
    status: string;
    started_at: string;
    completed_at: string | null;
  };
  answers: Array<{
    step_id: string;
    step_type: string;
    answer_value: unknown;
  }>;
}

export default function ResultPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const [data, setData] = useState<SessionData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionId = searchParams.get("s");

    if (!sessionId) {
      setError("Missing session data");
      setLoading(false);
      return;
    }

    fetch(`/api/quiz/result/${sessionId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load results");
        return res.json();
      })
      .then((d: SessionData) => {
        window.history.replaceState({}, "", `/quiz/${params.slug}/result`);
        setData(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [searchParams, params.slug]);

  if (loading) {
    return (
      <div className="quiz-shell min-h-dvh flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-gradient-start border-t-transparent animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-shell min-h-dvh flex flex-col items-center justify-center text-center gap-4 py-12">
        <p className="text-text-secondary">{error}</p>
        <a
          href={`/quiz/${params.slug}`}
          className="text-accent text-sm hover:underline"
        >
          Start quiz again
        </a>
      </div>
    );
  }

  return (
    <div className="quiz-shell min-h-dvh flex flex-col items-center justify-center text-center gap-6 py-12">
      <div className="w-16 h-16 rounded-full gradient-fill flex items-center justify-center">
        <svg
          className="w-8 h-8 text-white"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-2xl font-bold">Your plan is ready</h1>

      <p className="text-text-secondary max-w-sm">
        We&apos;ve created your personalized {params.slug} management plan.
        Check your inbox for next steps.
      </p>

      {data && (
        <div className="mt-4 text-xs text-text-secondary space-y-1">
          <p>Questions answered: {data.answers.length}</p>
          {data.session.completed_at && (
            <p>Completed: {new Date(data.session.completed_at).toLocaleDateString()}</p>
          )}
        </div>
      )}
    </div>
  );
}
