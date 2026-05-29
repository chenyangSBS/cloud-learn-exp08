"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { components } from "@/types/api";
import { Loader2 } from "lucide-react";

type CategoryResponse = components["schemas"]["CategoryResponse"];

// ── Zod schema ──────────────────────────────────────────────
const courseFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  teacher: z.string().min(1, "Teacher is required").max(50),
  summary: z.string().max(500).default(""),
  price: z.coerce.number("Invalid price").min(0, "Price must be non-negative"),
  lessonCount: z.coerce
    .number("Invalid lesson count")
    .int()
    .min(0, "Lesson count must be non-negative"),
  categoryId: z.coerce.number("Category is required"),
  published: z.boolean().default(false),
});

type CourseFormValues = z.output<typeof courseFormSchema>;
type CourseFormInput = z.input<typeof courseFormSchema>;

// ── Helpers ─────────────────────────────────────────────────
function flattenCategories(
  categories: CategoryResponse[],
  depth = 0,
): { id: number; name: string; depth: number }[] {
  const result: { id: number; name: string; depth: number }[] = [];
  for (const cat of categories) {
    if (cat.id != null) {
      result.push({ id: cat.id, name: cat.name ?? "", depth });
    }
    if (cat.children?.length) {
      result.push(...flattenCategories(cat.children, depth + 1));
    }
  }
  return result;
}

// ── Component ───────────────────────────────────────────────
interface CourseFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryResponse[] | undefined;
  categoriesLoading: boolean;
  onSubmit: (values: CourseFormValues) => void;
  isSubmitting: boolean;
}

export function CourseFormModal({
  open,
  onOpenChange,
  categories,
  categoriesLoading,
  onSubmit,
  isSubmitting,
}: CourseFormModalProps) {
  const form = useForm<CourseFormInput, unknown, CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      teacher: "",
      summary: "",
      price: 0,
      lessonCount: 0,
      categoryId: undefined,
      published: false,
    },
  });

  const flatCats = categories ? flattenCategories(categories) : [];

  function handleSubmit(values: CourseFormValues) {
    onSubmit(values);
    form.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Course</DialogTitle>
          <DialogDescription>
            Fill in the course details. Required fields are marked with an
            asterisk.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Advanced Spring Boot" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Teacher */}
            <FormField
              control={form.control}
              name="teacher"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teacher *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Summary */}
            <FormField
              control={form.control}
              name="summary"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Summary</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief course description..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Category + Price row */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <Select
                      disabled={categoriesLoading}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {flatCats.map((cat) => (
                          <SelectItem key={cat.id} value={String(cat.id)}>
                            <span className="inline-block pl-[var(--indent)]">
                              {"— ".repeat(Math.min(cat.depth, 3))}
                              {cat.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min={0} {...field} value={field.value as number | undefined} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Lesson count + Published row */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="lessonCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lesson Count</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} step={1} {...field} value={field.value as number | undefined} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="published"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Published</FormLabel>
                    <div className="flex h-10 items-center gap-2">
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <span className="text-sm text-muted-foreground">
                        {field.value ? "Visible to students" : "Draft mode"}
                      </span>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Create Course
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
