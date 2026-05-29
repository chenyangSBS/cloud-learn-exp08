"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

// ── Generate Lesson Objectives ─────────────────────────────
type LessonObjectivesInput = {
  courseId: number;
  chapterTitle: string;
  lessonTitle: string;
  lessonContent: string;
  objectiveCount?: number;
};

export function useGenerateLessonObjectives() {
  return useMutation({
    mutationFn: async (input: LessonObjectivesInput) => {
      const { data, error } = await api.POST(
        "/api/ai/admin/lesson-objectives",
        { body: input },
      );
      if (error) throw new Error("Failed to generate lesson objectives");
      return data;
    },
  });
}

// ── Generate Chapter Summary ───────────────────────────────
type ChapterSummaryInput = {
  courseId: number;
  chapterTitle: string;
  chapterContent: string;
  summaryLength?: number;
};

export function useGenerateChapterSummary() {
  return useMutation({
    mutationFn: async (input: ChapterSummaryInput) => {
      const { data, error } = await api.POST(
        "/api/ai/admin/chapter-summary",
        { body: input },
      );
      if (error) throw new Error("Failed to generate chapter summary");
      return data;
    },
  });
}

// ── Polish Course Introduction ─────────────────────────────
type PolishCourseIntroInput = {
  courseId: number;
  draftIntroduction: string;
  targetAudience?: string;
  tone?: string;
};

export function usePolishCourseIntroduction() {
  return useMutation({
    mutationFn: async (input: PolishCourseIntroInput) => {
      const { data, error } = await api.POST(
        "/api/ai/admin/course-intro/polish",
        { body: input },
      );
      if (error) throw new Error("Failed to polish course introduction");
      return data;
    },
  });
}

// ── Generate FAQ Draft ─────────────────────────────────────
type FaqDraftInput = {
  courseId: number;
  audience: string;
  sourceMaterial: string;
  faqCount?: number;
};

export function useGenerateFaqDraft() {
  return useMutation({
    mutationFn: async (input: FaqDraftInput) => {
      const { data, error } = await api.POST("/api/ai/admin/faq-draft", {
        body: input,
      });
      if (error) throw new Error("Failed to generate FAQ draft");
      return data;
    },
  });
}
