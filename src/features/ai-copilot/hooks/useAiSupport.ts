"use client";

import { useState, useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { streamAiReply } from "@/lib/api/sse";

// ── Query keys ──────────────────────────────────────────────
export const supportKeys = {
  conversations: (page: number, size: number) =>
    ["ai-support", "conversations", page, size] as const,
  messages: (conversationId: string) =>
    ["ai-support", "messages", conversationId] as const,
};

// ── Conversations ───────────────────────────────────────────
export function useConversations(page: number, size: number) {
  return useQuery({
    queryKey: supportKeys.conversations(page, size),
    queryFn: async () => {
      const { data, error } = await api.GET(
        "/api/ai/support/conversations",
        { params: { query: { page, size } } },
      );
      if (error) throw new Error("Failed to fetch conversations");
      return data;
    },
  });
}

// ── Messages ────────────────────────────────────────────────
export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: supportKeys.messages(conversationId ?? ""),
    queryFn: async () => {
      const { data, error } = await api.GET(
        "/api/ai/support/conversations/{conversationId}/messages",
        { params: { path: { conversationId: conversationId! } } },
      );
      if (error) throw new Error("Failed to fetch messages");
      return data;
    },
    enabled: !!conversationId,
  });
}

// ── SSE Streaming ───────────────────────────────────────────
export interface StreamingMessage {
  role: "user" | "assistant";
  content: string;
}

export function useStreamChat() {
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingError, setStreamingError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const qc = useQueryClient();

  const startStream = useCallback(
    (question: string, conversationId?: string) => {
      setIsStreaming(true);
      setStreamingText("");
      setStreamingError(null);

      const controller = streamAiReply(
        { question, conversationId, reset: false },
        (token) => setStreamingText((prev) => prev + token),
        () => {
          setIsStreaming(false);
          // Invalidate to refetch conversations and messages
          qc.invalidateQueries({ queryKey: ["ai-support"] });
        },
        (err) => {
          setStreamingError(err.message);
          setIsStreaming(false);
        },
      );

      abortRef.current = controller;
    },
    [qc],
  );

  const stopStream = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  return {
    streamingText,
    isStreaming,
    streamingError,
    startStream,
    stopStream,
  };
}
