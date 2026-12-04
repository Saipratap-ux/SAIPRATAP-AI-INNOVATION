import type { Announcement, Course, CourseModule, Lesson, Quiz, Assignment } from '../src/types/index.ts';

export const SEED_COURSES: Course[] = [
  {
    id: 'course-ai-unlocked',
    slug: 'ai-unlocked',
    title: 'AI Unlocked: 5-Module Engineering Mastery',
    category: 'AI Foundations',
    level: 'Beginner to Intermediate',
    summary:
      'Go from foundational machine intelligence and structured prompting to production workflow automation, tool-calling AI agents, and live autonomous systems.',
    description:
      'Flagship five-module program of SAIPRATAP AI INNOVATION. Every lesson includes structured theory, runnable technical examples, video lectures, downloadable reference sheets, quizzes, and hands-on capstone builds at ₹0 cost.',
    duration: '10 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_ai_unlocked_1796360129852.jpg',
    featured: true,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-aiu-1',
        courseId: 'course-ai-unlocked',
        orderIndex: 1,
        title: 'MODULE 1: AI FOUNDATION',
        objectives: [
          'Distinguish classical rules-based software, supervised machine learning, and modern foundation models.',
          'Explain tokenization, vector embeddings, context windows, and transformer attention in plain engineering terms.',
          'Evaluate model trade-offs across latency, reasoning depth, determinism, and inference cost.'
        ],
        lessons: [
          {
            id: 'les-aiu-1-1',
            moduleId: 'mod-aiu-1',
            courseId: 'course-ai-unlocked',
            orderIndex: 1,
            title: 'How Modern Intelligence Models Work: Tokens, Vectors, and Transformers',
            durationMinutes: 22,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/zjkBMFhNj_g',
            resourcePdfTitle: 'Module 1 Study Sheet — Tokens, Embeddings & Attention',
            resourcePdfContent:
              'SAIPRATAP AI INNOVATION — AI UNLOCKED MODULE 1\n\n1. Tokenization converts text into sub-word integer IDs (~4 characters per English token).\n2. Embeddings map tokens into dense geometric vectors where semantic similarity equals cosine proximity.\n3. Self-Attention computes pairwise relevance weights across every token in the active context window.\n4. Next-Token Prediction samples calibrated probability distributions shaped by system instructions and structured schemas.',
            contentMarkdown: `Modern Large Language Models (LLMs) do not store a database of pre-written paragraphs. Instead, they predict the probability distribution of the next token conditioned on all prior tokens inside the context window.

### 1. From Text to Tokens
Before a model processes a prompt, a tokenizer splits input strings into sub-word units called **tokens**. Common words map to a single integer ID, while rare words or code symbols split into multiple pieces. Understanding token budgets is essential because latency, memory usage, and API limits scale directly with input and output token counts.

### 2. Dense Vector Embeddings
Each token ID is projected into a high-dimensional vector space (often 768 to 4,096 dimensions). In this space, concepts that appear in similar contexts cluster together—allowing vector search engines to retrieve relevant documentation by meaning rather than exact keyword overlap.

### 3. Self-Attention & Context Windows
Inside each transformer layer, **Self-Attention** allows every token to inspect other tokens in the prompt and dynamically weight which facts matter most for the current step. A larger context window lets you supply codebase files, policies, and schemas directly in working memory.`,
            practicalExample: `// Practical Example: Measuring token & context structure before sending a request
interface PromptBudget {
  systemTokens: number;
  contextTokens: number;
  maxResponseTokens: number;
}

function estimateTokens(text: string): number {
  return Math.ceil(text.trim().length / 4);
}

const systemPrompt = "Explain neural embeddings concisely for a first-year engineer.";
const budget: PromptBudget = {
  systemTokens: estimateTokens(systemPrompt),
  contextTokens: estimateTokens("Cosine similarity measures the angle between two embedding vectors."),
  maxResponseTokens: 400,
};

console.log("Total planned tokens:", budget.systemTokens + budget.contextTokens + budget.maxResponseTokens);`
          },
          {
            id: 'les-aiu-1-2',
            moduleId: 'mod-aiu-1',
            courseId: 'course-ai-unlocked',
            orderIndex: 2,
            title: 'AI System Architecture: Choosing Models, Grounding, and Evaluation',
            durationMinutes: 20,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/aircAruvnKk',
            resourcePdfTitle: 'Module 1 Lab Guide — Model Selection & Grounding Matrix',
            resourcePdfContent:
              'MODEL SELECTION MATRIX\n- Fast Routing / Summaries: Low-latency Flash models.\n- Complex Reasoning / Code Architecture: High-thinking reasoning models.\n- Grounding Rule: Always supply verified source snippets or tool outputs rather than relying on model memory for private business facts.',
            contentMarkdown: `Shipping reliable AI software requires treating the model as one component inside a deterministic system—never as magic.

### 1. Deterministic Code vs. Probabilistic Inference
Use deterministic code (validation schemas, SQL queries, math functions, permissions) wherever rules are exact. Reserve probabilistic model calls for ambiguity: classification, synthesis, natural-language translation, and unstructured document extraction.

### 2. Grounding Against Hallucinations
Models hallucinate when asked for private, recent, or unverified facts without context. **Grounding** solves this by retrieving authoritative records first (via database queries, vector search, or web/API lookups) and instructing the model to cite only the supplied context.

### 3. Building an Evaluation Harness
Never judge an AI feature by a single lucky demo prompt. Maintain a benchmark set of 15–25 realistic test cases—including edge cases and malformed inputs—and measure accuracy before and after every prompt change.`,
            practicalExample: `// Practical Example: Separating deterministic validation from probabilistic generation
interface StudyTopicRequest {
  topic: string;
  level: "beginner" | "intermediate" | "advanced";
}

function validateTopicRequest(input: unknown): StudyTopicRequest {
  if (!input || typeof input !== "object") {
    throw new Error("Request payload must be a JSON object.");
  }
  const { topic, level } = input as Record<string, unknown>;
  if (typeof topic !== "string" || topic.trim().length < 3) {
    throw new Error("Topic must be at least 3 characters.");
  }
  if (level !== "beginner" && level !== "intermediate" && level !== "advanced") {
    throw new Error("Level must be beginner, intermediate, or advanced.");
  }
  return { topic: topic.trim(), level };
}`
          }
        ],
        quiz: {
          id: 'quiz-aiu-1',
          moduleId: 'mod-aiu-1',
          courseId: 'course-ai-unlocked',
          title: 'Module 1 Assessment: AI Foundations',
          passingScore: 70,
          questions: [
            {
              id: 'q-1-1',
              prompt: 'Why do engineering teams use vector embeddings for knowledge search?',
              options: [
                'They compress video files into MP4 streams.',
                'They represent semantic meaning numerically so similar concepts can be retrieved by proximity.',
                'They bypass the need for any database storage.',
                'They guarantee 0ms network latency.'
              ],
              correctIndex: 1,
              explanation: 'Embeddings map text into dense vectors where semantic similarity corresponds to vector proximity.'
            },
            {
              id: 'q-1-2',
              prompt: 'What is the primary engineering purpose of grounding an LLM?',
              options: [
                'Making UI animations faster in CSS.',
                'Supplying verified external context so the model relies on real data rather than guessing.',
                'Disabling HTTPS on local servers.',
                'Removing all TypeScript interfaces.'
              ],
              correctIndex: 1,
              explanation: 'Grounding anchors responses in verified records or tool outputs, sharply reducing fabricated claims.'
            },
            {
              id: 'q-1-3',
              prompt: 'Which task belongs in deterministic code rather than a probabilistic LLM prompt?',
              options: [
                'Summarizing a three-page student essay.',
                'Checking whether an authenticated user owns a database record before deleting it.',
                'Drafting three study analogies for recursion.',
                'Translating feedback notes into simpler English.'
              ],
              correctIndex: 1,
              explanation: 'Authorization and permission checks must always be deterministic server-side code.'
            }
          ]
        },
        assignment: {
          id: 'assign-aiu-1',
          moduleId: 'mod-aiu-1',
          courseId: 'course-ai-unlocked',
          title: 'Module 1 Project: AI System Architecture Blueprint',
          instructions:
            'Choose one real problem in education, local commerce, or healthcare. Write a concise 4-part blueprint identifying: (1) deterministic rules, (2) LLM tasks, (3) grounding data sources, and (4) 5 evaluation test cases.',
          deliverableType: 'written_blueprint'
        }
      },
      {
        id: 'mod-aiu-2',
        courseId: 'course-ai-unlocked',
        orderIndex: 2,
        title: 'MODULE 2: GENERATIVE AI TOOLKIT',
        objectives: [
          'Author structured system instructions with role boundaries, constraints, and refusal rules.',
          'Enforce machine-readable JSON schemas with TypeScript validation.',
          'Design multimodal workflows combining text, code, and visual inspection.'
        ],
        lessons: [
          {
            id: 'les-aiu-2-1',
            moduleId: 'mod-aiu-2',
            courseId: 'course-ai-unlocked',
            orderIndex: 1,
            title: 'Structured Prompt Engineering & JSON Schema Contracts',
            durationMinutes: 25,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/jC4v5AS4RIM',
            resourcePdfTitle: 'Module 2 Reference — Structured Prompt & Schema Patterns',
            resourcePdfContent:
              'STRUCTURED PROMPT ANATOMY\n1. Role & Scope: Define exact persona and domain limits.\n2. Input Delimiters: Separate untrusted user text from instructions.\n3. Output Schema: Specify responseMimeType + strict JSON fields.\n4. Few-Shot Examples: Supply 2 concrete input/output pairs for edge cases.',
            contentMarkdown: `Moving from casual chat to engineering means treating prompts like typed API contracts.

### 1. The Four-Layer Prompt Specification
Every production prompt should clearly separate:
- **System Instruction**: Non-negotiable behavior, tone, formatting rules, and domain scope.
- **Task Context**: Grounded facts or user profile metadata retrieved by your server.
- **Few-Shot Demonstrations**: Concrete examples showing how to handle edge cases.
- **User Payload**: Untrusted input wrapped clearly so instructions inside user text cannot override system rules.

### 2. Enforcing JSON Outputs
When your frontend renders quiz questions, study plans, or extraction tables, raw prose breaks UI parsers. Configure structured JSON mode (responseMimeType: "application/json" with responseSchema) and validate the parsed result on your server before returning it to the browser.`,
            practicalExample: `// Practical Example: Structured quiz generation schema with @google/genai
import { GoogleGenAI, Type } from "@google/genai";

const quizSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          prompt: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING }
        }
      }
    }
  }
};
// Pass config: { responseMimeType: "application/json", responseSchema: quizSchema }`
          },
          {
            id: 'les-aiu-2-2',
            moduleId: 'mod-aiu-2',
            courseId: 'course-ai-unlocked',
            orderIndex: 2,
            title: 'Multimodal Generative Workflows: Text, Code & Visual Critique',
            durationMinutes: 19,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/kCc8FmEb1nY',
            resourcePdfTitle: 'Module 2 Lab — Multimodal Pipeline Checklist',
            resourcePdfContent:
              'MULTIMODAL PATTERNS\n- Always pair visual inputs with explicit inspection criteria.\n- Extract structured observations first, then synthesize recommendations.\n- Keep API keys strictly on the backend proxy route.',
            contentMarkdown: `Modern generative toolkits process text, screenshots, diagrams, and code together in a single reasoning pass.

### 1. Two-Pass Critique Pattern
Instead of asking a model to "improve this code or UI" in one vague sentence, split the workflow into two passes:
1. **Observation Pass**: List concrete defects against explicit engineering criteria (accessibility contrast, missing error handling, edge-case bugs).
2. **Revision Pass**: Generate the targeted patch addressing only the verified defects.

### 2. Server-Side Key Hygiene
Never ship secret API keys inside Vite VITE_* variables or browser bundles. Every generative call in your web application should go through your Express or serverless /api/* endpoint.`,
            practicalExample: `// Practical Example: Client calling a secure server-side AI endpoint
async function askTutor(topic: string, question: string) {
  const res = await fetch("/api/ai/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify({ mode: "topic", topic, prompt: question }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Tutor request failed");
  }
  return res.json();
}`
          }
        ],
        quiz: {
          id: 'quiz-aiu-2',
          moduleId: 'mod-aiu-2',
          courseId: 'course-ai-unlocked',
          title: 'Module 2 Assessment: Generative AI Toolkit',
          passingScore: 70,
          questions: [
            {
              id: 'q-2-1',
              prompt: 'Why should AI API calls be routed through a backend endpoint instead of directly from browser React code?',
              options: [
                'Browsers cannot make HTTP POST requests.',
                'It keeps secret API keys on the server and enables input validation and rate control.',
                'React forbids async/await inside components.',
                'JSON cannot be parsed in the browser.'
              ],
              correctIndex: 1,
              explanation: 'Routing AI calls through your server keeps secret credentials private and centralizes validation.'
            },
            {
              id: 'q-2-2',
              prompt: 'What is the main benefit of defining a responseSchema for generative outputs?',
              options: [
                'It guarantees predictable JSON keys and types for reliable UI rendering.',
                'It removes the need for CSS stylesheets.',
                'It automatically deploys the database.',
                'It doubles image resolution.'
              ],
              correctIndex: 0,
              explanation: 'Structured schemas ensure the model emits consistent, machine-parseable JSON.'
            }
          ]
        },
        assignment: {
          id: 'assign-aiu-2',
          moduleId: 'mod-aiu-2',
          courseId: 'course-ai-unlocked',
          title: 'Module 2 Lab: Build a Typed Prompt Template',
          instructions:
            'Design a system instruction and JSON schema for a study-note extractor that takes a messy lecture transcript and outputs key concepts, 3 flashcards, and 2 practice questions.',
          deliverableType: 'schema_submission'
        }
      },
      {
        id: 'mod-aiu-3',
        courseId: 'course-ai-unlocked',
        orderIndex: 3,
        title: 'MODULE 3: AI AUTOMATION',
        objectives: [
          'Connect webhooks, REST APIs, and scheduled triggers into multi-step workflows.',
          'Implement idempotency keys, retries with exponential backoff, and dead-letter logs.',
          'Build automated triage and notification pipelines without brittle manual steps.'
        ],
        lessons: [
          {
            id: 'les-aiu-3-1',
            moduleId: 'mod-aiu-3',
            courseId: 'course-ai-unlocked',
            orderIndex: 1,
            title: 'Event-Driven AI Pipelines: Webhooks, Retries & Idempotency',
            durationMinutes: 24,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/5sLYAQS9sWQ',
            resourcePdfTitle: 'Module 3 Playbook — Production Automation Patterns',
            resourcePdfContent:
              'RELIABLE AUTOMATION RULES\n1. Verify webhook signatures before parsing payloads.\n2. Use idempotency keys so duplicate webhook deliveries never send duplicate emails.\n3. Implement exponential backoff for transient 429/503 API errors.',
            contentMarkdown: `Automation turns isolated AI prompts into continuous business workflows—processing student inquiries, summarizing support tickets, or syncing CRM records while you sleep.

### 1. Trigger → Enrich → Decide → Act
Every clean automation follows four stages:
1. **Trigger**: A form submission, webhook event, or cron schedule starts the job.
2. **Enrich**: Fetch relevant user history or course records from your database.
3. **Decide**: Use deterministic rules or structured AI classification to route the task.
4. **Act**: Update records, send notifications, or log an escalation for human review.

### 2. Failure Recovery & Idempotency
External APIs occasionally rate-limit or time out. Always track processed event IDs (idempotency) and retry transient errors with jittered exponential backoff rather than crashing silently.`,
            practicalExample: `// Practical Example: Exponential backoff helper for automated AI workflows
async function withRetry<T>(task: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await task();
    } catch (error) {
      attempt += 1;
      if (attempt >= maxAttempts) throw error;
      const delayMs = Math.min(4000, 300 * Math.pow(2, attempt));
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}`
          },
          {
            id: 'les-aiu-3-2',
            moduleId: 'mod-aiu-3',
            courseId: 'course-ai-unlocked',
            orderIndex: 2,
            title: 'Automated Student Inquiry Triage & Structured Routing',
            durationMinutes: 18,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/LCEmiRjPEtQ',
            resourcePdfTitle: 'Module 3 Case Study — Automated Triage Pipeline',
            resourcePdfContent:
              'TRIAGE CLASSIFICATION\nInput: Free-text inquiry\nOutput: { category, urgency, suggestedOwner, draftReply }\nGuardrail: Never auto-send high-urgency billing or security replies without human confirmation.',
            contentMarkdown: `When hundreds of learners submit questions across courses, internships, and mentorship requests, structured AI triage saves hours daily while keeping humans in control of final responses.

### 1. Classification Before Action
Instead of generating an immediate auto-reply, first classify the inquiry into strict categories (\`curriculum\`, \`internship\`, \`technical_bug\`, \`partnership\`) and assign an urgency level.

### 2. Human-in-the-Loop Approval
High-impact actions—like issuing certificates, modifying grades, or sending official admissions notices—should queue a pre-drafted recommendation for an administrator to approve with one click.`,
            practicalExample: `// Practical Example: Deterministic routing after AI classification
type TicketCategory = "curriculum" | "internship" | "technical" | "general";

function routeInquiry(category: TicketCategory): string {
  switch (category) {
    case "internship":
      return "internship-review-queue";
    case "technical":
      return "engineering-support-queue";
    case "curriculum":
      return "academic-mentors-queue";
    default:
      return "community-desk";
  }
}`
          }
        ],
        quiz: {
          id: 'quiz-aiu-3',
          moduleId: 'mod-aiu-3',
          courseId: 'course-ai-unlocked',
          title: 'Module 3 Assessment: AI Automation',
          passingScore: 70,
          questions: [
            {
              id: 'q-3-1',
              prompt: 'What problem does an idempotency key solve in webhook-driven automations?',
              options: [
                'It prevents duplicate side effects when the same webhook event arrives twice.',
                'It increases font size on mobile devices.',
                'It replaces PostgreSQL tables with CSS.',
                'It disables authentication checks.'
              ],
              correctIndex: 0,
              explanation: 'Idempotency keys let workers recognize already-processed events and avoid duplicate actions.'
            },
            {
              id: 'q-3-2',
              prompt: 'Why use exponential backoff when retrying failed API calls?',
              options: [
                'To flood the upstream server faster.',
                'To space out retries progressively so rate-limited services can recover.',
                'To skip error logging.',
                'To store passwords in plain text.'
              ],
              correctIndex: 1,
              explanation: 'Exponential backoff spaces out retry delays to avoid amplifying congestion during outages or rate limits.'
            }
          ]
        },
        assignment: {
          id: 'assign-aiu-3',
          moduleId: 'mod-aiu-3',
          courseId: 'course-ai-unlocked',
          title: 'Module 3 Project: Automated Onboarding Workflow',
          instructions:
            'Map out a 4-stage automated workflow triggered when a new student enrolls in AI Unlocked, including retry logic and human escalation rules.',
          deliverableType: 'workflow_spec'
        }
      },
      {
        id: 'mod-aiu-4',
        courseId: 'course-ai-unlocked',
        orderIndex: 4,
        title: 'MODULE 4: AI CHATBOTS AND AI AGENTS',
        objectives: [
          'Contrast single-turn chatbots with tool-calling agents that observe, plan, and act.',
          'Define strict JSON function declarations and validate every tool argument on the server.',
          'Manage multi-turn memory, session state, and token-safe conversation summarization.'
        ],
        lessons: [
          {
            id: 'les-aiu-4-1',
            moduleId: 'mod-aiu-4',
            courseId: 'course-ai-unlocked',
            orderIndex: 1,
            title: 'Tool Calling & Function Declarations for Real Agents',
            durationMinutes: 26,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/sal78ACtGTc',
            resourcePdfTitle: 'Module 4 Guide — Designing Safe Tool-Calling Agents',
            resourcePdfContent:
              'AGENT TOOL DESIGN\n1. Keep each tool narrow and single-purpose.\n2. Validate every parameter generated by the model before executing DB queries.\n3. Enforce step caps (maxSteps = 5) to prevent infinite agent loops.',
            contentMarkdown: `A chatbot only returns text. An **AI Agent** can inspect state, invoke typed tools (searching course syllabi, checking quiz scores, drafting study plans), read the tool results, and decide the next step.

### 1. The ReAct Loop (Reason → Act → Observe)
An agent runs a bounded loop:
- **Reason**: Decide whether it already has enough information or needs a tool call.
- **Act**: Emit a structured function name + JSON arguments.
- **Observe**: Receive the verified tool output from your server and synthesize the final answer.

### 2. Guardrails on Tool Execution
Treat tool arguments emitted by a model as untrusted input. Enforce allowlists, user ownership checks (userId === req.user.id), and maximum loop iterations on the server.`,
            practicalExample: `// Practical Example: Bounded tool-calling dispatcher
const MAX_AGENT_STEPS = 4;

type ToolHandler = (args: Record<string, unknown>, userId: string) => Promise<unknown>;

const safeTools: Record<string, ToolHandler> = {
  getEnrollmentProgress: async (_args, userId) => {
    return { userId, completedLessons: 6, totalLessons: 10 };
  },
};

async function executeSafeTool(name: string, args: Record<string, unknown>, userId: string) {
  const handler = safeTools[name];
  if (!handler) throw new Error("Requested tool is not allowlisted.");
  return handler(args, userId);
}`
          },
          {
            id: 'les-aiu-4-2',
            moduleId: 'mod-aiu-4',
            courseId: 'course-ai-unlocked',
            orderIndex: 2,
            title: 'Conversational Memory, RAG & Domain-Scoped Assistants',
            durationMinutes: 21,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/T-D1OfcDW1M',
            resourcePdfTitle: 'Module 4 Reference — Memory & Retrieval Architecture',
            resourcePdfContent:
              'MEMORY TIERS\n- Short-term: Last N messages in active session.\n- Working Summary: Periodic compressed recap of user goals.\n- Long-term Knowledge (RAG): Indexed course documents retrieved per query.',
            contentMarkdown: `Long-running tutoring assistants need memory that stays accurate without blowing through token budgets.

### 1. Sliding Window + Rolling Summary
Instead of resending 100 past messages on every turn, keep the most recent 6–10 turns verbatim and maintain a concise rolling summary of the student's current module, weak topics, and learning goal.

### 2. Retrieval-Augmented Generation (RAG)
Before answering a question about a specific lesson, query your course knowledge store for the top relevant paragraphs and inject them into the turn context so the tutor cites exact curriculum definitions.`,
            practicalExample: `// Practical Example: Trimming conversation history safely
interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

function buildBoundedHistory(turns: ChatTurn[], maxTurns = 8): ChatTurn[] {
  if (turns.length <= maxTurns) return turns;
  return turns.slice(turns.length - maxTurns);
}`
          }
        ],
        quiz: {
          id: 'quiz-aiu-4',
          moduleId: 'mod-aiu-4',
          courseId: 'course-ai-unlocked',
          title: 'Module 4 Assessment: Chatbots & AI Agents',
          passingScore: 70,
          questions: [
            {
              id: 'q-4-1',
              prompt: 'What distinguishes a tool-calling AI agent from a basic text chatbot?',
              options: [
                'An agent uses brighter CSS gradients.',
                'An agent can invoke server-validated functions, inspect real results, and iterate within a loop.',
                'An agent never needs system instructions.',
                'An agent runs without any backend.'
              ],
              correctIndex: 1,
              explanation: 'Tool-calling agents interact with external state and functions across a bounded Reason-Act-Observe loop.'
            },
            {
              id: 'q-4-2',
              prompt: 'Why should an agent loop always enforce a maximum step limit?',
              options: [
                'To prevent runaway loops, excessive latency, and unexpected API usage.',
                'To prevent React Router from rendering.',
                'To disable JSON parsing.',
                'To hide validation errors.'
              ],
              correctIndex: 0,
              explanation: 'A strict step cap protects against infinite tool-call cycles when a task cannot be resolved.'
            }
          ]
        },
        assignment: {
          id: 'assign-aiu-4',
          moduleId: 'mod-aiu-4',
          courseId: 'course-ai-unlocked',
          title: 'Module 4 Build: Domain Tutor Tool Specification',
          instructions:
            'Write the tool definitions (name, parameters, permission check) for an AI study assistant that can look up a student’s incomplete lessons and generate a 3-day study schedule.',
          deliverableType: 'agent_spec'
        }
      },
      {
        id: 'mod-aiu-5',
        courseId: 'course-ai-unlocked',
        orderIndex: 5,
        title: 'MODULE 5: LIVE AUTONOMOUS SYSTEMS',
        objectives: [
          'Architect multi-agent pipelines with planner, executor, and verifier separation.',
          'Implement safety guardrails, audit logging, and human approval checkpoints.',
          'Deploy, monitor, and maintain live AI systems in production.'
        ],
        lessons: [
          {
            id: 'les-aiu-5-1',
            moduleId: 'mod-aiu-5',
            courseId: 'course-ai-unlocked',
            orderIndex: 1,
            title: 'Multi-Agent Orchestration: Planner, Worker & Verifier Loops',
            durationMinutes: 25,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/qYNweeDHiyU',
            resourcePdfTitle: 'Module 5 Blueprint — Autonomous System Safety & Verification',
            resourcePdfContent:
              'AUTONOMOUS GUARDRAILS\n1. Separate generation from verification.\n2. Enforce least-privilege tool scopes per worker.\n3. Require explicit human sign-off for irreversible actions (deletions, payouts, official certificates).',
            contentMarkdown: `Autonomous systems coordinate multiple specialized steps without constant human prompting—making verification and blast-radius limits mandatory.

### 1. Planner, Worker, Verifier Pattern
- **Planner**: Breaks a complex objective (e.g., auditing a repository or preparing a cohort report) into explicit, inspectable sub-tasks.
- **Workers**: Execute narrow tools with least-privilege permissions.
- **Verifier**: Checks outputs against deterministic tests, schema rules, or rubric criteria before finalizing.

### 2. Circuit Breakers & Audit Trails
Every autonomous run must record what tool ran, with what inputs, and why. Add circuit breakers that pause execution immediately when error rates spike or confidence drops below threshold.`,
            practicalExample: `// Practical Example: Verifier gate before committing an autonomous action
interface CandidateReport {
  summary: string;
  citedSources: string[];
}

function verifyCandidateReport(report: CandidateReport): { ok: boolean; reason?: string } {
  if (report.summary.trim().length < 40) {
    return { ok: false, reason: "Summary too brief to meet quality threshold." };
  }
  if (report.citedSources.length === 0) {
    return { ok: false, reason: "Autonomous report requires at least one verified source." };
  }
  return { ok: true };
}`
          },
          {
            id: 'les-aiu-5-2',
            moduleId: 'mod-aiu-5',
            courseId: 'course-ai-unlocked',
            orderIndex: 2,
            title: 'Production Deployment, Observability & Capstone Launch',
            durationMinutes: 23,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/bZQun8Y4L2A',
            resourcePdfTitle: 'Module 5 Launch Checklist — Production AI Readiness',
            resourcePdfContent:
              'PRODUCTION LAUNCH CHECKLIST\n[x] Environment secrets stored server-side only\n[x] Rate limits & request validation active\n[x] Graceful fallback UI when upstream AI times out\n[x] End-to-end build & mobile responsiveness verified',
            contentMarkdown: `Shipping an AI system to real learners or customers means designing for uptime, latency, cost predictability, and clear user feedback.

### 1. Graceful Degradation
If an upstream AI provider times out or hits a quota ceiling, your application must stay usable: surface a clear, honest message and offer deterministic alternatives (like curriculum reference notes or saved study guides).

### 2. Capstone Integration
By completing all 5 modules of **AI Unlocked**, passing the module assessments, and submitting your capstone blueprint, you unlock your verified **SAIPRATAP AI INNOVATION** completion certificate.`,
            practicalExample: `// Practical Example: Production health & graceful error propagation
app.post("/api/ai/tutor", async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "AI Tutor requires GEMINI_API_KEY configured on the server.",
    });
  }
  // Proceed with verified request...
});`
          }
        ],
        quiz: {
          id: 'quiz-aiu-5',
          moduleId: 'mod-aiu-5',
          courseId: 'course-ai-unlocked',
          title: 'Module 5 Final Assessment: Live Autonomous Systems',
          passingScore: 70,
          questions: [
            {
              id: 'q-5-1',
              prompt: 'Why does the Planner-Worker-Verifier architecture improve autonomous reliability?',
              options: [
                'It eliminates the need for tests.',
                'Separating execution from independent verification catches defects before final actions occur.',
                'It runs exclusively in browser localStorage.',
                'It bypasses server authorization.'
              ],
              correctIndex: 1,
              explanation: 'Independent verification ensures outputs meet deterministic rules and citations before side effects commit.'
            },
            {
              id: 'q-5-2',
              prompt: 'What is the proper behavior when an upstream AI API is unavailable?',
              options: [
                'Crash the entire web page with an unhandled exception.',
                'Return a clear error message and keep core deterministic learning features accessible.',
                'Expose the secret API key in the browser console.',
                'Fabricate a fake AI response silently.'
              ],
              correctIndex: 1,
              explanation: 'Honest error reporting plus functional deterministic features keeps the platform trustworthy and usable.'
            }
          ]
        },
        assignment: {
          id: 'assign-aiu-5',
          moduleId: 'mod-aiu-5',
          courseId: 'course-ai-unlocked',
          title: 'Module 5 Capstone: Autonomous System Launch Proposal',
          instructions:
            'Submit a GitHub repository URL or architecture writeup for a complete end-to-end AI application combining a structured UI, backend endpoint, safety verifier, and evaluation checklist.',
          deliverableType: 'capstone_url'
        }
      }
    ]
  },
  {
    id: 'course-ai-automation',
    slug: 'ai-automation',
    title: 'AI Automation & Workflow Engineering',
    category: 'Automation',
    level: 'Intermediate',
    summary: 'Design webhooks, CRM orchestrations, document extraction pipelines, and fault-tolerant scheduled workflows.',
    description: 'Learn how to connect APIs, structured LLM extraction, and deterministic routing into dependable business automations.',
    duration: '6 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_automation_agents_1796360129467.jpg',
    featured: true,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-auto-1',
        courseId: 'course-ai-automation',
        orderIndex: 1,
        title: 'MODULE 1: WEBHOOKS & DATA PIPELINES',
        objectives: [
          'Build authenticated webhook receivers with signature verification.',
          'Normalize incoming payloads into typed TypeScript objects.'
        ],
        lessons: [
          {
            id: 'les-auto-1-1',
            moduleId: 'mod-auto-1',
            courseId: 'course-ai-automation',
            orderIndex: 1,
            title: 'Designing Idempotent Webhook Receivers',
            durationMinutes: 20,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/5sLYAQS9sWQ',
            resourcePdfTitle: 'Automation Sheet — Webhook Security & Idempotency',
            resourcePdfContent: 'Always verify HMAC headers before processing webhook payloads and deduplicate by event_id.',
            contentMarkdown: `Webhooks allow external platforms (forms, payment providers, Git repositories) to push events to your backend in real time.\n\n### Core Safeguards\n1. Verify cryptographic signatures against the raw request body.\n2. Return HTTP 200 promptly and process heavy AI extraction asynchronously.\n3. Record processed event IDs so retries never trigger duplicate actions.`,
            practicalExample: `function isDuplicateEvent(seenIds: Set<string>, eventId: string): boolean {
  if (seenIds.has(eventId)) return true;
  seenIds.add(eventId);
  return false;
}`
          },
          {
            id: 'les-auto-1-2',
            moduleId: 'mod-auto-1',
            courseId: 'course-ai-automation',
            orderIndex: 2,
            title: 'CRM & Spreadsheet Sync Automation Lab',
            durationMinutes: 25,
            contentStatus: 'needs_content',
            videoUrl: '',
            resourcePdfTitle: '',
            resourcePdfContent: '',
            contentMarkdown: 'This advanced lab lesson is scheduled in the curriculum and marked as awaiting full lab writeup and video recording.',
            practicalExample: '// Lab exercise in authoring — check back or ask SAI AI Tutor for a custom walkthrough.'
          }
        ],
        quiz: {
          id: 'quiz-auto-1',
          moduleId: 'mod-auto-1',
          courseId: 'course-ai-automation',
          title: 'Automation Fundamentals Check',
          passingScore: 70,
          questions: [
            {
              id: 'q-auto-1',
              prompt: 'Why should webhook handlers verify signatures before running AI jobs?',
              options: [
                'To ensure the payload truly came from the trusted sender and was not forged.',
                'To convert JSON into CSS.',
                'To bypass HTTPS.',
                'To slow down response times.'
              ],
              correctIndex: 0,
              explanation: 'Signature verification prevents unauthorized callers from triggering expensive or privileged workflows.'
            }
          ]
        }
      }
    ]
  },
  {
    id: 'course-ai-agents',
    slug: 'ai-agents',
    title: 'AI Agents & Multi-Agent Architecture',
    category: 'AI Agents',
    level: 'Intermediate to Advanced',
    summary: 'Build tool-calling agents, semantic retrieval memory, and multi-agent verification pipelines.',
    description: 'Deep dive into autonomous reasoning loops, safe tool execution boundaries, and evaluation suites for agentic software.',
    duration: '6 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_automation_agents_1796360129467.jpg',
    featured: true,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-agt-1',
        courseId: 'course-ai-agents',
        orderIndex: 1,
        title: 'MODULE 1: AGENT LOOPS & TOOL SCHEMAS',
        objectives: [
          'Define strict typed function declarations for external tools.',
          'Implement bounded execution loops with deterministic verification.'
        ],
        lessons: [
          {
            id: 'les-agt-1-1',
            moduleId: 'mod-agt-1',
            courseId: 'course-ai-agents',
            orderIndex: 1,
            title: 'Building Bounded Tool-Calling Loops in TypeScript',
            durationMinutes: 24,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/sal78ACtGTc',
            resourcePdfTitle: 'Agent Engineering — Tool Loop Architecture',
            resourcePdfContent: 'Bound every agent loop with maxIterations, typed tool schemas, and explicit server authorization.',
            contentMarkdown: `An agent becomes dependable when every tool call passes through typed validation and strict permission scopes.\n\n### Key Principles\n- Expose read tools freely; gate write tools behind confirmation.\n- Return structured error objects to the model when a tool fails so it can recover gracefully.`,
            practicalExample: `interface ToolResult { ok: boolean; data?: unknown; error?: string; }
async function runSafeLookup(query: string): Promise<ToolResult> {
  if (!query.trim()) return { ok: false, error: "Query cannot be empty." };
  return { ok: true, data: { matchedCourse: "AI Unlocked" } };
}`
          },
          {
            id: 'les-agt-1-2',
            moduleId: 'mod-agt-1',
            courseId: 'course-ai-agents',
            orderIndex: 2,
            title: 'Multi-Agent Consensus & Evaluation Harness',
            durationMinutes: 30,
            contentStatus: 'needs_content',
            videoUrl: '',
            resourcePdfTitle: '',
            resourcePdfContent: '',
            contentMarkdown: 'Lesson syllabus published; full interactive lab and video walkthrough are marked as needing content.',
            practicalExample: '// Syllabus preview — ask SAI AI Tutor to generate practice scenarios for multi-agent evaluation.'
          }
        ]
      }
    ]
  },
  {
    id: 'course-generative-ai',
    slug: 'generative-ai',
    title: 'Generative AI & Prompt Engineering',
    category: 'Generative AI',
    level: 'Beginner',
    summary: 'Master structured prompting, chain-of-thought reasoning, JSON schemas, and multimodal workflows.',
    description: 'Practical techniques for turning generative models into reliable software components across text, code, and media.',
    duration: '4 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_ai_unlocked_1796360129852.jpg',
    featured: false,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-gen-1',
        courseId: 'course-generative-ai',
        orderIndex: 1,
        title: 'MODULE 1: PRECISION PROMPTING',
        objectives: ['Write unambiguous system instructions.', 'Apply few-shot prompting for consistent formatting.'],
        lessons: [
          {
            id: 'les-gen-1-1',
            moduleId: 'mod-gen-1',
            courseId: 'course-generative-ai',
            orderIndex: 1,
            title: 'Few-Shot Calibration & Output Constraints',
            durationMinutes: 18,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/jC4v5AS4RIM',
            resourcePdfTitle: 'Prompt Engineering Cheat Sheet',
            resourcePdfContent: 'Use 2-3 high-signal examples, explicit boundaries, and clear formatting constraints.',
            contentMarkdown: `Clear prompts eliminate ambiguity before the first token is generated.\n\n### Technique\nPair explicit constraints ("maximum 3 bullet points, cite exact figures") with 2 concrete examples showing edge-case handling.`,
            practicalExample: `const systemInstruction = "Classify support tickets into billing, technical, or curriculum. Return JSON only.";`
          }
        ]
      }
    ]
  },
  {
    id: 'course-deep-learning',
    slug: 'deep-learning',
    title: 'Deep Learning & Neural Architectures',
    category: 'Deep Learning',
    level: 'Advanced',
    summary: 'Explore gradient descent, backpropagation, convolutional layers, and transformer attention math.',
    description: 'Build intuition and mathematical clarity around how neural networks learn representations from data.',
    duration: '8 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_ai_unlocked_1796360129852.jpg',
    featured: false,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-dl-1',
        courseId: 'course-deep-learning',
        orderIndex: 1,
        title: 'MODULE 1: NEURAL NETWORKS & BACKPROPAGATION',
        objectives: ['Understand loss landscapes and gradient updates.', 'Explain activation functions and regularization.'],
        lessons: [
          {
            id: 'les-dl-1-1',
            moduleId: 'mod-dl-1',
            courseId: 'course-deep-learning',
            orderIndex: 1,
            title: 'Gradient Descent & Backpropagation Intuition',
            durationMinutes: 28,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/aircAruvnKk',
            resourcePdfTitle: 'Deep Learning Notes — Gradients & Chain Rule',
            resourcePdfContent: 'Backpropagation applies the multivariable chain rule to update network weights opposite the loss gradient.',
            contentMarkdown: `Neural networks learn by measuring prediction error with a loss function and nudging weights in the direction that reduces error.\n\n### Key Concepts\n- **Forward Pass**: Compute layer activations from inputs.\n- **Loss**: Quantify divergence from ground truth.\n- **Backward Pass**: Propagate gradients via the chain rule.`,
            practicalExample: `// Single scalar gradient descent step
let weight = 0.8;
const learningRate = 0.05;
const gradient = 2 * (weight - 1.5);
weight = weight - learningRate * gradient;
console.log("Updated weight:", weight);`
          },
          {
            id: 'les-dl-1-2',
            moduleId: 'mod-dl-1',
            courseId: 'course-deep-learning',
            orderIndex: 2,
            title: 'Scaled Dot-Product Attention Implementation',
            durationMinutes: 32,
            contentStatus: 'needs_content',
            videoUrl: '',
            resourcePdfTitle: '',
            resourcePdfContent: '',
            contentMarkdown: 'Module syllabus outline published; full PyTorch walkthrough is marked as needing content.',
            practicalExample: '// Content authoring in progress.'
          }
        ]
      }
    ]
  },
  {
    id: 'course-fullstack',
    slug: 'fullstack-development',
    title: 'Full-Stack Development (TypeScript, APIs & SQL)',
    category: 'Full-Stack',
    level: 'Intermediate',
    summary: 'Ship complete web systems with Express APIs, PostgreSQL schemas, authentication, and production builds.',
    description: 'End-to-end engineering track covering REST API design, relational modeling, cryptographic auth, and cloud deployment.',
    duration: '8 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_fullstack_react_1796360130065.jpg',
    featured: true,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-fs-1',
        courseId: 'course-fullstack',
        orderIndex: 1,
        title: 'MODULE 1: API CONTRACTS & RELATIONAL DATA',
        objectives: ['Design REST endpoints with clean status codes.', 'Enforce server-side auth and parameterized SQL queries.'],
        lessons: [
          {
            id: 'les-fs-1-1',
            moduleId: 'mod-fs-1',
            courseId: 'course-fullstack',
            orderIndex: 1,
            title: 'Type-Safe Express Endpoints & Password Hashing',
            durationMinutes: 25,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/SccSCuHhOw0',
            resourcePdfTitle: 'Full-Stack Security & API Guide',
            resourcePdfContent: 'Always hash passwords with per-user salts using scrypt/bcrypt and validate request bodies before database writes.',
            contentMarkdown: `Reliable full-stack apps enforce clean boundaries between browser UI, API validation, and persistent storage.\n\n### Auth Essentials\n- Never store plaintext passwords.\n- Derive salted hashes with \`crypto.scryptSync\`.\n- Verify permissions on every protected route.`,
            practicalExample: `import crypto from "node:crypto";
function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return \`\${salt}:\${hash}\`;
}`
          }
        ]
      }
    ]
  },
  {
    id: 'course-react-nextjs',
    slug: 'react-nextjs',
    title: 'React & Next.js Modern Frontend Engineering',
    category: 'Frontend',
    level: 'Intermediate',
    summary: 'Build accessible, responsive interfaces with React hooks, TypeScript, routing, and Tailwind CSS.',
    description: 'Master component composition, state architecture, keyboard accessibility, and high-performance responsive layouts.',
    duration: '6 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/course_fullstack_react_1796360130065.jpg',
    featured: false,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-rn-1',
        courseId: 'course-react-nextjs',
        orderIndex: 1,
        title: 'MODULE 1: COMPONENT ARCHITECTURE & STATE',
        objectives: ['Model clean TypeScript props.', 'Build responsive mobile-first layouts with Tailwind CSS.'],
        lessons: [
          {
            id: 'les-rn-1-1',
            moduleId: 'mod-rn-1',
            courseId: 'course-react-nextjs',
            orderIndex: 1,
            title: 'Custom Hooks & Clean Data Fetching Patterns',
            durationMinutes: 22,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/TNhaISOUy6Q',
            resourcePdfTitle: 'React Patterns Reference',
            resourcePdfContent: 'Handle loading, error, and empty states explicitly in every async view.',
            contentMarkdown: `Great React code separates data fetching, state transitions, and pure presentation.\n\n### State Completeness\nEvery remote view needs four states: Loading skeleton, Error recovery, Empty call-to-action, and Populated view.`,
            practicalExample: `function useToggle(initial = false) {
  const [value, setValue] = React.useState(initial);
  const toggle = React.useCallback(() => setValue((v) => !v), []);
  return [value, toggle] as const;
}`
          }
        ]
      }
    ]
  },
  {
    id: 'course-spoken-english',
    slug: 'spoken-english',
    title: 'Spoken English & Technical Communication',
    category: 'Communication',
    level: 'All Levels',
    summary: 'Build fluent spoken English for technical interviews, architecture walkthroughs, and global engineering teams.',
    description: 'Practical communication drills, crisp technical explanation frameworks, and live practice inside the SAI AI Tutor.',
    duration: '4 Weeks · Self-Paced',
    imageUrl: '/src/assets/images/bootcamp_mentorship_1796360130113.jpg',
    featured: false,
    isFree: true,
    priceInr: 0,
    status: 'published',
    modules: [
      {
        id: 'mod-eng-1',
        courseId: 'course-spoken-english',
        orderIndex: 1,
        title: 'MODULE 1: TECHNICAL FLUENCY & INTERVIEW CLARITY',
        objectives: ['Structure technical explanations using Context → Action → Result.', 'Eliminate filler phrases during live demos.'],
        lessons: [
          {
            id: 'les-eng-1-1',
            moduleId: 'mod-eng-1',
            courseId: 'course-spoken-english',
            orderIndex: 1,
            title: 'Explaining Complex Systems Clearly in 60 Seconds',
            durationMinutes: 16,
            contentStatus: 'complete',
            videoUrl: 'https://www.youtube.com/embed/HAnw168huqA',
            resourcePdfTitle: 'Communication Playbook — 60-Second Architecture Pitch',
            resourcePdfContent: 'Structure: 1. Problem solved (10s), 2. Core mechanism (25s), 3. Measurable outcome (15s), 4. Trade-off (10s).',
            contentMarkdown: `Strong engineering skills multiply in impact when you can explain your architecture calmly and clearly to teammates and interviewers.\n\n### The 4-Step Explanation Frame\n1. **Problem**: What user need did you solve?\n2. **Mechanism**: How do the frontend, backend, and database interact?\n3. **Outcome**: What improved?\n4. **Trade-off**: What would you refine next?`,
            practicalExample: `Practice Script: "I built a full-stack AI study platform using React, Express, and Gemini. Student progress is persisted server-side, and PDF certificates verify via unique serial codes."`
          }
        ]
      }
    ]
  }
];

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'AI Unlocked 5-Module Curriculum Live (₹0 Free)',
    body: 'All five modules of AI Unlocked—including interactive quizzes, practical assignments, downloadable PDF study sheets, and free verified certificates—are open for self-paced enrolment.',
    category: 'Curriculum',
    publishedAt: new Date('2026-12-01T09:00:00Z').toISOString()
  },
  {
    id: 'ann-2',
    title: '90-Day AI Engineering Internship Cohort',
    body: 'Learners who finish AI Unlocked and submit a working capstone project qualify for project mentorship and portfolio code reviews in our 90-Day Internship track.',
    category: 'Internship',
    publishedAt: new Date('2026-12-02T11:30:00Z').toISOString()
  }
];

export function countAllLessons(courses: Course[]): Lesson[] {
  return courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
}

export function findModuleById(courses: Course[], moduleId: string): CourseModule | undefined {
  for (const c of courses) {
    const mod = c.modules.find((m) => m.id === moduleId);
    if (mod) return mod;
  }
  return undefined;
}

export function findQuizById(courses: Course[], quizId: string): Quiz | undefined {
  for (const c of courses) {
    for (const m of c.modules) {
      if (m.quiz && m.quiz.id === quizId) return m.quiz;
    }
  }
  return undefined;
}

export function findAssignmentById(courses: Course[], assignmentId: string): Assignment | undefined {
  for (const c of courses) {
    for (const m of c.modules) {
      if (m.assignment && m.assignment.id === assignmentId) return m.assignment;
    }
  }
  return undefined;
}
