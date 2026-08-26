# Implementation Plan - LeetCode-Style Coding & Learning Platform Frontend

This plan outlines the architecture, layout, design systems, and components for the two React/Vite frontends: **User Portal** (`admin` and `user`) to build a production-ready, highly aesthetic platform.

---

## 🎨 Theme & Design Aesthetics

We will use Tailwind CSS with class-based dark mode (`darkMode: 'class'`).

### Custom Theme Palettes
* **Dark Palette (Custom Dark Mode):**
  * Background: `#121212` (Deep Charcoal)
  * Card/Container Dark: `#2F3675` (Deep Indigo)
  * Card/Container Medium: `#315594` (Medium Slate Blue)
  * Accent/Border: `#70A6C1` (Cool Accent Blue)
  * Text: `#F0F1F2` (Off-white)
* **Light Palette:**
  * Background: `#FFFFFF` (White)
  * Cards/Panels: `#F3F4F6` (Gray 100)
  * Primary: `#2563EB` (Vibrant Blue)
  * Text: `#1E293B` (Slate 800)

### UI Highlights
* **Glassmorphic Panels:** Subtle backdrops, semi-transparent colors, and borders using `#70A6C1` in dark mode.
* **Micro-Animations:** Hover lifts on cards, smooth transitions on theme toggle, glowing active borders.
* **Typography:** Inter or Outfit imported via Google Fonts for a clean, premium typography.

---

## 📁 Proposed Project Structure

We will create two separate Vite-based React projects under `Driver_Code/user` and `Driver_Code/admin`. A root-level `package.json` will orchestrate the workspace dependencies and allow running both projects concurrently.

```
Driver_Code/
├── package.json (Root concurrent runner)
├── user/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── App.jsx
│   │   ├── components/       # Monaco Editor, AI Drawer, Streak Heatmap, Course Sandbox
│   │   ├── hooks/            # Custom themes, code runner
│   │   ├── pages/            # Auth, Explorer, Workspace, Courses, Leaderboard, Profile
│   │   ├── store/            # Zustand state stores (Mock DB / API sync)
│   │   └── services/         # Axios API clients
├── admin/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── App.jsx
│   │   ├── components/       # Charts, CRUD modals, sidebar
│   │   ├── pages/            # Admin Auth, Dashboard, Question CRUD, Course CRUD, User Directory
│   │   ├── store/            # Zustand state stores
│   │   └── services/         # Axios API clients
```

---

## 🛠️ Dependencies to Install

Both `user` and `admin` portals will have the following libraries installed:
* **Core & Router:** `react`, `react-dom`, `react-router-dom`, `lucide-react`
* **Styling:** `tailwindcss`, `postcss`, `autoprefixer`, `clsx`, `tailwind-merge`
* **Code Editor:** `@monaco-editor/react` (for the LeetCode IDE)
* **State Management:** `zustand` (for fast global state & mock database storage)
* **HTTP Client:** `axios` (with interceptors pointing to `http://localhost:5000/api`)
* **Visualizations:** `recharts` (profile analytics & dashboard charts), `react-calendar-heatmap` (or custom highly-styled heatmaps for activity streaks)
* **Markdown rendering:** `react-markdown`, `remark-gfm` (for problem descriptions & course content)

---

## 🌟 Core Component Layouts & Flows

### Part 1: User Side (`Driver_Code/user`)

1. **Authentication & Profile:**
   - Registration and Login forms (sleek, centered card layout).
   - **Profile Dashboard:**
     - Left Panel: User Avatar, bio, login streak calendar (activity heatmap), active days tracker.
     - Center Panel: Circular progress graphs (Recharts/custom SVG) for Easy, Medium, and Hard solved counts. Accuracy stats (correct vs wrong ratio, attempts).
     - Bottom Panel: Topic breakdown tags (Arrays, DP, Graphs, etc.) colored dynamically.
     - Profile edit modal/view (username, password, preferences).
     - Theme Controller: Header toggle between custom dark and light mode, saved to `localStorage`.

2. **Problem Explorer:**
   - Left Sidebar: Categorization selectors (Algorithms, Database, Shell, Concurrency).
   - Top Header: Filters (Difficulty: Easy/Medium/Hard; Status: Solved/Attempted/Todo; Tags: Array, Stack, etc.; Search Input).
   - Problem Table: Status icon, problem title, acceptance rate (%), difficulty badge, score. Full pagination support.

