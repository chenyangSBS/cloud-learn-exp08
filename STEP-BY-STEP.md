# CloudLearnX 前端应用 — 分步构建指南

本指南带你从零搭建一个基于 OpenAPI 契约驱动的前端应用。最终成果包括课程管理后台（CRUD + 搜索 + 分页）和 AI 辅助工具（SSE 流式聊天 + 内容生成）。

## 技术栈

- **框架**: Next.js 16 (App Router)
- **类型系统**: TypeScript (Strict)
- **样式**: Tailwind CSS v4 + shadcn/ui (Radix Primitives)
- **数据请求**: TanStack Query v5 + openapi-fetch
- **类型生成**: openapi-typescript（从 OpenAPI JSON 生成）
- **表单**: react-hook-form + zod
- **图标**: lucide-react

---

## 第 1 步：创建 Next.js 项目

```bash
npx create-next-app@latest cloud-learn-exp08 --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd cloud-learn-exp08
```

安装额外依赖：

```bash
npm install @tanstack/react-query openapi-fetch openapi-typescript
npm install @hookform/resolvers @radix-ui/react-checkbox @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-scroll-area @radix-ui/react-select @radix-ui/react-slot @radix-ui/react-switch @radix-ui/react-tabs class-variance-authority clsx lucide-react react-hook-form tailwind-merge zod
npm install -D @types/node @types/react @types/react-dom
```

**说明**: `react` 和 `react-dom` 已包含在 create-next-app 中，无需额外安装。Tailwind CSS v4 使用 `@tailwindcss/postcss` 插件，已在框架中包含。

---

## 第 2 步：准备 OpenAPI 契约文件

将后端导出的 `openapi.json` 放在 `docs/` 目录下。这个文件是前后端交互的唯一契约，描述了所有 API 的路径、参数、请求体和响应类型。

示例 API 包括：
- `GET/POST /api/courses` — 课程查询与创建
- `GET/POST /api/categories` — 分类查询与创建
- `PATCH /api/courses/{courseId}/publish` — 发布/下架课程
- `POST /api/ai/support/stream` — AI 流式聊天（SSE）
- `POST /api/ai/admin/*` — AI 内容生成系列接口

---

## 第 3 步：从 OpenAPI 生成 TypeScript 类型

在 `package.json` 中添加脚本：

```json
"scripts": {
  "gen:types": "openapi-typescript ./docs/openapi.json -o src/types/api.ts"
}
```

运行：

```bash
npm run gen:types
```

这会生成 `src/types/api.ts`，包含 `paths`、`components.schemas`、`operations` 三个核心命名空间，后续所有 API 调用都基于此文件获得类型安全。

---

## 第 4 步：创建 API 客户端

### 4.1 REST 客户端 (`src/lib/api/client.ts`)

使用 `openapi-fetch` 创建类型安全的 fetch 客户端：

```ts
import createClient from "openapi-fetch";
import type { paths } from "@/types/api";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export const api = createClient<paths>({
  baseUrl: BASE_URL,
  headers: { "Content-Type": "application/json" },
});
```

`createClient<paths>` 会基于生成的类型，为每个 API 端点提供精确的参数和返回值类型检查。

### 4.2 SSE 流式客户端 (`src/lib/api/sse.ts`)

AI 聊天接口返回 `text/event-stream`，需要用原生 `fetch` + `ReadableStream` 处理。核心逻辑：

```ts
export function streamAiReply(
  request: AiSupportChatRequest,
  onToken: (token: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
): AbortController
```

流程：`POST` 请求 → 获取 `response.body.getReader()` → 逐行解析 `data:` 前缀 → 遇到 `[DONE]` 结束 → 每收到一个 token 回调 `onToken`。返回 `AbortController` 供调用方取消。

### 4.3 统一导出 (`src/lib/api/index.ts`)

```ts
export { api } from "./client";
export { streamAiReply } from "./sse";
```

---

## 第 5 步：shadcn/ui 初始化与组件安装

### 5.1 初始化

创建 `components.json`：

```json
{
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": { "css": "src/app/globals.css", "baseColor": "neutral", "cssVariables": true },
  "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui" }
}
```

### 5.2 创建 `cn` 工具函数 (`src/lib/utils.ts`)

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### 5.3 安装 UI 组件

从 shadcn/ui 手动创建以下组件到 `src/components/ui/`：

| 组件 | 文件 | 用途 |
|------|------|------|
| Button | `button.tsx` | 按钮 |
| Input | `input.tsx` | 输入框 |
| Textarea | `textarea.tsx` | 多行文本 |
| Label | `label.tsx` | 表单标签 |
| Badge | `badge.tsx` | 状态标签 |
| Checkbox | `checkbox.tsx` | 多选 |
| Switch | `switch.tsx` | 开关 |
| Dialog | `dialog.tsx` | 模态框 |
| Table | `table.tsx` | 数据表格 |
| Select | `select.tsx` | 下拉选择 |
| Tabs | `tabs.tsx` | 标签页 |
| ScrollArea | `scroll-area.tsx` | 滚动区域 |
| Form | `form.tsx` | react-hook-form 集成 |
| Skeleton | `skeleton.tsx` | 骨架加载态 |

