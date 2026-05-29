"use client";

import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  useGenerateLessonObjectives,
  useGenerateChapterSummary,
  usePolishCourseIntroduction,
  useGenerateFaqDraft,
} from "../hooks/useAiAdmin";
import {
  Sparkles,
  Copy,
  Check,
  FileText,
  BookOpen,
  PenLine,
  MessageSquareText,
} from "lucide-react";

// ── Copy button ─────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <Button
      size="sm"
      variant="outline"
      className="h-7 gap-1.5 text-xs"
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-500" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

// ── Thinking animation ──────────────────────────────────────
function ThinkingLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Sparkles className="h-5 w-5 animate-pulse text-primary" />
        </div>
      </div>
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium">AI is thinking...</p>
        <div className="flex items-center justify-center gap-1">
          <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0ms]" />
          <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:150ms]" />
          <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  );
}

// ── Result display ──────────────────────────────────────────
function ResultCard({
  content,
  isLoading,
  isError,
}: {
  content: string | undefined;
  isLoading: boolean;
  isError: boolean;
}) {
  if (isLoading) return <ThinkingLoader />;

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-6 text-center">
        <p className="text-sm text-destructive">
          Generation failed. Please try again.
        </p>
      </div>
    );
  }

  if (!content) return null;

  return (
    <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          Generated Result
        </span>
        <CopyButton text={content} />
      </div>
      <div className="rounded-lg border bg-muted/30 p-4">
        <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
          {content}
        </pre>
      </div>
    </div>
  );
}

// ── Common field for courseId ───────────────────────────────
function CourseIdField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="courseId">Course ID *</Label>
      <Input
        id="courseId"
        type="number"
        min={1}
        placeholder="e.g. 1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  );
}

// ── Tab tool components ─────────────────────────────────────

function LessonObjectivesTab() {
  const mutation = useGenerateLessonObjectives();
  const [form, setForm] = useState({
    courseId: "",
    chapterTitle: "",
    lessonTitle: "",
    lessonContent: "",
    objectiveCount: "4",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      courseId: Number(form.courseId),
      chapterTitle: form.chapterTitle,
      lessonTitle: form.lessonTitle,
      lessonContent: form.lessonContent,
      objectiveCount: form.objectiveCount ? Number(form.objectiveCount) : undefined,
    });
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <CourseIdField
          value={form.courseId}
          onChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
        />
        <div className="space-y-2">
          <Label htmlFor="objCount">Objective Count</Label>
          <Input
            id="objCount"
            type="number"
            min={1}
            max={10}
            value={form.objectiveCount}
            onChange={(e) => setForm((p) => ({ ...p, objectiveCount: e.target.value }))}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="chapterTitle">Chapter Title *</Label>
          <Input
            id="chapterTitle"
            value={form.chapterTitle}
            onChange={update("chapterTitle")}
            placeholder="e.g. Introduction to Spring Boot"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lessonTitle">Lesson Title *</Label>
          <Input
            id="lessonTitle"
            value={form.lessonTitle}
            onChange={update("lessonTitle")}
            placeholder="e.g. Dependency Injection"
            required
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="lessonContent">Lesson Content *</Label>
        <Textarea
          id="lessonContent"
          rows={6}
          value={form.lessonContent}
          onChange={update("lessonContent")}
          placeholder="Paste the lesson material here..."
          required
        />
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending && <Sparkles className="mr-2 h-4 w-4 animate-pulse" />}
        Generate Objectives
      </Button>
      <ResultCard
        content={mutation.data?.data?.content}
        isLoading={mutation.isPending}
        isError={mutation.isError}
      />
    </form>
  );
}

function ChapterSummaryTab() {
  const mutation = useGenerateChapterSummary();
  const [form, setForm] = useState({
    courseId: "",
    chapterTitle: "",
    chapterContent: "",
    summaryLength: "200",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      courseId: Number(form.courseId),
      chapterTitle: form.chapterTitle,
      chapterContent: form.chapterContent,
      summaryLength: form.summaryLength ? Number(form.summaryLength) : undefined,
    });
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <CourseIdField
          value={form.courseId}
          onChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
        />
        <div className="space-y-2">
          <Label htmlFor="summaryLen">Summary Length (chars)</Label>
          <Input
            id="summaryLen"
            type="number"
            min={50}
            value={form.summaryLength}
            onChange={(e) => setForm((p) => ({ ...p, summaryLength: e.target.value }))}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="chapTitle">Chapter Title *</Label>
        <Input
          id="chapTitle"
          value={form.chapterTitle}
          onChange={update("chapterTitle")}
          placeholder="e.g. Microservices Architecture"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="chapContent">Chapter Content *</Label>
        <Textarea
          id="chapContent"
          rows={8}
          value={form.chapterContent}
          onChange={update("chapterContent")}
          placeholder="Paste the full chapter content here..."
          required
        />
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending && <Sparkles className="mr-2 h-4 w-4 animate-pulse" />}
        Generate Summary
      </Button>
      <ResultCard
        content={mutation.data?.data?.content}
        isLoading={mutation.isPending}
        isError={mutation.isError}
      />
    </form>
  );
}

