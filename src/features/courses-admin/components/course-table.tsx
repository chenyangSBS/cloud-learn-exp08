"use client";

import { useCallback, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { components } from "@/types/api";

type CourseResponse = components["schemas"]["CourseResponse"];

interface CourseTableProps {
  courses: CourseResponse[] | undefined;
  isLoading: boolean;
  selectedIds: Set<number>;
  onSelectionChange: (ids: Set<number>) => void;
  onPublish: (courseId: number, published: boolean) => void;
  onBatchPublish: (published: boolean) => void;
}

function RowSkeleton() {
  return (
    <TableRow>
      <TableCell><Skeleton className="h-4 w-4" /></TableCell>
      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
      <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
    </TableRow>
  );
}

function EmptyState() {
  return (
    <TableRow>
      <TableCell colSpan={7} className="h-48 text-center">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <svg
            className="h-10 w-10 opacity-40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
            />
          </svg>
          <p className="text-sm">No courses found</p>
          <p className="text-xs">Try adjusting your filters or create a new course.</p>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function CourseTable({
  courses,
  isLoading,
  selectedIds,
  onSelectionChange,
  onPublish,
  onBatchPublish,
}: CourseTableProps) {
  const records = useMemo(() => courses ?? [], [courses]);
  const allSelected =
    records.length > 0 && records.every((c) => c.id != null && selectedIds.has(c.id));

  const handleSelectAll = useCallback(() => {
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      const ids = new Set(records.filter((c) => c.id != null).map((c) => c.id!));
      onSelectionChange(ids);
    }
  }, [allSelected, records, onSelectionChange]);

  const handleSelectOne = useCallback(
    (id: number) => {
      const next = new Set(selectedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      onSelectionChange(next);
    },
    [selectedIds, onSelectionChange],
  );

  return (
    <div className="space-y-4">
      {/* Batch actions */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-4 py-2 text-sm animate-in fade-in slide-in-from-top-2">
          <span className="text-muted-foreground">
            {selectedIds.size} course{selectedIds.size > 1 ? "s" : ""} selected
          </span>
          <div className="ml-auto flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onBatchPublish(true)}
            >
              Publish all
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onBatchPublish(false)}
            >
              Unpublish all
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Lessons</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => <RowSkeleton key={i} />)
            ) : records.length === 0 ? (
              <EmptyState />
            ) : (
              records.map((course) => {
                const id = course.id!;
                const isPublished = course.published ?? false;
                return (
                  <TableRow key={id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(id)}
                        onCheckedChange={() => handleSelectOne(id)}
                        aria-label={`Select ${course.title}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium max-w-48 truncate">
                      {course.title}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {course.teacher}
                    </TableCell>
                    <TableCell>{course.categoryName ?? "—"}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {course.price != null ? `$${course.price.toFixed(2)}` : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {course.lessonCount ?? "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={isPublished ? "default" : "secondary"}>
                          {isPublished ? "Published" : "Draft"}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs"
                          onClick={() => onPublish(id, !isPublished)}
                        >
                          {isPublished ? "Unpublish" : "Publish"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
