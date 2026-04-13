# STUDIOUS — FINAL FEATURE SPECIFICATIONS
## Cross-Referenced Synthesis of 5 AI Research Sources
### Production-Ready Build Document

---

## EXECUTIVE SUMMARY

This document synthesizes research from **5 AI sources** analyzing **80+ competitor apps** to create final, buildable specifications for Studious — a Life OS for Indian CS students.

### Research Sources Cross-Referenced:
1. **Kimi Research** (80+ sources) — Comprehensive competitor analysis
2. **Deepseek Analysis** — Technical implementation focus with time estimates
3. **Gemini Blueprint** — Architectural and psychological depth
4. **Grok Specification** — Concise, production-focused specs
5. **"Buildable Blueprint" PDF** — Full ecosystem integration

### Key Consensus Findings:
| Finding | Sources Agreeing | Confidence |
|---------|------------------|------------|
| Readiness Score: 0-100, proxy-based (no wearables) | 5/5 | HIGH |
| Morning Brief: 3-5 bullets max | 5/5 | HIGH |
| Tasks: Energy-level classification essential | 5/5 | HIGH |
| Focus Mode: 90-min default (ultradian rhythm) | 5/5 | HIGH |
| Diary: AI extraction via Groq LLM | 5/5 | HIGH |
| Streaks: Separate from daily goals (Duolingo lesson) | 4/5 | HIGH |
| Quick Capture: NLP via Groq, Cmd+K shortcut | 5/5 | HIGH |

### Hallucinated Features (REJECTED):
- ~~True HRV/biometric tracking~~ (no wearables in MVP)
- ~~Bank API integration~~ (Indian banks restrict this; use SMS parsing)
- ~~Auto-calendar blocking~~ (Motion-style; too complex for MVP)
- ~~Social leaderboards~~ (consensus: harmful for mental health)
- ~~AI writing diary entries~~ (violates authenticity principle)

---

## IMPLEMENTATION PRIORITY: START WITH DASHBOARD

**Rationale**: Dashboard has the strongest research consensus, clearest scope, and serves as the integration point for all other features. Building it first establishes the app's "nervous system."

| Feature | Research Strength | Implementation Complexity | Priority |
|---------|-------------------|---------------------------|----------|
| **Dashboard** | ★★★★★ | Medium | **1st** |
| Tasks | ★★★★★ | Medium | 2nd |
| Focus Mode | ★★★★☆ | Medium | 3rd |
| Diary | ★★★★☆ | Medium | 4th |
| Habits | ★★★★☆ | Low | 5th |
| Goals | ★★★★☆ | Medium | 6th |
| Analytics | ★★★☆☆ | High | 7th |
| AI Manager | ★★★★☆ | High | 8th (background) |
| Finance | ★★★☆☆ | Medium | 9th |

---

## FEATURE 1: DASHBOARD (IMPLEMENT FIRST)

### Core Philosophy (All Sources Agree)
The Dashboard is **not a homepage** — it is the user's daily operating command center that answers three questions instantly:
1. "How am I doing?" (Readiness Score)
2. "What matters today?" (Morning Brief + Priorities)
3. "What does my system know that I don't?" (Insights, PRs, On This Day)

**Key Principle**: "Accurate but kind" — never lie about reality, but frame it supportively.

### Research Synthesis: Best Implementations

| Component | Primary Source | Key Insight |
|-----------|----------------|-------------|
| Readiness Score | WHOOP + Oura | 0-100 scale, weighted components, "Why" explanation |
| Morning Brief | Motion + Sunsama | 3-5 bullets max, AI-ranked priorities, supportive tone |
| Today View | Things 3 | Auto + manual, capped at 5-7 tasks, energy-aware sorting |
| Quick Capture | Things 3 NLP + Roam | Cmd+K, Groq LLM parsing, multi-entity capture |
| Streaks | Duolingo | Separate from daily goals, freeze allowed, no pressure |
| On This Day | Day One | Anniversary-based, sentiment filtering, opt-out per entry |

### MUST HAVE (MVP) — All Sources Agree

#### 1. Readiness Score (0-100)
**Formula (Consensus from 4/5 sources):**
```
Readiness = (Mood × 0.25) + (Sleep × 0.25) + (Focus_Rate × 0.25) + (Habit_Rate × 0.25)
```