function CourseIntroPolishTab() {
  const mutation = usePolishCourseIntroduction();
  const [form, setForm] = useState({
    courseId: "",
    draftIntroduction: "",
    targetAudience: "",
    tone: "professional",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      courseId: Number(form.courseId),
      draftIntroduction: form.draftIntroduction,
      targetAudience: form.targetAudience || undefined,
      tone: form.tone || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <CourseIdField
          value={form.courseId}
          onChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
        />
        <div className="space-y-2">
          <Label htmlFor="audience">Target Audience</Label>
          <Input
            id="audience"
            value={form.targetAudience}
            onChange={(e) => setForm((p) => ({ ...p, targetAudience: e.target.value }))}
            placeholder="e.g. Beginners"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tone">Tone</Label>
          <Select
            value={form.tone}
            onValueChange={(v) => setForm((p) => ({ ...p, tone: v }))}
          >
            <SelectTrigger id="tone">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="casual">Casual</SelectItem>
              <SelectItem value="academic">Academic</SelectItem>
              <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="draftIntro">Draft Introduction *</Label>
        <Textarea
          id="draftIntro"
          rows={6}
          value={form.draftIntroduction}
          onChange={(e) => setForm((p) => ({ ...p, draftIntroduction: e.target.value }))}
          placeholder="Write or paste your draft course introduction..."
          required
        />
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending && <Sparkles className="mr-2 h-4 w-4 animate-pulse" />}
        Polish Introduction
      </Button>
      <ResultCard
        content={mutation.data?.data?.content}
        isLoading={mutation.isPending}
        isError={mutation.isError}
      />
    </form>
  );
}

function FaqDraftTab() {
  const mutation = useGenerateFaqDraft();
  const [form, setForm] = useState({
    courseId: "",
    audience: "",
    sourceMaterial: "",
    faqCount: "5",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      courseId: Number(form.courseId),
      audience: form.audience,
      sourceMaterial: form.sourceMaterial,
      faqCount: form.faqCount ? Number(form.faqCount) : undefined,
    });
  };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <CourseIdField
          value={form.courseId}
          onChange={(v) => setForm((p) => ({ ...p, courseId: v }))}
        />
        <div className="space-y-2">
          <Label htmlFor="faqCount">FAQ Count</Label>
          <Input
            id="faqCount"
            type="number"
            min={1}
            max={20}
            value={form.faqCount}
            onChange={(e) => setForm((p) => ({ ...p, faqCount: e.target.value }))}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="faqAudience">Target Audience *</Label>
        <Input
          id="faqAudience"
          value={form.audience}
          onChange={update("audience")}
          placeholder="e.g. Java developers with 1+ year experience"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="sourceMat">Source Material *</Label>
        <Textarea
          id="sourceMat"
          rows={8}
          value={form.sourceMaterial}
          onChange={update("sourceMaterial")}
          placeholder="Paste the course content to generate FAQs from..."
          required
        />
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending && <Sparkles className="mr-2 h-4 w-4 animate-pulse" />}
        Generate FAQ Draft
      </Button>
      <ResultCard
        content={mutation.data?.data?.content}
        isLoading={mutation.isPending}
        isError={mutation.isError}
      />
    </form>
  );
}

// ── Main component ──────────────────────────────────────────
export function AiInstructorTools() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Instructor Tools</h2>
        <p className="text-sm text-muted-foreground">
          Generate content for your courses with AI assistance.
        </p>
      </div>

      <Tabs defaultValue="objectives" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="objectives" className="gap-2">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Learning Objectives</span>
          </TabsTrigger>
          <TabsTrigger value="summary" className="gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Chapter Summary</span>
          </TabsTrigger>
          <TabsTrigger value="polish" className="gap-2">
            <PenLine className="h-4 w-4" />
            <span className="hidden sm:inline">Course Intro Polish</span>
          </TabsTrigger>
          <TabsTrigger value="faq" className="gap-2">
            <MessageSquareText className="h-4 w-4" />
            <span className="hidden sm:inline">FAQ Draft</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="objectives" className="mt-6">
          <LessonObjectivesTab />
        </TabsContent>
        <TabsContent value="summary" className="mt-6">
          <ChapterSummaryTab />
        </TabsContent>
        <TabsContent value="polish" className="mt-6">
          <CourseIntroPolishTab />
        </TabsContent>
        <TabsContent value="faq" className="mt-6">
          <FaqDraftTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
