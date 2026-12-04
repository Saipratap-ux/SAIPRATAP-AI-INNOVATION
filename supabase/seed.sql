-- SAIPRATAP AI INNOVATION — Seed Catalog SQL for Supabase / PostgreSQL

insert into public.courses (id, slug, title, category, level, summary, description, duration, featured, is_free, price_inr, status)
values
  ('course-ai-unlocked', 'ai-unlocked', 'AI Unlocked: Complete 5-Module Mastery', 'AI Foundations', 'Beginner to Intermediate', 'Master AI foundations, generative AI toolkits, automation workflows, chatbots, and live autonomous systems.', 'A complete five-module curriculum taking you from neural foundations to deploying live autonomous agent systems at ₹0 cost.', '10 Weeks', true, true, 0, 'published'),
  ('course-ai-automation', 'ai-automation', 'AI Automation & Workflow Engineering', 'Automation', 'Intermediate', 'Design production webhooks, API orchestrations, CRM automations, and scheduled AI pipelines.', 'Build reliable multi-step business automations combining webhooks, structured LLM extraction, and error recovery.', '6 Weeks', true, true, 0, 'published'),
  ('course-ai-agents', 'ai-agents', 'AI Agents & Multi-Agent Architecture', 'AI Agents', 'Intermediate to Advanced', 'Engineer tool-calling agents, memory stores, RAG retrieval pipelines, and human-in-the-loop guardrails.', 'Learn practical agent loops, deterministic tool schemas, evaluation harnesses, and multi-agent task delegation.', '6 Weeks', true, true, 0, 'published'),
  ('course-generative-ai', 'generative-ai', 'Generative AI & Prompt Engineering', 'Generative AI', 'Beginner', 'Structured prompting, JSON schema outputs, multimodal analysis, and creative media workflows.', 'Go beyond basic chat prompts with systematic chain-of-thought, few-shot calibration, and multimodal pipelines.', '4 Weeks', false, true, 0, 'published'),
  ('course-deep-learning', 'deep-learning', 'Deep Learning & Neural Architectures', 'Deep Learning', 'Advanced', 'Backpropagation, transformers, attention mechanisms, fine-tuning, and model evaluation metrics.', 'Understand how modern transformer architectures train, attend across context windows, and optimize inference.', '8 Weeks', false, true, 0, 'published'),
  ('course-fullstack', 'fullstack-development', 'Full-Stack Engineering (TypeScript & APIs)', 'Full-Stack', 'Intermediate', 'Build end-to-end web systems with REST APIs, relational databases, authentication, and deployment.', 'Ship production-ready full-stack web applications with strict TypeScript contracts and server-side security.', '8 Weeks', true, true, 0, 'published'),
  ('course-react-nextjs', 'react-nextjs', 'React & Next.js Modern Frontend Systems', 'Frontend', 'Intermediate', 'Component architecture, state management, accessible interfaces, and App Router patterns.', 'Craft responsive, fast, accessible web interfaces using React, TypeScript, and Tailwind CSS.', '6 Weeks', false, true, 0, 'published'),
  ('course-spoken-english', 'spoken-english', 'Spoken English & Technical Communication', 'Communication', 'All Levels', 'Clear pronunciation, technical interview articulation, presentation fluency, and AI voice practice.', 'Develop confident spoken English for engineering interviews, client demos, and global teamwork.', '4 Weeks', false, true, 0, 'published')
on conflict (id) do nothing;

insert into public.announcements (title, body, category)
values
  ('AI Unlocked 5-Module Cohort Open (₹0 Free)', 'All five modules of AI Unlocked—including interactive quizzes, practical labs, and verified certificates—are open for free self-paced enrolment.', 'Curriculum'),
  ('90-Day AI Engineering Internship Applications', 'Students who complete AI Unlocked and submit two capstone projects qualify for free 90-Day Internship project reviews.', 'Internship')
on conflict do nothing;