每个组件基于 Radix UI 原语 + Tailwind 样式封装。

---

## 第 6 步：全局配置

### 6.1 全局样式 (`src/app/globals.css`)

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
}
```

### 6.2 TanStack Query Provider (`src/lib/query-provider.tsx`)

```tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,   // 30s 内不重新请求
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
```

### 6.3 根布局 (`src/app/layout.tsx`)

```tsx
import { QueryProvider } from "@/lib/query-provider";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

---

## 第 7 步：课程管理 Feature

按功能模块组织在 `src/features/courses-admin/` 下，包含 hooks 和 components。

### 7.1 数据查询 Hooks (`hooks/useCoursesAndCategories.ts`)

定义 **query keys**（用于缓存管理）和 **查询/mutation hooks**：

| Hook | 类型 | 说明 |
|------|------|------|
| `useCourseSpecSearch(filters)` | Query | 条件分页查询课程，支持多维度筛选 |
| `useCategoryTree()` | Query | 获取分类树（用于下拉菜单） |
| `useCreateCourse()` | Mutation | 创建新课程 |
| `usePublishCourse()` | Mutation | 单课程上下架 |
| `useBatchPublish()` | Mutation | 批量上下架 |

关键模式：

```ts
// Query 示例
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
    placeholderData: (prev) => prev,  // 翻页时保留上一页数据避免闪烁
  });
}

// Mutation 示例
export function useCreateCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body) => {
      const { data, error } = await api.POST("/api/courses", { body });
      if (error) throw new Error("Failed to create course");
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: courseKeys.all }),
  });
}
```

**要点**：
- `placeholderData: (prev) => prev` 让翻页时 UI 不闪烁
- Mutation 成功后 `invalidateQueries` 自动刷新列表
- Category 的 `staleTime` 设得较长（5 分钟），因为它不常变

### 7.2 课程表单模态框 (`components/course-form-modal.tsx`)

使用 **react-hook-form + zod** 做表单校验：

```ts
const courseFormSchema = z.object({
  title: z.string().min(1).max(100),
  teacher: z.string().min(1).max(50),
  summary: z.string().max(500).default(""),
  price: z.coerce.number().min(0),
  lessonCount: z.coerce.number().int().min(0),
  categoryId: z.coerce.number(),
  published: z.boolean().default(false),
});
```

表单布局要点：
- 标题和老师为独立行
- 分类下拉和价格并排（两列 grid）
- 课时数和发布开关并排
- 分类下拉支持树形缩进展示（递归 `flattenCategories`）
- 提交时 reset 表单、关闭对话框

### 7.3 课程表格 (`components/course-table.tsx`)

包含三种状态：
1. **加载态**: 5 行骨架屏（Skeleton）
2. **空状态**: 图标 + 提示文案
3. **数据态**: 展示课程列表，支持多选 + 单行上下架 + 批量操作

批量操作栏在选中 ≥1 行后从顶部滑入，显示选中数量和"全部发布/下架"按钮。

### 7.4 Feature 统一导出 (`index.ts`)

```ts
export { CourseTable } from "./components/course-table";
export { CourseFormModal } from "./components/course-form-modal";
export { useCourseSpecSearch, useCategoryTree, useCreateCourse, ... } from "./hooks/useCoursesAndCategories";
export type { CourseFilters } from "./hooks/useCoursesAndCategories";
```

---

## 第 8 步：AI Copilot Feature

分为两个子模块：Admin AI Tools（内容生成）和 Support Chat（流式聊天）。

### 8.1 AI Admin Hooks (`features/ai-copilot/hooks/useAiAdmin.ts`)

四个 mutation hook，模式相同：

| Hook | API | 说明 |
|------|-----|------|
| `useGenerateLessonObjectives` | POST `/api/ai/admin/lesson-objectives` | 生成学习目标 |
| `useGenerateChapterSummary` | POST `/api/ai/admin/chapter-summary` | 生成章节摘要 |
| `usePolishCourseIntroduction` | POST `/api/ai/admin/course-intro/polish` | 润色课程介绍 |
| `useGenerateFaqDraft` | POST `/api/ai/admin/faq-draft` | 起草 FAQ |

### 8.2 AI Instructor Tools 组件 (`components/ai-instructor-tools.tsx`)

四标签页布局（Tabs），每个标签页是一个独立表单：

- **Learning Objectives**: 课程 ID + 章节/课时标题 + 内容 → 生成教学目标
- **Chapter Summary**: 课程 ID + 章节标题 + 内容 → 生成摘要
- **Course Intro Polish**: 课程 ID + 草稿 + 目标受众 + 语气 → 润色
- **FAQ Draft**: 课程 ID + 受众 + 素材 → 生成 FAQ

