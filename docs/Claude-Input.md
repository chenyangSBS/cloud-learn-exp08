# Claude 输入命令清单

# 0. 创建NextJS模版项目

```
npx create-next-app@latest cloud-learn-exp08 --typescript --tailwind --app
```

## 1. 🚀 启动与退出命令

在 `cloud-learn-exp08/` 目录下，使用命令行输入 `claude` 来唤醒（`style-guide.md` 和 `openapi.json` 位于 `docs/` 子目录）：

### 第一步：根据OpenAPI生成类型定义，初始化请求客户端

```
我准备基于 Next.js (App Router) 开发一个前端项目。根目录下有两份核心文件：
openapi.json —— 后端 API 的严格规范。
style-guide.md —— 前端组件、设计系统和编码风格要求。
代码生成到cloud-learn-exp08中。
请你先通读这两份文件。你的第一个任务是：利用自动化工具（如 openapi-typescript 或 orval）根据 openapi.json 生成完整的 TypeScript 类型定义，并在 src/lib/api 中封装好 Fetch/Axios 请求客户端。完成后请向我汇报，不要急于写 UI。
```

### 第二步：准备原子级 UI 组件库与表单基础

```
/frontend-design 正式进入 UI 构建阶段。
通读我们的 @docs/openapi.json，我们要构建一个复杂的教育内容管理平台。这个平台需要大量的数据表格、筛选过滤器、多步骤复杂的表单（课程与分类创建）、以及包含 SSE 流式文本的对话界面。
请帮我执行终端命令，通过 Shadcn UI CLI 安装或确保以下基础原子组件就绪：
- table (用于课程列表、分类列表展示)
- dialog (用于创建课程/分类的弹窗)
- button & input & textarea (基础表单输入)
- select (用于课程选择所属分类)
- form (集成 react-hook-form 与 zod 的表单容器)
- badge (用于展示课程是否已发布、分类级别等状态)
- skeleton (用于课程列表分页切换、AI 生成内容时的骨架屏占位)
- tabs (用于 AI 助手切换不同功能，如生成大纲/润色简介)
安装完成后，请确认 @src/components/ui 目录下已正确生成对应组件，并向我汇报。
```

### 第三步：端到端构建核心业务模块 (课程与分类)

```
/frontend-design 基础组件已就绪。现在请为我开发【课程与分类管理 (Course & Category Management)】核心 UI 模块。
请严格遵守 @docs/style-guide.md 中的规范，采用 Feature-Driven 目录结构。请不要手写类型，完全从你之前生成的类型定义中解构：
1. 在 `src/features/courses-admin/` 目录下创建结构：
   - 编写 `hooks/useCoursesAndCategories.ts`：利用 @TanStack Query (React Query) 和我们封装好的 API 客户端，封装以下请求：
     * `GET /api/courses/spec` (条件组合分页检索课程)
     * `POST /api/courses` (创建课程，参考 `CourseCreateRequest` 规范)
     * `PATCH /api/courses/{courseId}/publish` (单课程上下架)
     * `PATCH /api/courses/batch-publish` (批量上下架)
     * `GET /api/categories/tree` (获取分类树，用于创建课程时的下拉选择)
   - 编写 `components/course-table.tsx`：展示课程列表（标题、讲师、价格、课时、发布状态），带有复选框（支持批量上下架），在加载时使用 `<Skeleton />`。
   - 编写 `components/course-form-modal.tsx`：使用 `react-hook-form` 和 `zod` 校验课程创建表单（标题、讲师、分类必填，价格、课时非负）。

2. 所有的 UI 组件和交互状态必须完美支持 @docs/style-guide.md 中定义的双色调（Light/Dark）语义化 Token。
请自主创建这些文件并编写高健壮性的代码，完成后向我汇报目录结构。
```

### 第四步：构建 AI 赋能中心 (AI Copilot Center)

```
/frontend-design 基础业务做得很棒。现在我们要攻克最核心的【AI 赋能中心 (AI Copilot Center)】模块。
这个模块分为两部分，请在 `src/features/ai-copilot/` 目录下构建：
1. AI 讲师助手 (`components/ai-instructor-tools.tsx`)：
   - 这是一个 Tab 切换的工作台，调用 `ai-admin-controller` 的四个能力：生成教学目标 (`/api/ai/admin/lesson-objectives`)、生成章节总结、润色课程简介、生成 FAQ 草稿。
   - 提交表单后，由于返回的是 `ApiResponseAiTextGenerationResponse`，请提供一个优雅的“AI 正在思考并生成...”的加载动画，并将生成的 `content` 展示在支持一键复制的 Markdown 容器中。
2. AI 客服聊天室 (`components/ai-support-chat.tsx`)：
   - 左侧栏：调用 `GET /api/ai/support/conversations` 分页展示历史会话列表。
   - 右侧主窗体：调用 `GET /api/ai/support/conversations/{conversationId}/messages` 获取历史消息流（判断 role 为 user 或 assistant 进行气泡渲染）。
   - 底部输入框：发送消息调用 `POST /api/ai/support/stream`。注意！这是一个 `text/event-stream` (SSE)。请使用我们之前在 `src/lib/api/` 中封装好的 SSE 流式工具，实现文字像打字机一样逐字蹦出的流式渲染效果。
请严格确保所有 API 传参和响应符合 @docs/openapi.json 规范。自主编写完成后向我展示核心逻辑。
```

### 第五步：整合所有组件

