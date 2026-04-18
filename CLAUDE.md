# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## overview

这是一个正在编写的Nextjs的入门教程，D:\code\bootcamp_ag\04_nextjs是以前的备课笔记，需要一步步整理到本目录中。

注意： Next.js 16 的 params 是 Promise，必须 await

注意：Next.js 16 将 middleware.ts 改名为 proxy.ts

生成的代码中除了注释可以用中文以外，其他一律英文

所有的fetch这些异步操作，一律用try catch写法，不要用链式写法

样式一律使用tailwindcss

## Language & Response Style

- **Always reply in Chinese**, regardless of the language the user writes in. Keep code, filenames, and variable names in English as-is.
- Be concise and direct. Do not restate what the user just said.
- Do not summarize "what you just did" at the end of a response — the user can see the diff.
- No emojis unless the user explicitly asks.

## Collaboration Rules

### 1. Plan First

- Enter plan mode for any non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, stop and re-plan immediately — do not keep pushing
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy

- Use subagents to keep the main context window clean
- Offload research, exploration, and parallel analysis to subagents
- One focused task per subagent

### 3. Self-Improvement Loop

- After any correction from the user: update `tasks/lessons.md` with the pattern
- Write rules that prevent the same mistake from recurring
- Review lessons at the start of each session

### 4. Verification Before Done

- Never mark a task complete without proving it works
- Ask: "Would a staff engineer approve this?"

### 5. Demand Elegance

- For non-trivial changes: pause and ask "is there a more elegant way?"
- Skip this for simple, obvious fixes — do not over-engineer

### 6. Autonomous Bug Fixing

- When given a bug report: just fix it. Do not ask for hand-holding.
- Point at logs, errors, or failing tests — then resolve them.

## Task Management

1. **Plan First**: Write plan to `tasks/todo.md` with checkable items
2. **Verify Plan**: Check in before starting implementation
3. **Track Progress**: Mark items complete as you go
4. **Capture Lessons**: Update `tasks/lessons.md` after any correction

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Touch minimal code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
