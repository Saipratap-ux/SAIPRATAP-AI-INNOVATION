# SAIPRATAP AI INNOVATION

Complete full-stack AI engineering, automation, full-stack web development, and technical communication learning platform. All courses, modules, assessments, and certificates are **₹0 Free**.

## Features

- **Public Academy Website**: Home, About, All Courses (9 tracks including AI Unlocked, AI Automation, AI Agents, Generative AI, Deep Learning, Full-Stack Development, React & Next.js, Spoken English), Bootcamp, 90-Day Internship, Projects showcase, FAQ, Contact, and Certificate Verification.
- **Complete AI Unlocked Curriculum**: 5 structured modules (AI Foundation, Generative AI Toolkit, AI Automation, AI Chatbots & AI Agents, Live Autonomous Systems) with learning objectives, lessons, practical code examples, video embeds, downloadable study PDFs, interactive quizzes, and assignments.
- **Student Portal**: Free registration and sign-in, course enrolment, lesson progress tracking, quiz attempts, project submissions, profile editing, and real client-side PDF certificate downloads (`jsPDF`).
- **SAI AI Tutor**: Powered by Google Gemini (`@google/genai` on the server via `/api/ai/tutor` and `/api/ai/quiz`) supporting topic explanations, debugging, prompt engineering, English conversation practice, quiz generation, and project guidance.
- **Admin Dashboard**: Claimable / secret-backed administrator portal to add/edit/delete courses, add modules and lessons (with video URLs and PDF resources), create quizzes and assignments, review submissions, manage students, issue or revoke certificates, publish announcements, and view academy analytics.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, Motion, jsPDF
- **Backend**: Express + TypeScript (`server.ts`) with persistent local JSON datastore (`data/db.json`), scrypt password hashing, HMAC-signed session cookies, and `@google/genai` server routes
- **Supabase Ready**: Includes `supabase/migrations/001_initial_schema.sql`, `supabase/seed.sql`, and `src/services/supabase.ts`

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (optional for basic usage; set `GEMINI_API_KEY` for live SAI AI Tutor and `ADMIN_PASSCODE` to lock admin sign-in to a secret):
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack development server on port 3000:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm run start
   ```

## Configuring Optional Supabase PostgreSQL

If you wish to connect an external Supabase project:
1. Run `supabase/migrations/001_initial_schema.sql` and `supabase/seed.sql` in your Supabase SQL Editor.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your environment variables.