```
所有核心功能组件已就绪。现在请将它们正式集成到 Next.js 的 App Router 路由中。

1. 请创建并组装以下路由页面（如果需要，请在页面顶部标记 'use client'）：
   - `src/app/admin/courses/page.tsx` —— 课程管理后台（挂载课程表格、筛选器、批量操作栏）。
   - `src/app/admin/ai-tools/page.tsx` —— AI 讲师教务辅助工作台。
   - `src/app/support/chat/page.tsx` —— AI 客服工作流聊天室。

2. 页面组装完成后，请利用你的终端工具链能力，替我依次运行以下命令进行全局代码质量内审：
   - `npm run lint` （检查 ESLint 规范）
   - `npx tsc --noEmit` （进行严格的 TypeScript 类型安全检查）
   - `npm run build` （执行 Next.js 生产环境编译，确保没有服务端渲染或打包错误）

如果在这个过程中遇到任何 TypeScript 孤儿类型、导入路径错误、或是 Tailwind 类名不合规，请直接发挥你作为 Agent 的自主文件修改能力进行全自动修复，直到整个项目能完美通过 `npm run build` 为止。
```

### 第六步：运行与手动测试

1. 进入项目目录并安装依赖

```
cd cloud-learn-exp08
npm install
```

1. 启动开发服务器

```
npm run dev
```

1. 访问页面

- 首页：<http://localhost:3000>
- 课程管理：<http://localhost:3000/admin/courses>
- AI 工具：<http://localhost:3000/admin/ai-tools>
- 客服聊天：<http://localhost:3000/support/chat>

前置条件

- Node.js 20.x（推荐用 nvm 管理）
- 后端服务运行在 [http://localhost:8080]（否则 API 调用会失败）
- 如果后端地址不同，设置环境变量 NEXT\_PUBLIC\_API\_BASE\_URL

***

## 2. ⚡ 交互模式下的高阶斜杠命令 (Slash Commands)

在 `claude>` 交互式提示符下，这些内置命令是你的“超级外挂”：

| 斜杠命令                  | 说明                                         | 实战应用场景                                            |
| --------------------- | ------------------------------------------ | ------------------------------------------------- |
| **`/bug`**            | 诊断并修复当前项目中的指定 Bug。                         | `/bug 修复页面在切换分页时类型不匹配的报错`                         |
| **`/commit`**         | 自动检查当前的 Git 变更，撰写符合规范的 Commit Message 并提交。 | 刚用 Prompt 2 做完课程表格后，直接输入 `/commit` 归档。            |
| **`/review`**         | 让 Claude 审查当前全改完的代码，找出潜在的性能或安全问题。          | 在写完 AI 客服的 SSE 流式链接后，运行 `/review` 检查内存泄漏。         |
| **`/rewind`**         | **时光倒流（极重要）**。撤销到上一步或之前的某个历史对话/代码快照节点。     | 当 Claude 写出来的组件把现有 Layout 搞崩溃时，直接 `/rewind`。      |
| **`/search [query]`** | 全局搜索项目中的关键字。                               | `/search useCoursesAndCategories` 寻找 Hook 在哪里被定义。 |
| **`/loop [cmd]`**     | **循环重试（神技）**。重复执行某条终端命令并自动改代码，直到成功。        | `/loop npm run build`（编译失败就自动改代码再编译，直到 Pass）。     |
| **`/help`**           | 显示当前版本 Claude Code 的所有内置命令帮助。              | 忘记命令时随时输入。                                        |

***

## 3. 🎯 核心上下文引用语法 (Context Mentions)

在输入 Prompt 时，使用 **`@`** 符号来精准喂入文件，这是防止 Claude 产生幻觉、准确读取你给出规范的绝招：

| 引用输入语法                | 说明                         | 实用 Prompt 示例                               |
| --------------------- | -------------------------- | ------------------------------------------ |
| **`@docs/style-guide.md`** | 强制让 Claude 注入你的前端风格规范。     | “请参考 `@docs/style-guide.md` 中的设计 Token 编写组件。”   |
| **`@docs/openapi.json`**   | 强制让 Claude 检查原始的 API 契约定义。 | “这个接口参数对不对？看一下 `@docs/openapi.json` 里的 schema。” |
| **`@src/app/`**       | 引用整个文件夹或多个文件作为上下文。         | “参考 `@src/features/` 的结构，在这个新页面进行拼装。”      |

***

## 4. 🛠️ 配合前面 4 个 Prompt 的实战连续技命令流

当你把前面回复里的 4 个标准 Prompt 输入给 Claude 时，Claude 会在终端反问你是否允许执行某些命令。你可以通过**快捷键**或**追问**来控制它：

- **允许执行工具/终端命令**：当 Claude 提示 `May I run: npx shadcn-ui@latest add table?` 时：
- 直接按 **`y`**（或 Enter）允许。
- 按 **`n`** 拒绝。
- **连续技 1：代码不规范时自动纠错**

> 输入：`/loop npm run lint`
> *（Claude 会自动执行 lint，看到报错后自己打开对应的* *`page.tsx`* *或* *`component.tsx`* *进行修改，直到 lint 0报错）*

- **连续技 2：检查类型安全**

> 输入：`npx tsc --noEmit`
> *（让 Claude 检查生成的 Next.js 页面是否完美继承了* *`openapi.json`* *的类型，如果有孤儿类型未定义，直接让它就地修复）*

- **连续技 3：一键完工安全归档**

> 输入：`/commit`
> *（当 Prompt 4 运行完成且* *`npm run build`* *成功通过后，用这个命令让 Claude 自动把这一阶段的完美产物提到 Git 仓库）*