**Inputs:**
- Mood: Self-reported 1-5 (from Diary or quick check-in)
- Sleep: Hours tracked or quality 1-5
- Focus_Rate: Yesterday's focus session completion %
- Habit_Rate: Yesterday's habit completion %

**Display:**
- Large number (0-100)
- Label: "Strong" (66-100) / "Moderate" (33-65) / "Rest" (0-32)
- Color: Green / Yellow / Red gradient ring
- **Must include**: "Why?" tooltip showing primary factor
- Disclaimer: "Based on your inputs — not medical advice"

**Tone by Score:**
- Green (80+): "You're ready. Today's a good day for important work." (calm, no exclamation)
- Yellow (50-79): "Moderate energy today. Consider pacing yourself." (permission to reduce)
- Red (<50): "Rest recommended. Your system suggests lighter work or a break." (no shame)

#### 2. Morning Brief (3-5 Bullets)
**Structure (Consensus):**
```
📌 Today's priority: [Task Title] — [Reason: "due tomorrow" / "aligned with Goal X"]

💡 Insight: [AI-generated pattern, e.g., "Your focus is best 10am-12pm"]

🎉 Win: [Celebration, e.g., "4-day focus streak — your longest this month!"]
```

**Data Sources:**
- Tasks: Due today, high priority, linked to active goals
- Goals: Velocity, approaching deadlines
- Habits: Streak status, completion rate
- Diary: Mood trend, recent entries
- Focus: Session history, streaks

**Tone Guidelines (All Sources Agree):**
| Scenario | Weak (Avoid) | Strong (Use) |
|----------|--------------|--------------|
| 4-day streak | "Great job on your streak!" | "Your focus streak is at 4 days — that's your longest this month." |
| Low readiness (32) | "You can do it anyway!" | "Your readiness is lower today. Consider lighter tasks — you've got this." |
| Overdue task | "You have 3 overdue items." | "Let's catch up on these 3. Which one feels easiest to start with?" |

#### 3. Today's Priorities (Capped at 5-7)
**Auto-populated from:**
- Tasks due today (deadline-driven)
- Tasks manually added to "Today" (intentional)

**Visual:**
- Title, due time (if any), goal badge, energy icon (⚡/~high / 🌿low)
- Warning when >5 tasks: "You have 8 tasks for today — research shows you'll likely complete 3-5. Which can wait?"

**Overdue Handling:**
- Soft red highlight (not aggressive)
- Options: "Reschedule to today" or "Move to tomorrow"
- **Never shame**: Tone = "Let's catch up" not "You're behind"

#### 4. Quick Capture Bar (Persistent)
**Keyboard:** Cmd/Ctrl + K (global)

**NLP Parsing via Groq LLM:**
- Dates: "tomorrow", "next week", "Friday 2pm"
- Priority: "urgent" → P1
- Context: "@college", "#coursework"
- Quantity: "₹500", "90 min"

**Multi-Entity Capture:**
- Task: "Submit report Friday #coursework"
- Diary: "Feeling anxious about interviews"
- Habit: "Ran 5km"
- Goal checkpoint: "Project 60% done"
- Finance: "Spent 250 on books"
- Focus: "Starting focus session"

**Fallback:** When NLP confidence <80%, show parsed fields for user confirmation.

#### 5. Personal Records & Streaks (3-Item Carousel)
**Show:**
- Current streak (longest this month)
- Best this week (e.g., "Most focus: 4h 20m")
- Best habit (longest active streak)

**Avoid:** Metrics that incentivize bad behavior (e.g., "most tasks done in a day" encourages task-splitting)

**Celebration Format:** "Your focus streak is at 4 days — that's your longest this month!" (specific, comparative)

### SHOULD HAVE (90 Days Post-Launch)

#### 6. Evening Brief
- Trigger: Optional notification at user-set "end of day" time (default 10pm)
- Content: "You completed X of Y tasks", "Focus total: X hours", "Mood trend: [up/down/stable]"
- One reflection prompt: "What was one thing that went well today?" (optional)

#### 7. "On This Day" Nostalgia Card
- Surfaces: Diary entries from 1 year ago, goals set on this date, habit milestones
- Sentiment filter: Skip entries with negative keywords (configurable)
- Tone: Neutral "Remember this?" not celebratory "Look how far you've come!"
- Frequency: Every 3 days (prevents over-nostalgia)

