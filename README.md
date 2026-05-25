# 🎓 VedaAI - AI-Powered Question Paper & Assignment Generator

VedaAI is a premium, state-of-the-art AI-powered platform built for educators to design, manage, and export customized question papers and comprehensive study guides dynamically. By combining modern typography, high-fidelity responsive layouts, and non-blocking asynchronous queue workers, VedaAI provides an automated, wow-factor experience for both teachers and students.

---

## 🏛️ Architecture Overview

VedaAI is structured as a robust **monorepo** divided into two dedicated components:

```mermaid
graph TD
    A[Frontend: Next.js Client] -->|HTTP REST & WS| B[Backend: Express API Server]
    B -->|Jobs Queue| C[(Redis Queue: BullMQ)]
    C -->|Background Processing| D[BullMQ Worker Task]
    D -->|Generation Prompt| E[Groq AI Llama-3.3-70b]
    D -->|Persist Document| F[(MongoDB Database)]
    B -->|Read Paper Data| F
```

### 1. Frontend (Client Layer)
* **Framework**: Next.js 14 (App Router) with **TypeScript** for 100% type-safe compilation.
* **Styling**: Vanilla CSS variables coupled with premium **Tailwind CSS** guidelines to recreate a Figma design.
* **State Management**: Zustand store to preserve reactive data parameters.
* **PDF Engine**: High-fidelity `@react-pdf/renderer` integration generating customized, printable A4 pages directly in the browser viewport.

### 2. Backend (Asynchronous Server Layer)
* **Framework**: Express API server built with TypeScript (`ts-node-dev` and `tsc`).
* **Background Queue**: **BullMQ** integrated with a **Redis** database instance to manage non-blocking, multi-threaded worker queues.
* **AI Model Engine**: Integrates **Groq's Llama-3.3-70b-versatile** model through an optimized temperature-calibrated prompt engine, yielding structured JSON schemas.
* **Database Persistence**: MongoDB via Mongoose schemas to safely save, read, and delete generated papers and metadata.
* **Real-time Synchronizer**: WebSocket server to broadcast real-time compilation ticks to the client, backed by an automatic HTTP polling fallback layer.

---

## 💡 Engineering Approach

### 1. Pixel-Perfect Figma UX & Onboarding Setup
* **Detail-Oriented Fidelity**: Fully replicated Figma layouts on both desktop and mobile viewports. Designed customized, inline empty-state vector graphics (e.g. detailed document magnifier lens with red cross highlights) to maximize product visual premiumness.
* **Onboarding Setup Wizard**: Built a gorgeous glassmorphic first-time setup overlay (`ProfileSetupModal`) with neon blur filters. It captures name, school, city, and subject, persisting details in client-side `localStorage`.
* **Reactive Local Broadcasting**: Dispatches a custom window broadcast event (`vedaai-profile-updated`) that reactively updates the Header name, Sidebar details, and A4 paper centered title instantly across all components **without requiring a page reload**.

### 2. High-Performance Non-Blocking AI Worker Queues
* Separated heavy LLM prompt generation workloads from Express thread lifecycles using a background Redis message broker. 
* Avoids truncation bugs by increasing `max_tokens` limits to `8192` and implementing a robust curly-brace scanning parser to extract clean, valid JSON blocks regardless of model prefix markdown text.

### 3. Advanced Answer Key Parsing & Inline Layout Alignment
* **Nested Subpoint Parser**: Built `parseSubpoints`, a robust regex-driven string parser that extracts line-by-line and inline solution lists.
* **Roman Numeral Converter**: Designed a mathematical `toRoman` generator converting list index digits to lowercase Roman numerals (`i.`, `ii.`, `iii.`, `iv.`, `v.`).
* **Tab-Spaced Indentation**: Styled subpoint solutions with tab-like indent padding (`pl-6 md:pl-12` in HTML, `paddingLeft: 24` in PDF) and tight vertical row margins (`space-y-0.5` in UI, `lineHeight: 1.2` in PDF).
* **Inline Numbers Rendering**: Aligned the final answer key list to start both the question index and solution on the exact same line (`5. acids and bases...`), avoiding breaks or wrapping.

---

## 🚀 Setup & Installation Guide

### Prerequisites
Make sure you have the following installed on your machine:
* **Node.js** (v18 or higher)
* **MongoDB** (running locally or a Cloud URI)
* **Redis** (running locally or a Cloud URI)
* **Groq API Key** (for Llama model inference)

---

### 1. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd apps/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` configuration file in the backend root:
   ```env
   PORT=4000
   MONGO_URI=mongodb://localhost:27017/vedaai
   REDIS_URL=redis://localhost:6379
   GROQ_API_KEY=your_groq_api_key_here
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

---

### 2. Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd apps/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` configuration file in the frontend root:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   NEXT_PUBLIC_WS_URL=ws://localhost:4000
   ```
4. Start the Next.js development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:3000`.

---

## 🏗️ Production Build & Compilation

To test strict compilation and check for type safety:

```bash
# Compile Frontend
cd apps/frontend && npx tsc --noEmit

# Compile Backend
cd apps/backend && npx tsc --noEmit
```

Both frontend and backend are guaranteed to compile **100% cleanly** without any TypeScript compiler warnings or errors!

---

## 📄 License
This project is private and developed as a part of the VedaAI hiring assignment. All rights reserved.