共享组件模式：
- `ResultCard`: 展示生成结果或错误，包含复制按钮
- `ThinkingLoader`: 等待中的呼吸动画
- `CourseIdField`: 统一的课程 ID 输入框

### 8.3 AI Support Hooks (`features/ai-copilot/hooks/useAiSupport.ts`)

- `useConversations(page, size)`: 分页查询历史会话
- `useMessages(conversationId)`: 查询指定会话的消息（`enabled: !!conversationId` 控制条件查询）
- `useStreamChat()`: 管理 SSE 流式状态

`useStreamChat` 是核心，维护 `streamingText`、`isStreaming`、`streamingError` 三个状态，通过 `streamAiReply` 函数发起 SSE 连接。收到 token 时累加到 `streamingText`，完成后 `invalidateQueries` 刷新会话和消息列表。

### 8.4 AI Support Chat 组件 (`components/ai-support-chat.tsx`)

左右分栏布局（flex + 固定宽度 sidebar）：
- **左侧**: 会话列表（分页、加载态、空态）
- **右侧**: 消息区域 + 输入框

消息区域的关键状态：
- 加载中：骨架屏
- 无会话选中：引导提示
- 无消息：引导发送第一条
- 有消息：气泡列表 + 流式回复（闪烁光标动画）
- 出错：红色错误条

输入框支持 Enter 发送、Shift+Enter 换行；流式过程中显示停止按钮。

### 8.5 Feature 统一导出 (`index.ts`)

---

## 第 9 步：页面与路由

### 9.1 Admin 布局 (`src/app/admin/layout.tsx`)

顶部固定导航栏（sticky header），包含两个导航链接：
- **Courses** → `/admin/courses`
- **AI Tools** → `/admin/ai-tools`

使用 `bg-background/95 backdrop-blur` 实现毛玻璃效果。

### 9.2 课程管理页 (`src/app/admin/courses/page.tsx`)

客户端组件，组合以下元素：
1. **页面标题**: "Course Management" + 描述 + "Create Course" 按钮
2. **筛选栏**: 标题关键词 + 讲师关键词 + 清除按钮 + 结果计数
3. **课程表格**: `CourseTable` 组件
4. **分页栏**: Previous / 页码按钮 / Next
5. **创建弹窗**: `CourseFormModal` 组件

筛选和分页通过 `useState<CourseFilters>` 管理，使用 `useMemo` 合并筛选条件。

### 9.3 AI Tools 页 (`src/app/admin/ai-tools/page.tsx`)

直接渲染 `AiInstructorTools` 组件。

### 9.4 客服聊天页 (`src/app/support/chat/page.tsx`)

直接渲染 `AiSupportChat` 组件。

### 9.5 首页 (`src/app/page.tsx`)

Next.js 默认模板页，保留或替换。

---

## 第 10 步：项目架构总结

```
src/
├── app/                          # App Router 页面
│   ├── layout.tsx                # 根布局（QueryProvider + 字体）
│   ├── page.tsx                  # 首页
│   ├── globals.css               # Tailwind + CSS 变量
│   ├── admin/
│   │   ├── layout.tsx            # Admin 统一导航
│   │   ├── courses/page.tsx      # 课程管理
│   │   └── ai-tools/page.tsx     # AI 工具
│   └── support/chat/page.tsx     # 客服聊天
├── components/ui/                # shadcn/ui 基础组件
├── features/                     # 功能模块（核心代码所在）
│   ├── courses-admin/
│   │   ├── hooks/                # useCourseSpecSearch, useCategoryTree, ...
│   │   └── components/           # CourseTable, CourseFormModal
│   └── ai-copilot/
│       ├── hooks/                # useAiAdmin, useAiSupport
│       └── components/           # AiInstructorTools, AiSupportChat
├── lib/
│   ├── api/                      # openapi-fetch 客户端 + SSE
│   ├── query-provider.tsx        # TanStack Query 配置
│   └── utils.ts                  # cn() 工具函数
└── types/
    └── api.ts                    # openapi-typescript 自动生成
```

---

## 关键设计决策

1. **OpenAPI 契约驱动**: 所有 API 调用都基于 `openapi.json` 生成的类型，杜绝接口漂移
2. **Feature 模块化**: 每个功能独立一个文件夹，包含自己的 hooks 和 components，通过 `index.ts` 统一导出
3. **Query Key 工厂**: 使用 `courseKeys`、`categoryKeys`、`supportKeys` 对象管理缓存键，避免字符串拼写错误
4. **SSE 流式处理**: 原生 fetch + ReadableStream 逐行解析，返回 AbortController 支持取消
5. **表单校验**: react-hook-form + zod，`z.coerce.number()` 处理字符串→数字转换
6. **骨架屏 + 空态**: 每个数据展示组件都覆盖 `loading | empty | error | data` 四种状态