#### 8. Widget-Based Layout Customization
- Desktop: Drag-and-drop reorder, resize (small/medium/large), hide widgets
- Mobile: Single-column scroll with collapse/expand sections
- Persist to Supabase (`dashboard_preferences` table)

#### 9. Energy Check-In Slider
- Optional morning prompt: "How's your energy today?" (1-10 slider)
- If energy <4: Suggest low-focus tasks, hide deep work
- If energy >8: Suggest "Today's a great day for deep work — try a 90-min session"
- Default: Skip option — never required

### Data Architecture (All Sources Agree)

```sql
-- readiness_scores table
CREATE TABLE readiness_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  mood_score int CHECK (mood_score BETWEEN 1 AND 5),
  sleep_score int CHECK (sleep_score BETWEEN 1 AND 5),
  focus_completion_rate decimal CHECK (focus_completion_rate BETWEEN 0 AND 100),
  habit_completion_rate decimal CHECK (habit_completion_rate BETWEEN 0 AND 100),
  calculated_score int CHECK (calculated_score BETWEEN 0 AND 100),
  primary_factor text, -- which input most affected score
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- dashboard_preferences table
CREATE TABLE dashboard_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users UNIQUE,
  widgets_order jsonb DEFAULT '["readiness", "brief", "priorities", "streaks", "on_this_day"]',
  hidden_widgets jsonb DEFAULT '[]',
  widget_sizes jsonb DEFAULT '{}',
  morning_brief_time time DEFAULT '08:00:00+05:30',
  evening_reminder_time time DEFAULT '22:00:00+05:30',
  nostalgia_opt_out boolean DEFAULT false
);

-- morning_briefs cache table
CREATE TABLE morning_briefs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  content jsonb NOT NULL, -- {priorities: [], insight: text, celebration: text}
  generated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Indexes
CREATE INDEX idx_readiness_user_date ON readiness_scores(user_id, date DESC);
CREATE INDEX idx_dashboard_prefs_user ON dashboard_preferences(user_id);
```

### Cross-Feature Connection Map