3. **Problem Workspace & Code Editor:**
   - **Split-Screen Panel** (50/50 split):
     - **Left Panel (Tabs):**
       - *Description:* Markdown problem statements with input/output examples and constraint boxes.
       - *Solutions:* Community solutions/hints.
       - *Submissions:* List of past submissions with status (Accepted/WA), runtime (ms), memory (MB), and timestamp.
     - **Right Panel:**
       - *Header:* Language dropdown (JavaScript, Python, C++, Java), Editor theme selector, and the **Eye Button** to show/hide the boilerplate/driver code context overlay.
       - *Monaco Editor:* Fits the right panel. Fully pre-configured with light/dark theme themes.
       - *Console Panel:* Collapsible runner input/output.
       - *Bottom Bar:* AI Assistant button (left), Run Code & Submit Code (right).
   - **Groq AI Drawer:**
     - Slides open from the left (overlay or pushing workspace).
     - Connected to a chat API. It reads the current editor code and error output to provide *hints* rather than full answers. Includes a configured prompt to prevent code dumping.

4. **Core CS Courses:**
   - Catalog view showing cards for OS, DBMS, SQL, and CN.
   - Course Workspace: Left sidebar containing course module tree; Right content area rendering rich study docs, interactive MCQ forms, and a terminal/query sandbox (e.g., executing mock SQL queries or code snippets).

5. **Leaderboard:**
   - Clean tabular view with ranking badges, user avatars, problems solved, accuracy rate, and total points.

---

### Part 2: Admin Side (`Driver_Code/admin`)

1. **Dashboard & Analytics:**
   - Key stats tiles: Registered Users, Active Submissions, Total Questions, Course Modules.
   - Recharts Visualizations: Submission trends over time (Area/Line chart), difficulty breakdown (Pie chart), topic distribution (Bar chart).

2. **Question Management (CRUD):**
   - Question list with search and filter.
   - "Add/Edit Question" form:
     - Text fields for title, difficulty, acceptance rate.
     - Markdown editor for description and constraints.
     - Tag builder.
     - Multi-tab driver code templates: Define base template code (e.g., `function twoSum(nums, target) { ... }`) for JavaScript, Python, C++, Java.
     - Sample & Hidden Test Cases (JSON format inputs and expected outputs).

3. **Course Management (CRUD):**
   - Tree structures to manage modules under SQL, OS, DBMS, and CN.
   - Rich text/Markdown study guide editor.
   - MCQ builder: Add question text, option choices, correct choice index, and explanation.

4. **User & Platform Management:**
   - User list showing username, email, registered date, status (Active/Banned).
   - Simple toggle to Ban/Unban or view student submission history.

---

## 🔌 API Service Layer & Mock Database Fallback

To ensure the application is **fully functional, interactive, and demoable out of the box** even if the backend is not running, we will implement a dual-mode service layer:
1. **Axios Client:** Standard HTTP calls mapping to typical Express endpoints (`/api/auth`, `/api/problems`, `/api/submissions`, `/api/courses`).
2. **Local Engine (Zustand-based):** An in-memory/localStorage backup. If a network request fails (or if the application is run in presentation/mock mode), the services will fall back to local store operations.
   - Submitting code will execute a simulated runtime runner that matches the code against the problem's sample/hidden test cases.
   - Correct submissions will update the student's solved list, calculate points, update the heatmap, and modify leaderboard rankings in real-time.
   - Banning a user in the Admin dashboard will immediately affect the login states and visibility.
   - Adding a question/course in Admin will instantly make it available in the User portal.

---

## 📋 Open Questions for the User

> [!IMPORTANT]
> Please review the following details. If you have preferences, let me know!
> 1. **TailwindCSS Version:** We will use Tailwind CSS v3 as it integrates seamlessly with standard `tailwind.config.js` syntax.
> 2. **AI Drawer Integration:** For the Groq AI, we will include a configurable input for a Groq API key in the UI settings or use a mock AI assistant response if no key is provided. Would you prefer a static simulated helper or a direct API integration?
> 3. **MCQ Sandbox:** For SQL course sandboxes, would you like a simulated client-side SQLite/relational evaluator, or simple query checking?

---

## 🏁 Verification & Run Plan

### Concurrency Setup
We will write a root-level `package.json` using `concurrently` to let you run both frontends in parallel:
```bash
npm install
npm run dev
```

### Manual Verification
1. Open the user portal (`http://localhost:5173`) and admin portal (`http://localhost:5174`).
2. Verify dark/light toggle and persistent storage.
3. Test CRUD additions in admin and watch them update live in the user explorer.
4. Open the workspace, toggle driver code overlay, execute submissions, and inspect the leaderboard changes.
