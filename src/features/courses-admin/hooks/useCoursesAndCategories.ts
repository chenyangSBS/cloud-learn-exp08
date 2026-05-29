"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

// ── Query keys ──────────────────────────────────────────────
export const courseKeys = {
  all: ["courses"] as const,
  spec: (params: Record<string, unknown>) => ["courses", "spec", params] as const,
};

export const categoryKeys = {
  all: ["categories"] as const,
  tree: ["categories", "tree"] as const,
};

// ── Filters type ────────────────────────────────────────────
export type CourseFilters = {
  titleKeyword?: string;
  teacherKeyword?: string;
  published?: boolean;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  minLessonCount?: number;
  maxLessonCount?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: string;
};

// ── Hooks ───────────────────────────────────────────────────

/** Paginated spec-search for courses */
export function useCourseSpecSearch(filters: CourseFilters) {
  return useQuery({
    queryKey: courseKeys.spec(filters as Record<string, unknown>),
    queryFn: async () => {
      const { data, error } = await api.GET("/api/courses/spec", {
        params: { query: filters },
      });
      if (error) throw new Error("Failed to fetch courses");
      return data;
    },
    placeholderData: (prev) => prev,
  });
}

/** Category tree (for dropdowns) */
export function useCategoryTree() {
  return useQuery({
    queryKey: categoryKeys.tree,
    queryFn: async () => {
      const { data, error } = await api.GET("/api/categories/tree");
      if (error) throw new Error("Failed to fetch categories");
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Create a new course */
export function useCreateCourse() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (body: {
      title: string;
      teacher: string;
      summary?: string;
      price: number;
      lessonCount: number;
      categoryId: number;
      published?: boolean;
    }) => {
      const { data, error } = await api.POST("/api/courses", {
        body,
      });
      if (error) throw new Error("Failed to create course");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

/** Publish/unpublish a single course */
export function usePublishCourse() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseId,
      published,
    }: {
      courseId: number;
      published: boolean;
    }) => {
      const { data, error } = await api.PATCH(
        "/api/courses/{courseId}/publish",
        {
          params: {
            path: { courseId },
            query: { published },
          },
        },
      );
      if (error) throw new Error("Failed to update publish status");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}

/** Batch publish/unpublish courses */
export function useBatchPublish() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      courseIds,
      published,
    }: {
      courseIds: number[];
      published: boolean;
    }) => {
      const { data, error } = await api.PATCH("/api/courses/batch-publish", {
        body: { courseIds, published },
      });
      if (error) throw new Error("Failed to batch update");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: courseKeys.all });
    },
  });
}