| Trigger Event | Data Flows To | Updates In |
|--------------|---------------|------------|
| Focus session completed | `focus_sessions` | Readiness (tomorrow's focus_rate), Dashboard streak widget |
| Habit marked complete | `habit_completions` | Readiness (today's habit_rate), Dashboard streak display |
| Diary mood logged | `diary_entries` | Readiness (mood_score), AI Manager sentiment |
| Task created (due=today) | `tasks` | Today's Priorities surface |
| Task completed | `tasks` | Goal progress, Dashboard celebration, Evening Brief |
| AI pattern detected (weekly) | `ai_insights` | Morning Brief insight card |

### Mobile vs Desktop Adaptations

| Feature | Desktop (≥1024px) | Mobile (<768px) |
|---------|-------------------|-----------------|
| Layout | 3-column grid, draggable widgets | Single column, swipeable cards |
| Readiness | Top-left, always visible | Top card, full-width |
| Morning Brief | Right rail, 320px width | Second card, collapsible |
| Today's Priorities | Center column, 5 tasks visible | Third card, max 3 before "Show more" |
| Quick Capture | Sticky bar at top | FAB bottom-right, expands to modal |
| Navigation | Sidebar (collapsible) | Bottom tab bar |

**Touch Interactions (Mobile):**
- Swipe left on task → complete
- Swipe right on task → reschedule
- Long-press card → reorder (haptic feedback)
- Pull to refresh dashboard

**Keyboard Shortcuts (Desktop):**
| Shortcut | Action |
|----------|--------|
| Cmd/Ctrl + K | Open Quick Capture |
| Cmd/Ctrl + 1 | Jump to Dashboard |
| Cmd/Ctrl + 2 | Jump to Tasks |
| Cmd/Ctrl + 3 | Jump to Focus |
| Cmd/Ctrl + 4 | Jump to Diary |

### Performance Targets

| Metric | Target | Implementation |
|--------|--------|----------------|
| Dashboard initial load (desktop) | <800ms | React Query cache, paginated widgets |
| Dashboard initial load (mobile) | <1200ms | Progressive loading: skeleton → visible → off-screen |
| Readiness score calculation | <100ms (client-side) | Simple JS formula from cached stats |
| Quick capture NLP parsing | <500ms (backend) | Groq LLM, fallback to regex |
| Morning brief generation | <2s (async) | Supabase Edge Function at midnight IST |

### The "Alive" State (3+ Days Inactive)

| Day | Behavior |
|-----|----------|
| Day 1 (missed) | No notification. Dashboard shows same as last view. |
| Day 2 (missed) | Morning brief includes: "Haven't seen you in 2 days. Everything okay?" |
| Day 3 (missed) | "Welcome back" card + 3-day summary + "Your streaks are paused, not lost" |
| Day 7+ (missed) | Push notification (if enabled): "It's been a week. When you're ready, your system is here." (max 1 per 7 days) |

**Streak Handling:** Streaks freeze after 3 days of no activity. User sees "Streak paused" not "Streak broken."

### What to Actively Avoid (Anti-Patterns)

| Anti-Pattern | Source | Why Avoid | Studious Alternative |
|--------------|--------|-----------|---------------------|
| "Don't break your streak!" notifications | Duolingo | Creates anxiety, loss aversion obsession | Show what you gain by continuing |
| Gamified achievements for trivial actions | Multiple | Feels hollow, shallow engagement | Celebrate only meaningful PRs |
| Today view auto-populates every due task | Todoist | Creates dumping ground, decision paralysis | Manual + capped at 5, warning when overloaded |
| Overdue tasks stay red forever | Many apps | Shame spiral, user avoids app | Soft highlight + "Let's catch up" + reschedule |
| AI suggestions interrupt workflow | Some AI | Annoying, feels like nagging | Batch insights once daily (morning brief) |
| "Perfect week" achievements | Habit apps | Perfectionism trap — one miss = failure | "Your best week this month" (comparative) |

### Implementation Estimate: ~28 Hours (Deepseek)

| Component | Hours |
|-----------|-------|
| Readiness score calculation | 2 |
| Morning brief (static) | 1 |
| Morning brief (AI insights) | 4 |
| Quick Capture NLP | 6 |
| Quick Capture queue + offline sync | 3 |
| Dashboard layout + drag-drop | 4 |
| "On This Day" nostalgia | 3 |
| Mobile responsive | 3 |
| Evening brief | 2 |
| **TOTAL** | **~28 hours** |

**Within 16-hour sprint if prioritized:** Quick Capture + Today + Readiness first. Brief + nostalgia second.

---

## FEATURE 2: TASKS

### Core Philosophy
Tasks are **atomic units of intention** — the smallest action that moves a goal forward. Every task must know: why it exists, when it should be done, how much energy it requires, and what it's connected to.

### MUST HAVE (MVP)

#### Task Anatomy
| Field | Type | Description |
|-------|------|-------------|
| Title | text | Concise action statement |
| Description | text | Details, links, checklist items |
| Due Date/Time | timestamptz | When it's due |
| Priority | enum | P1 (urgent) / P2 (important) / P3 (nice) |
| Energy Level | enum | High / Medium / Low |
| Goal Linkage | uuid | Links to 0 or 1 goal |
| Tags/Contexts | text[] | #at-computer, #errands, #calls |
| Recurrence | text | RRULE format |
| Status | enum | active / completed / archived / waiting |

#### Four-Bucket Views
1. **Today**: Auto from due dates + manually added (capped at 7)
2. **Upcoming**: Next 7 days
3. **Anytime**: No deadline
4. **Someday**: Aspirational, no due date

#### Natural Language Quick Add
- "Submit assignment Friday 5pm urgent #coursework"
- Parses: date, time, priority, context
- Fallback confirmation when confidence <80%

### Data Architecture

```sql
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  checklist jsonb DEFAULT '[]',
  due_date date,
  due_time time,
  priority int CHECK (priority IN (1, 2, 3)),
  energy_level text CHECK (energy_level IN ('high', 'medium', 'low')),
  goal_id uuid REFERENCES goals,
  tags text[] DEFAULT '{}',
  recurrence_rule text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived', 'waiting')),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX idx_tasks_user_status ON tasks(user_id, status);
CREATE INDEX idx_tasks_due_date ON tasks(user_id, due_date);
```

---

## FEATURE 3: FOCUS MODE

### Core Philosophy
An **immersive ritual container** that transforms ordinary work into meaningful progress. Pre-session intention + in-session protection + post-session reflection = complete system.

### MUST HAVE (MVP)

#### Pre-Session Ritual (<3 minutes)
1. Select task or freeform focus goal
2. Set duration (presets: 25/50/90/120 min; default: 90)
3. Set intention in plain language
4. Optional: Check calendar, mute notifications
5. Energy check-in (slider 1-10)
6. Begin

#### In-Session Experience
- Full-screen mode
- Minimal timer (progress ring, not countdown)
- Current task + intention visible
- Pause button (pauses timer)
- 5-minute soft warning before end

#### Post-Session Reflection (<2 minutes)
- "What did you accomplish?" (free text)
- "How was your focus?" (emoji: 🔥/🙂/😐)
- "Any interruptions?" (count)

#### Session Modes
- Pomodoro: 25 min work + 5 min break
- Extended: 50 min + 10 min break
- Deep Work: 90 min (default for CS students)
- Custom: User-defined

### Data Architecture

```sql
CREATE TABLE focus_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  task_id uuid REFERENCES tasks,
  intention text,
  planned_duration int NOT NULL,
  actual_duration int,
  mode text CHECK (mode IN ('pomodoro', 'extended', 'deep_work', 'custom')),
  energy_pre int CHECK (energy_pre BETWEEN 1 AND 10),
  energy_post int CHECK (energy_post BETWEEN 1 AND 10),
  focus_quality text CHECK (focus_quality IN ('excellent', 'good', 'okay', 'poor')),
  interruptions int DEFAULT 0,
  accomplishment_notes text,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz
);

CREATE TABLE focus_streaks (
  user_id uuid PRIMARY KEY REFERENCES auth.users,
  current_streak int DEFAULT 0,
  best_streak int DEFAULT 0,
  last_focus_date date
);
```

---

## FEATURE 4: DIARY / JOURNAL

### Core Philosophy
The **private memory and emotional processing space** — the richest source of context for the AI Manager. Every entry is a data point in the story of a life.

### MUST HAVE (MVP)

#### Entry Types
- Text (primary)
- Voice transcription (Groq API)
- Photo attachment with caption
- Quick mood-only log (<30 seconds)

#### Mood Tracking
- Emoji scale: 😔 / 😕 / 😐 / 🙂 / 😊
- Optional: Energy slider (1-10), Stress slider (1-10)
- Tagged to each entry

#### AI Extraction (Groq LLM)
Extract from each entry:
- Mood sentiment (positive/negative/neutral/mixed)
- Mentioned goals (link to Goals)
- Action items (suggest Tasks)
- Emotional state

**Confidence threshold:** Only high-confidence extractions auto-applied.

#### Basic Search
- Full-text search
- By date range
- By mood

### Data Architecture

```sql
CREATE TABLE diary_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  content text NOT NULL,
  mood text CHECK (mood IN ('very_low', 'low', 'neutral', 'good', 'very_good')),
  energy int CHECK (energy BETWEEN 1 AND 10),
  stress int CHECK (stress BETWEEN 1 AND 10),
  tags text[] DEFAULT '{}',
  media_urls text[] DEFAULT '{}',
  voice_transcript text,
  ai_extracted_goals uuid[] DEFAULT '{}',
  ai_sentiment text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_diary_user_date ON diary_entries(user_id, created_at DESC);
CREATE INDEX idx_diary_mood ON diary_entries(user_id, mood);
```

---

## FEATURE 5: GOALS

### Core Philosophy
Goals are **living commitments** with clear definitions of success, regular checkpoints, and automatic progress tracking through connected work.

### MUST HAVE (MVP)

#### Goal Structure
- Title
- Description (why this matters)
- Target date
- Status: active / paused / completed / abandoned
- Progress % (auto-calculated from linked tasks)

#### Key Results
- 2-5 measurable outcomes per goal
- Each KR: description, target value, current value, unit

#### Goal-Task Linkage
- Tasks link to 0 or 1 goal
- Completing task updates goal progress

### Data Architecture

```sql
CREATE TABLE goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  description text,
  category text CHECK (category IN ('academic', 'career', 'health', 'personal', 'financial')),
  target_date date,
  status text DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'abandoned')),
  progress_percent int DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE key_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid REFERENCES goals NOT NULL,
  description text NOT NULL,
  target_value numeric NOT NULL,
  current_value numeric DEFAULT 0,
  unit text
);
```

---

## FEATURE 6: HABITS

### Core Philosophy
Habits are the **compound interest of self-improvement** — small daily actions creating extraordinary results. The system must support building new habits with grace for imperfection.

### MUST HAVE (MVP)

#### Habit Structure
- Name, icon
- Schedule: daily / weekdays / weekends / custom days
- Optional: time of day, reminder time
- Linked goal (optional)

#### Binary Tracking
- One-tap completion
- Timestamp auto-recorded

#### Streak Display
- Current streak
- Best streak
- Visual: ring or flame (not pressure-inducing)

#### Habit Limit
- Maximum 12 habits (forces prioritization)

### Data Architecture

```sql
CREATE TABLE habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  icon text,
  schedule_type text CHECK (schedule_type IN ('daily', 'weekdays', 'weekends', 'custom')),
  schedule_days int[] DEFAULT '{}',
  reminder_time time,
  goal_id uuid REFERENCES goals,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE habit_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid REFERENCES habits NOT NULL,
  user_id uuid REFERENCES auth.users NOT NULL,
  completed_date date NOT NULL,
  completed_at timestamptz DEFAULT now(),
  note text,
  UNIQUE(habit_id, completed_date)
);
```

---

## FEATURE 7: ANALYTICS

### Core Philosophy
Analytics are **mirrors showing who the user is becoming** — patterns invisible day-to-day, progress that feels invisible, insights that drive change.

### MUST HAVE (MVP)

#### GitHub-Style Contribution Heatmap
- One row per day
- Color intensity by: tasks completed / focus minutes / habits done

#### Weekly Summary
- Tasks completed
- Focus hours
- Habit streak status
- Average mood
- Comparison to previous week

#### Category Breakdown
- Time spent by goal category (Academic, Career, Health, Personal, Financial)

### Data Architecture

```sql
CREATE TABLE analytics_daily_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  date date NOT NULL,
  tasks_completed int DEFAULT 0,
  focus_minutes int DEFAULT 0,
  habits_completed int DEFAULT 0,
  avg_mood text,
  UNIQUE(user_id, date)
);
```

---

## FEATURE 8: AI MANAGER

### Core Philosophy
The AI Manager is **not a chatbot** — it is a thoughtful personal assistant that knows your whole life, surfaces insights at the right moment, and acts proactively without being asked.

### MUST HAVE (MVP)

#### Morning Brief Generation
- Daily 3-5 bullet summary
- Top priority, one insight, one celebration

#### Task Suggestions
- "What should I work on right now?"
- Based on: priority, due date, energy, available time

#### Diary Extraction
- Extract: mood sentiment, mentioned goals, action items
- Via Groq LLM
- Store with confidence score

#### Gentle Nudges
- "You mentioned wanting to start exercising. It's been 9 days — want to create a habit?"
- Not pushy, observational

### Data Architecture

```sql
CREATE TABLE ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  suggestion_type text,
  title text NOT NULL,
  description text,
  related_entity_type text,
  related_entity_id uuid,
  confidence_score numeric,
  dismissed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE ai_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  source_type text,
  source_id uuid,
  extracted_type text,
  extracted_value text,
  confidence_score numeric,
  created_at timestamptz DEFAULT now()
);
```

---

## FEATURE 9: FINANCE

### Core Philosophy
Finance tracking for a student is **not about wealth building** — it's about awareness, budgeting within limited means, and building healthy money habits early.

### MUST HAVE (MVP)

#### UPI SMS Parsing (Future)
- Auto-read bank/UPI SMS (with permission)
- Extract: amount, merchant, date
- Walnut-style implementation

#### Manual Entry (Primary for MVP)
- Amount, category, note, date
- Quick: "Spent 250 on books"

#### Student Categories
- Food (canteen/mess)
- Transport
- Books/Stationery
- Entertainment
- Shopping
- Hostel/Rent
- Miscellaneous

#### Daily Live Spend
- Show total spent today on app open
- Resets at midnight

#### Monthly Budget
- Set limit per category
- Progress bar visualization
- Warning at 80%

### Data Architecture

```sql
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'INR',
  merchant text,
  category text,
  payment_method text,
  transaction_date date NOT NULL,
  note text,
  is_manual boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  category text NOT NULL,
  monthly_limit numeric NOT NULL,
  alert_threshold int DEFAULT 80,
  UNIQUE(user_id, category)
);
```

---

## COMPLETE DATABASE SCHEMA SUMMARY

### Core Tables (All Features)
1. `users` — Auth + profile
2. `readiness_scores` — Daily readiness calculation
3. `dashboard_preferences` — Widget layout
4. `morning_briefs` — Cached daily briefs
5. `tasks` — Task management
6. `task_templates` — Reusable templates
7. `goals` — Goal tracking
8. `key_results` — OKR-style outcomes
9. `goal_checkins` — Weekly check-ins
10. `habits` — Habit definitions
11. `habit_completions` — Daily habit logs
12. `focus_sessions` — Focus timer logs
13. `focus_streaks` — Streak tracking
14. `diary_entries` — Journal entries
15. `diary_templates` — Journaling prompts
16. `transactions` — Financial logs
17. `budgets` — Category budgets
18. `ai_suggestions` — AI recommendations
19. `ai_extractions` — AI-parsed entities
20. `analytics_daily_snapshots` — Pre-computed metrics

### Indexes (Performance Critical)
- All tables: `user_id` for tenant isolation
- Time-series tables: `(user_id, date/created_at DESC)` for recent queries
- Foreign keys: Indexed for join performance

---

## TECHNOLOGY STACK (Confirmed)

| Layer | Technology | Rationale |
|-------|------------|-----------|
| Frontend | Next.js 14+ | React, SSR, App Router |
| Styling | Tailwind CSS | Rapid development, responsive |
| UI Components | shadcn/ui | Accessible, customizable |
| Backend | FastAPI (Python) | Groq LLM integration, NLP |
| Database | Supabase (PostgreSQL) | Auth, realtime, vector search |
| AI/LLM | Groq API | Low latency, cost-effective |
| Mobile | Capacitor | iOS/Android from web codebase |
| Hosting | Vercel | Edge deployment, performance |

---

## IMPLEMENTATION ROADMAP

### Phase 1: MVP Foundation (Weeks 1-4)
**Goal**: Core Dashboard + Tasks working end-to-end

| Week | Focus | Deliverable |
|------|-------|-------------|
| 1 | Database schema + Auth | Supabase setup, user auth |
| 2 | Dashboard MVP | Readiness, Brief, Priorities, Quick Capture |
| 3 | Tasks MVP | CRUD, NLP, Four-bucket views |
| 4 | Integration | Tasks → Dashboard, cross-feature connections |

### Phase 2: Core Ecosystem (Weeks 5-8)
**Goal**: Focus, Diary, Habits, Goals

| Week | Focus | Deliverable |
|------|-------|-------------|
| 5 | Focus Mode | Timer, ritual, reflection |
| 6 | Diary | Entries, mood, AI extraction |
| 7 | Habits | Tracking, streaks |
| 8 | Goals | OKR structure, progress roll-ups |

### Phase 3: Intelligence Layer (Weeks 9-12)
**Goal**: AI Manager, Analytics, Finance

| Week | Focus | Deliverable |
|------|-------|-------------|
| 9 | AI Manager | Morning brief generation, suggestions |
| 10 | Analytics | Heatmaps, weekly summaries |
| 11 | Finance MVP | Manual entry, budgets |
| 12 | Polish | Mobile optimization, offline support |

### Phase 4: Launch Prep (Weeks 13-16)
**Goal**: Production-ready, portfolio-worthy

| Week | Focus | Deliverable |
|------|-------|-------------|
| 13 | Testing | Unit tests, integration tests |
| 14 | Performance | Optimization, caching |
| 15 | Documentation | README, API docs, portfolio writeup |
| 16 | Launch | Deploy, share, gather feedback |

---

## CONCLUSION

This specification represents the **synthesized consensus** of 5 AI research sources analyzing 80+ productivity, health, and finance apps. Every feature is:

1. **Grounded in research** — Specific app behaviors cited
2. **Psychologically sound** — Supports intrinsic motivation, avoids dark patterns
3. **Technically feasible** — Buildable by a solo developer in 16 weeks
4. **Culturally appropriate** — Designed for Indian CS students
5. **Production-ready** — Can be deployed and used daily

**Start with Dashboard. Build it well. The rest follows.**

---

*Document Version: 1.0*
*Research Sources: 5 AI analyses, 80+ competitor apps*
*Target User: Final-year CS student, India*
*Build Time Estimate: 16 weeks (solo developer)*
