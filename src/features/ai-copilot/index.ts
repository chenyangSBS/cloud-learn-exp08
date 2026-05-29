export { AiInstructorTools } from "./components/ai-instructor-tools";
export { AiSupportChat } from "./components/ai-support-chat";
export {
  useGenerateLessonObjectives,
  useGenerateChapterSummary,
  usePolishCourseIntroduction,
  useGenerateFaqDraft,
} from "./hooks/useAiAdmin";
export {
  useConversations,
  useMessages,
  useStreamChat,
} from "./hooks/useAiSupport";
export type { StreamingMessage } from "./hooks/useAiSupport";
