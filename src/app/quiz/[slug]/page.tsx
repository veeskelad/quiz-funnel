import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { QuizConfig } from "@/engine/types";
import { QuizEngine } from "@/engine/QuizEngine";

import burnoutConfig from "@/config/quizzes/burnout.json";
import breakupConfig from "@/config/quizzes/breakup.json";
import confidenceConfig from "@/config/quizzes/confidence.json";

const quizzes: Record<string, QuizConfig> = {
  burnout: burnoutConfig as QuizConfig,
  breakup: breakupConfig as QuizConfig,
  confidence: confidenceConfig as QuizConfig,
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = quizzes[slug];
  if (!config) return {};
  return {
    title: config.meta.title,
    description: config.meta.description,
  };
}

export function generateStaticParams() {
  return Object.keys(quizzes).map((slug) => ({ slug }));
}

export default async function QuizPage({ params }: PageProps) {
  const { slug } = await params;
  const config = quizzes[slug];
  if (!config) notFound();

  return <QuizEngine config={config} />;
}
