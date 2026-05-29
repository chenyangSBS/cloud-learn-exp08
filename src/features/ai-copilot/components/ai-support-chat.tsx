"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useConversations, useMessages, useStreamChat } from "../hooks/useAiSupport";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MessageSquare,
  Send,
  Plus,
  Bot,
  User,
  ChevronLeft,
  ChevronRight,
  StopCircle,
  AlertCircle,
} from "lucide-react";

// ── Message bubble ──────────────────────────────────────────
function MessageBubble({
  role,
  content,
  isStreaming,
}: {
  role: string;
  content: string;
  isStreaming?: boolean;
}) {
  const isUser = role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={`group relative max-w-[80%] rounded-lg px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted"
        }`}
      >
        <div className="whitespace-pre-wrap break-words">{content}</div>
        {isStreaming && (
          <span className="ml-0.5 inline-block h-4 w-1 animate-pulse bg-current align-middle" />
        )}
      </div>
    </div>
  );
}

// ── Conversation sidebar ────────────────────────────────────
function ConversationSidebar({
  selectedId,
  onSelect,
  onCreateNew,
}: {
  selectedId: string | null;
  onSelect: (id: string) => void;
  onCreateNew: () => void;
}) {
  const [page, setPage] = useState(0);
  const { data, isLoading } = useConversations(page, 10);

  const conversations = data?.data?.items ?? [];
  const totalPages = data?.data?.totalPages ?? 1;

  return (
    <div className="flex h-full flex-col border-r bg-muted/20">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <span className="text-sm font-semibold">Conversations</span>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onCreateNew}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-[52px] w-full rounded-lg" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
            <MessageSquare className="h-8 w-8 opacity-40" />
            <p className="text-xs">No conversations yet</p>
          </div>
        ) : (
          conversations.map((c) => (
            <button
              key={c.conversationId}
              onClick={() => c.conversationId && onSelect(c.conversationId)}
              className={`w-full border-b px-4 py-3 text-left transition-colors hover:bg-muted/50 ${
                selectedId === c.conversationId ? "bg-muted" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="truncate text-xs font-medium">
                  {c.conversationId?.slice(0, 8) ?? "Unknown"}
                </span>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {c.messageCount ?? 0} msgs
                </span>
              </div>
              {c.lastMessageAt && (
                <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                  {new Date(c.lastMessageAt).toLocaleString()}
                </p>
              )}
            </button>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t px-3 py-2">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs text-muted-foreground">
            {page + 1} / {totalPages}
          </span>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Chat area ───────────────────────────────────────────────
function ChatArea({
  conversationId,
}: {
  conversationId: string | null;
}) {
  const { data, isLoading } = useMessages(conversationId);
  const {
    streamingText,
    isStreaming,
    streamingError,
    startStream,
    stopStream,
  } = useStreamChat();

  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = useMemo(() => data?.data ?? [], [data?.data]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const handleSend = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    startStream(trimmed, conversationId ?? undefined);
    setInput("");
  }, [input, isStreaming, startStream, conversationId]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  if (!conversationId) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-muted-foreground">
        <Bot className="h-12 w-12 opacity-30" />
        <p className="text-sm">Select a conversation or start a new one</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={`flex gap-3 ${i % 2 === 0 ? "flex-row-reverse" : ""}`}>
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <Skeleton className={`h-16 rounded-lg ${i % 2 === 0 ? "w-2/3" : "w-3/4"}`} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 && !isStreaming ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <MessageSquare className="h-8 w-8 opacity-30" />
            <p className="text-sm">Send a message to start</p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                role={msg.role ?? "user"}
                content={msg.content ?? ""}
              />
            ))}
            {/* Streaming message */}
            {isStreaming && streamingText && (
              <MessageBubble
                role="assistant"
                content={streamingText}
                isStreaming
              />
            )}
          </>
        )}

        {/* Error */}
        {streamingError && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {streamingError}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t p-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message... (Enter to send, Shift+Enter for newline)"
            rows={2}
            className="min-h-[44px] resize-none"
            disabled={isStreaming}
          />
          {isStreaming ? (
            <Button
              size="icon"
              variant="destructive"
              className="h-11 w-11 shrink-0"
              onClick={stopStream}
            >
              <StopCircle className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              size="icon"
              className="h-11 w-11 shrink-0"
              onClick={handleSend}
              disabled={!input.trim()}
            >
              <Send className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────
export function AiSupportChat() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [chatKey, setChatKey] = useState(0);

  const handleCreateNew = useCallback(() => {
    setSelectedId(null);
    setChatKey((k) => k + 1);
    // Allow a tick for state to settle, then set a new "virtual" conversation
    // The backend assigns a real conversationId after the first message
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">AI Support Chat</h2>
        <p className="text-sm text-muted-foreground">
          Assist students with AI-powered chat. Responses stream in real time.
        </p>
      </div>

      <div className="flex h-[600px] overflow-hidden rounded-lg border">
        {/* Sidebar */}
        <div className="w-64 shrink-0">
          <ConversationSidebar
            selectedId={selectedId}
            onSelect={setSelectedId}
            onCreateNew={handleCreateNew}
          />
        </div>

        {/* Chat */}
        <div className="flex-1" key={chatKey}>
          <ChatArea conversationId={selectedId} />
        </div>
      </div>
    </div>
  );
}
