"use client";

import { useState, useCallback, useMemo } from "react";
import { CourseTable } from "@/features/courses-admin/components/course-table";
import { CourseFormModal } from "@/features/courses-admin/components/course-form-modal";
import {
  useCourseSpecSearch,
  useCategoryTree,
  useCreateCourse,
  usePublishCourse,
  useBatchPublish,
} from "@/features/courses-admin/hooks/useCoursesAndCategories";
import type { CourseFilters } from "@/features/courses-admin/hooks/useCoursesAndCategories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, X } from "lucide-react";

const PAGE_SIZE = 10;

export default function AdminCoursesPage() {
  // ── Filters ─────────────────────────────────
  const [filters, setFilters] = useState<CourseFilters>({
    page: 0,
    size: PAGE_SIZE,
  });
  const [titleKeyword, setTitleKeyword] = useState("");
  const [teacherKeyword, setTeacherKeyword] = useState("");

  const mergedFilters = useMemo<CourseFilters>(
    () => ({
      ...filters,
      titleKeyword: titleKeyword || undefined,
      teacherKeyword: teacherKeyword || undefined,
    }),
    [filters, titleKeyword, teacherKeyword],
  );

  // ── Data ────────────────────────────────────
  const { data, isLoading } = useCourseSpecSearch(mergedFilters);
  const { data: catData, isLoading: catLoading } = useCategoryTree();
  const createMutation = useCreateCourse();
  const publishMutation = usePublishCourse();
  const batchPublishMutation = useBatchPublish();

  const courses = data?.data?.records ?? [];
  const totalPages = data?.data?.totalPages ?? 1;
  const currentPage = filters.page ?? 0;
  const categories = catData?.data ?? [];

  // ── Selection ───────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // ── Modal ───────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false);

  // ── Pagination ──────────────────────────────
  const goToPage = useCallback(
    (p: number) => setFilters((prev) => ({ ...prev, page: p })),
    [],
  );

  // ── Handlers ────────────────────────────────
  const handlePublish = useCallback(
    (courseId: number, published: boolean) => {
      publishMutation.mutate({ courseId, published });
    },
    [publishMutation],
  );

  const handleBatchPublish = useCallback(
    (published: boolean) => {
      const courseIds = Array.from(selectedIds);
      if (courseIds.length === 0) return;
      batchPublishMutation.mutate(
        { courseIds, published },
        { onSuccess: () => setSelectedIds(new Set()) },
      );
    },
    [selectedIds, batchPublishMutation],
  );

  const handleCreate = useCallback(
    (values: {
      title: string;
      teacher: string;
      summary: string;
      price: number;
      lessonCount: number;
      categoryId: number;
      published: boolean;
    }) => {
      createMutation.mutate(values, {
        onSuccess: () => setModalOpen(false),
      });
    },
    [createMutation],
  );

  const clearFilters = useCallback(() => {
    setTitleKeyword("");
    setTeacherKeyword("");
    setFilters({ page: 0, size: PAGE_SIZE });
  }, []);

  const hasActiveFilters = titleKeyword || teacherKeyword;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Course Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Create, search, and manage your course catalog.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Course
        </Button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-end gap-3 rounded-lg border bg-muted/20 p-4">
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Title
          </label>
          <Input
            placeholder="Search by title..."
            value={titleKeyword}
            onChange={(e) => {
              setTitleKeyword(e.target.value);
              setFilters((prev) => ({ ...prev, page: 0 }));
            }}
            className="h-9 max-w-xs"
          />
        </div>
        <div className="flex-1 space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Teacher
          </label>
          <Input
            placeholder="Search by teacher..."
            value={teacherKeyword}
            onChange={(e) => {
              setTeacherKeyword(e.target.value);
              setFilters((prev) => ({ ...prev, page: 0 }));
            }}
            className="h-9 max-w-xs"
          />
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-9"
          >
            <X className="mr-1 h-3.5 w-3.5" />
            Clear
          </Button>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {data?.data?.totalElements ?? 0} courses found
          </span>
        </div>
      </div>

      {/* Table */}
      <CourseTable
        courses={courses}
        isLoading={isLoading}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onPublish={handlePublish}
        onBatchPublish={handleBatchPublish}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 0}
            onClick={() => goToPage(currentPage - 1)}
          >
            Previous
          </Button>
          {Array.from({ length: totalPages }, (_, i) => (
            <Button
              key={i}
              variant={currentPage === i ? "default" : "outline"}
              size="sm"
              onClick={() => goToPage(i)}
              className="h-8 w-8"
            >
              {i + 1}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages - 1}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Create modal */}
      <CourseFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        categories={categories}
        categoriesLoading={catLoading}
        onSubmit={handleCreate}
        isSubmitting={createMutation.isPending}
      />
    </div>
  );
}
