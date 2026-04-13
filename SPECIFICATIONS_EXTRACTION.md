# STUDIOUS — Complete Specifications Extraction
## Life OS for Indian CS Students

**Document Version:** 1.0  
**Sources:** 5 AI analyses analyzing 80+ competitor apps  
**Build Time Estimate:** 16 weeks (solo developer)  
**Target User:** Final-year CS student, India

---

## EXECUTIVE SUMMARY

**Key Consensus Findings (5/5 Confidence):**
- Readiness Score: 0-100 scale with weighted components
- Morning Brief: 3-5 bullets max
- Tasks: Energy-level classification essential
- Focus Mode: 90-minute default (ultradian rhythm)
- Diary: AI extraction via Groq LLM
- Streaks: Separate from daily goals (Duolingo approach)
- Quick Capture: NLP via Groq, Cmd+K shortcut

---

## FEATURE 1: DASHBOARD ⭐ (IMPLEMENT FIRST)

### Core Philosophy
**Three Questions Dashboard Answers Instantly:**
1. "How am I doing?" → Readiness Score
2. "What matters today?" → Morning Brief + Priorities
3. "What does my system know that I don't?" → Insights, PRs, On This Day

**Key Principle:** "Accurate but kind" — never lie about reality, but frame it supportively

### Psychology Behind Features

| Feature | Psychology Concept | Purpose | Source |
|---------|-------------------|---------|--------|
| Readiness Score | Self-efficacy + Affect labeling | Accurate self-assessment without shame | WHOOP + Oura |
| Morning Brief | Salience prioritization + Emotional framing | Focus on what matters, reduce decision fatigue | Motion + Sunsama |
| Today View | Cognitive load management | Cap tasks to prevent overwhelm | Things 3 |
| Quick Capture | Cognitive offloading | Capture thoughts before they vanish | Things 3 + Roam |
| Streaks | Intrinsic motivation via patterns | Celebrate consistency without pressure | Duolingo |
| On This Day | Nostalgia + perspective | Remember growth without perfectionism | Day One |

### 1. READINESS SCORE (0-100)

#### Formula (Consensus 4/5 sources)
```
Readiness = (Mood × 0.25) + (Sleep × 0.25) + (Focus_Rate × 0.25) + (Habit_Rate × 0.25)
```

#### Input Fields
| Field | Type | Range | Description |
|-------|------|-------|-------------|
| Mood | Self-reported | 1-5 | From Diary or quick check-in |
| Sleep | Hours or Quality | 1-5 or hours | Tracked or quality rating |
| Focus_Rate | Percentage | 0-100% | Yesterday's focus session completion % |
| Habit_Rate | Percentage | 0-100% | Yesterday's habit completion % |

#### Display Options
- **Large Number:** 0-100 prominently displayed
- **Label States:** "Strong" (66-100) / "Moderate" (33-65) / "Rest" (0-32)
- **Visual:** Color gradient ring (Green → Yellow → Red)
- **Tooltip:** "Why?" explanation showing primary factor
- **Disclaimer:** "Based on your inputs — not medical advice"

#### Tone by Score Levels
| Score | Label | Tone | Message |
|-------|-------|------|---------|
| 80+ | Strong | Calm, affirming | "You're ready. Today's a good day for important work." |
| 50-79 | Moderate | Supportive | "Moderate energy today. Consider pacing yourself." |
| <50 | Rest | Compassionate | "Rest recommended. Your system suggests lighter work or a break." |

**Key Anti-Patterns to Avoid:**
- Never shame low readiness
- Don't use exclamation marks (too energetic)
- Always frame as permission to reduce, not failure

---

### 2. MORNING BRIEF (3-5 Bullets)

#### Structure
```
Today's priority: [Task Title] — [Reason: "due tomorrow" / "aligned with Goal X"]
Insight: [AI-generated pattern, e.g., "Your focus is best 10am-12pm"]
Win: [Celebration, e.g., "4-day focus streak — your longest this month!"]
```

#### Data Sources
- **Tasks:** Due today, high priority, linked to active goals
- **Goals:** Velocity, approaching deadlines
- **Habits:** Streak status, completion rate
- **Diary:** Mood trend, recent entries
- **Focus:** Session history, streaks

#### Tone Guidelines (All Sources Agree)

| Scenario | ❌ Weak (Avoid) | ✅ Strong (Use) |
|----------|-----------------|-----------------|
| 4-day streak | "Great job on your streak!" | "Your focus streak is at 4 days — that's your longest this month." |
| Low readiness (32) | "You can do it anyway!" | "Your readiness is lower today. Consider lighter tasks — you've got this." |
| Overdue task (3 items) | "You have 3 overdue items." | "Let's catch up on these 3. Which one feels easiest to start with?" |

---

### 3. TODAY'S PRIORITIES (5-7 Task Cap)

#### Auto-Population Rules
- Tasks due today (deadline-driven)
- Tasks manually added to "Today" (intentional)

#### Visual Display
- Title, due time (if any), goal badge, energy icon (⚡/→/😴)
- Warning when >5 tasks: "You have 8 tasks for today — research shows you'll likely complete 3-5. Which can wait?"

#### Overdue Handling
- **Style:** Soft red highlight (not aggressive)
- **Options:** "Reschedule to today" or "Move to tomorrow"
- **Tone:** "Let's catch up" (not "You're behind")

---

### 4. QUICK CAPTURE BAR (Persistent)

#### Activation
- **Keyboard:** Cmd/Ctrl + K (global)
- **Mobile:** FAB bottom-right, expands to modal

#### NLP Parsing Capabilities (via Groq LLM)
| Entity Type | Examples | Confidence Threshold |
|------------|----------|---------------------|
| Dates | "tomorrow", "next week", "Friday 2pm" | <80% → show for confirmation |
| Priority | "urgent" → P1 | Auto-applied |
| Context | "@college", "#coursework" | Auto-tagged |
| Quantity | "₹500", "90 min" | Auto-parsed |

#### Multi-Entity Capture
Users can capture single or multiple items in one entry:
- **Task:** "Submit report Friday #coursework"
- **Diary:** "Feeling anxious about interviews"
- **Habit:** "Ran 5km"
- **Goal checkpoint:** "Project 60% done"
- **Finance:** "Spent 250 on books"
- **Focus:** "Starting focus session"

#### Fallback Behavior
When NLP confidence <80%, show parsed fields for user confirmation.

---

### 5. PERSONAL RECORDS & STREAKS (3-Item Carousel)

#### Display Items
- Current streak (longest this month)
- Best this week (e.g., "Most focus: 4h 20m")
- Best habit (longest active streak)

#### Celebration Format
**"Your focus streak is at 4 days — that's your longest this month!"**
- Specific (exact number)
- Comparative (context: this month)
- Non-pushy (informative vs. motivational)

#### Metrics to Avoid
- "Most tasks done in a day" (encourages task-splitting)
- "Perfect week" achievements (perfectionism trap)
- Any metric incentivizing bad behavior

---

### 6. EVENING BRIEF (90 Days Post-Launch)

#### Trigger
- Optional notification at user-set "end of day" time
- Default: 10pm

#### Content
- "You completed X of Y tasks"
- "Focus total: X hours"
- "Mood trend: [up/down/stable]"

#### Reflection Prompt
- "What was one thing that went well today?" (optional)

---

### 7. "ON THIS DAY" NOSTALGIA CARD (90 Days Post-Launch)

#### Display Rules
- Surfaces: Diary entries from 1 year ago, goals set on this date, habit milestones
- **Sentiment filter:** Skip entries with negative keywords (configurable)
- **Tone:** Neutral "Remember this?" (not celebratory "Look how far you've come!")
- **Frequency:** Every 3 days (prevents over-nostalgia)

---

### 8. WIDGET-BASED LAYOUT CUSTOMIZATION

#### Desktop (≥1024px)
- 3-column grid layout
- Drag-and-drop reorder
- Resize (small/medium/large)
- Hide widgets

#### Mobile (<768px)
- Single-column scroll
- Swipeable cards
- Collapse/expand sections

#### Persistence
- Stored to Supabase (dashboard_preferences table)

---

### 9. ENERGY CHECK-IN SLIDER

#### Trigger
- Optional morning prompt: "How's your energy today?" (1-10 slider)
- Default: Skip option — never required

#### Conditional Behavior
| Energy Level | Suggestion |
|--------------|------------|
| <4 | Suggest low-focus tasks, hide deep work |
| >8 | "Today's a great day for deep work — try a 90-min session" |

---

### Dashboard Data Architecture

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

CREATE INDEX idx_readiness_user_date ON readiness_scores(user_id, date DESC);
CREATE INDEX idx_dashboard_prefs_user ON dashboard_preferences(user_id);
```

---

### The "Alive" State (Re-engagement Strategy)

| Days Inactive | Behavior |
|---------------|----------|
| Day 1 (missed) | No notification. Dashboard shows same as last view. |
| Day 2 (missed) | Morning brief includes: "Haven't seen you in 2 days. Everything okay?" |
| Day 3 (missed) | "Welcome back" card + 3-day summary + "Your streaks are paused, not lost" |
| Day 7+ (missed) | Push notification (if enabled): "It's been a week. When you're ready, your system is here." (max 1 per 7 days) |

**Streak Handling:** Streaks freeze after 3 days of no activity → "Streak paused" (not "Streak broken")

---

### Dashboard Mobile vs Desktop Adaptations

| Feature | Desktop (≥1024px) | Mobile (<768px) |
|---------|-------------------|-----------------|
| Layout | 3-column grid, draggable widgets | Single column, swipeable cards |
| Readiness | Top-left, always visible | Top card, full-width |
| Morning Brief | Right rail, 320px width | Second card, collapsible |
| Today's Priorities | Center column, 5 tasks visible | Third card, max 3 before "Show more" |
| Quick Capture | Sticky bar at top | FAB bottom-right, expands to modal |
| Navigation | Sidebar (collapsible) | Bottom tab bar |

#### Touch Interactions (Mobile)
- Swipe left on task → complete
- Swipe right on task → reschedule
- Long-press card → reorder (haptic feedback)
- Pull to refresh dashboard

#### Keyboard Shortcuts (Desktop)
| Shortcut | Action |
|----------|--------|
| Cmd/Ctrl + K | Open Quick Capture |
| Cmd/Ctrl + 1 | Jump to Dashboard |
| Cmd/Ctrl + 2 | Jump to Tasks |
| Cmd/Ctrl + 3 | Jump to Focus |
| Cmd/Ctrl + 4 | Jump to Diary |

---

### Dashboard Performance Targets

| Metric | Target | Implementation |
|--------|--------|-----------------|
| Dashboard initial load (desktop) | <800ms | React Query cache, paginated widgets |
| Dashboard initial load (mobile) | <1200ms | Progressive loading: skeleton → visible → off-screen |
| Readiness score calculation | <100ms | Client-side simple JS formula from cached stats |
| Quick capture NLP parsing | <500ms | Groq LLM, fallback to regex |
| Morning brief generation | <2s | Supabase Edge Function at midnight IST |

---

### Implementation Estimate (Dashboard): ~28 Hours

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

**16-Hour Sprint Priority:** Quick Capture + Today + Readiness first. Brief + nostalgia second.

---

---

## FEATURE 2: TASKS

### Core Philosophy
Tasks are atomic units of intention—the smallest action that moves a goal forward. Every task must know:
- ✅ **Why** it exists (goal linkage)
- ⏰ **When** it should be done (due date/time)
- ⚡ **How much energy** it requires (energy level)
- 🔗 **What it's connected to** (goals, contexts, tags)

### Psychology Behind Tasks
| Concept | Implementation |
|---------|-----------------|
| Atomicity | Break work into smallest actionable units |
| Clarity | Title = actionable statement, not vague goal |
| Energy Awareness | Categorize by energy cost (prevents decision fatigue) |
| Goal Linkage | Every task can answer "why does this matter?" |
| Flexible Status | Support waiting/paused states (not binary complete/fail) |

---

### TASK ANATOMY

| Field | Type | Description | Options |
|-------|------|-------------|---------|
| **Title** | text | Concise action statement | Required |
| **Description** | text | Details, links, checklist items | Optional |
| **Due Date/Time** | timestamptz | When it's due | Optional |
| **Priority** | enum | Urgency level | P1 (urgent) / P2 (important) / P3 (nice) |
| **Energy Level** | enum | Cognitive/physical cost | High / Medium / Low |
| **Goal Linkage** | uuid | Links to 0 or 1 goal | Optional |
| **Tags/Contexts** | text[] | Project, location, person contexts | #at-computer, #errands, #calls |
| **Recurrence** | text | Repeat pattern | RRULE format (e.g., "FREQ=WEEKLY;BYDAY=MO,WE,FR") |
| **Status** | enum | Task state | active / completed / archived / waiting |

---

### FOUR-BUCKET TASK VIEWS

#### 1. TODAY
- **Auto-populated from:** Due dates + manually added
- **Cap:** 5-7 tasks maximum
- **Interaction:** Prioritize most important
- **Psychology:** Minimize cognitive load

#### 2. UPCOMING
- **Range:** Next 7 days
- **Sort:** By due date
- **Purpose:** Plan ahead without overwhelm

#### 3. ANYTIME
- **Definition:** No deadline set
- **Purpose:** Backlog for flexible work
- **Risk:** Can become dumping ground (warn if >20)

#### 4. SOMEDAY
- **Definition:** Aspirational, no due date
- **Psychology:** Capture without pressure to act
- **Purpose:** Dreaming, long-term ideas

---

### NATURAL LANGUAGE QUICK ADD

#### Example Inputs
- "Submit assignment Friday 5pm urgent #coursework"
- "Buy groceries tomorrow medium @market"
- "Call mom high #personal"

#### NLP Parsing
| Component | Example Recognition |
|-----------|---------------------|
| Date | "Friday", "tomorrow", "next week", "Friday 2pm" |
| Time | "2pm", "afternoon", "evening" |
| Priority | "urgent" → P1, "important" → P2 |
| Context | "@college", "#coursework", "@market" |
| Title Extraction | Everything not matched to above |

#### Fallback Confirmation
When NLP confidence <80%, show parsed fields for user confirmation before save.

---

### TASK DATA ARCHITECTURE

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

---

## FEATURE 3: FOCUS MODE

### Core Philosophy
An immersive ritual container that transforms ordinary work into meaningful progress.

**Equation:** Pre-session intention + In-session protection + Post-session reflection = Complete system

### Psychology Behind Focus Mode

| Concept | Implementation |
|---------|-----------------|
| Ritualization | 3-min pre-session reduces task-switching cost |
| Ultradian Rhythms | 90-min default matches biological cycles |
| Flow State | Full-screen, minimal distractions |
| Temporal Awareness | Progress ring (not countdown) reduces anxiety |
| Reflection Loop | 2-min post-session embeds learning |

---

### PRE-SESSION RITUAL (<3 minutes)

#### Steps
1. Select task or freeform focus goal
2. Set duration (presets available; default: 90 min)
3. Set intention in plain language
4. Optional: Check calendar, mute notifications
5. Energy check-in (slider 1-10)
6. Begin

#### Duration Presets
- 25 min (Pomodoro)
- 50 min (Extended)
- 90 min (Deep Work — **default**)
- 120 min (Marathon)
- Custom (user-defined)

---

### IN-SESSION EXPERIENCE

| Element | Description |
|---------|-------------|
| Full-screen mode | Immersive, distraction-free |
| Minimal timer | Progress ring (not countdown) |
| Current task + intention visible | Context reminder |
| Pause button | Pause timer (not abandon) |
| 5-minute soft warning | Before end (not jarring) |

---

### POST-SESSION REFLECTION (<2 minutes)

#### Reflection Prompts
1. "What did you accomplish?" (free text)
2. "How was your focus?" (emoji: 😍 / 🙂 / 😐)
3. "Any interruptions?" (count)

#### Data Captured
- Productivity sentiment
- Interruption patterns
- Accomplishment notes for future reference

---

### SESSION MODES

| Mode | Duration | Break | Use Case |
|------|----------|-------|----------|
| **Pomodoro** | 25 min | 5 min | Quick focused task |
| **Extended** | 50 min | 10 min | Medium-depth work |
| **Deep Work** | 90 min | 15 min | **Default for CS students** |
| **Custom** | User-defined | Customizable | Special projects |

**Default:** 90-min Deep Work (aligns with ultradian rhythms, matches CS coding sessions)

---

### FOCUS DATA ARCHITECTURE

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

---

## FEATURE 4: DIARY / JOURNAL

### Core Philosophy
The private memory and emotional processing space—the richest source of context for the AI Manager. Every entry is a data point in the story of a life.

### Psychology Behind Diary

| Concept | Implementation |
|---------|-----------------|
| Emotional Expression | Multiple entry types (text, voice, photo) |
| Mood Awareness | Emoji + sliders for emotional nuance |
| Memory Storage | Full-text searchable archive |
| AI-Powered Insights | Groq LLM extraction without loss of privacy |
| Authenticity | No AI writing entries (violates principle) |

---

### ENTRY TYPES

| Type | Format | Use Case |
|------|--------|----------|
| **Text** | Long-form narrative | Primary journal entry |
| **Voice Transcription** | Audio → text via Groq | Hands-free, conversational |
| **Photo + Caption** | Image + text | Memory preservation |
| **Quick Mood Log** | Emoji + slider | <30 seconds check-in |

---

### MOOD TRACKING

#### Emotion Capture
- **Emoji Scale:** 😢 / 😞 / 😐 / 🙂 / 😊
- **Energy Slider:** 1-10 scale
- **Stress Slider:** 1-10 scale
- **Auto-tagged:** To each entry

#### Stored Values
```
mood → 'very_low' | 'low' | 'neutral' | 'good' | 'very_good'
energy → 1-10 integer
stress → 1-10 integer
```

---

### AI EXTRACTION (Groq LLM)

#### Auto-Extracted Data Points
| Data Type | Purpose | Confidence Requirement |
|-----------|---------|------------------------|
| **Mood Sentiment** | positive/negative/neutral/mixed | High confidence only |
| **Mentioned Goals** | Link to Goals (auto-suggest) | High confidence |
| **Action Items** | Suggest as Tasks | High confidence |
| **Emotional State** | Store for analytics | All levels |

**Key Rule:** Only high-confidence extractions auto-applied. Low-confidence shown for user review.

---

### DIARY SEARCH & FILTERING

#### Search Capabilities
- Full-text search (content)
- By date range
- By mood level
- By tags

#### Data Retrieval
- Recent entries (latest first)
- Mood trends (historical)
- Entry patterns (when do users journal?)

---

### DIARY DATA ARCHITECTURE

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

---

## FEATURE 5: GOALS

### Core Philosophy
Goals are living commitments with clear definitions of success, regular checkpoints, and automatic progress tracking through connected work.

### Psychology Behind Goals

| Concept | Implementation |
|---------|-----------------|
| Clarity | Vision + Why + Measurable outcomes |
| Progress Visibility | Auto-calculated from task completion |
| Status Flexibility | active/paused/completed/abandoned (not binary) |
| Key Results | 2-5 measurable outcomes per goal |
| Connection | Every goal linked to tasks, diary, habits |

---

### GOAL STRUCTURE

| Field | Type | Description |
|-------|------|-------------|
| **Title** | text | Goal name |
| **Description** | text | Why this matters (emotional connection) |
| **Category** | enum | academic / career / health / personal / financial |
| **Target Date** | date | When you want to achieve this |
| **Status** | enum | active / paused / completed / abandoned |
| **Progress %** | int (0-100) | Auto-calculated from linked tasks |

---

### KEY RESULTS (OKR-Style)

#### Structure (2-5 per goal)
| Field | Type | Example |
|-------|------|---------|
| **Description** | text | "Complete 5 projects" |
| **Target Value** | numeric | 5 |
| **Current Value** | numeric | 2 |
| **Unit** | text | "projects" |

#### Progress Calculation
```
Progress % = (Current Value / Target Value) × 100
Capped at 100%
```

#### Dynamic Updates
- Completing linked task increments current value
- Auto-reflect in Goal progress %
- Display as progress bar

---

### GOAL-TASK LINKAGE

#### Relationship Rules
- One task → 0 or 1 goal (many-to-one)
- One goal ← many tasks (reverse)
- Completing task automatically updates goal progress

#### Display
- Task shows linked goal badge (color-coded by category)
- Goal shows linked task count

---

### GOAL CATEGORIES

| Category | Examples |
|----------|----------|
| **Academic** | "Complete all DSA problems", "Score 4.0 GPA" |
| **Career** | "Build portfolio projects", "Learn system design" |
| **Health** | "Exercise 4x/week", "Sleep 7+ hours daily" |
| **Personal** | "Read 12 books", "Journal daily", "Meditate" |
| **Financial** | "Save ₹10k/month", "Build emergency fund" |

---

### GOAL DATA ARCHITECTURE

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

---

## FEATURE 6: HABITS

### Core Philosophy
Habits are the compound interest of self-improvement—small daily actions creating extraordinary results. The system must support building new habits with grace for imperfection.

### Psychology Behind Habits

| Concept | Implementation |
|---------|-----------------|
| Streaks | Continuity tracking (frozen, not broken) |
| One-Tap Completion | Frictionless marking (10 seconds max) |
| Visual Progress | Ring/flame (not pressure-inducing) |
| Autonomy | Max 12 habits (forces prioritization) |
| Grace | Streaks pause, not break after 3 days |

---

### HABIT STRUCTURE

| Field | Type | Description | Options |
|-------|------|-------------|---------|
| **Name** | text | Habit title | e.g., "Run", "Journal", "Read" |
| **Icon** | text | Visual representation | 🏃, 📝, 📖, etc. |
| **Schedule** | enum | Frequency | daily / weekdays / weekends / custom days |
| **Schedule Days** | int[] | If custom | [1,3,5] = Monday, Wednesday, Friday |
| **Reminder Time** | time | Optional notification | e.g., "06:00 AM" |
| **Linked Goal** | uuid | Connection to goal | Optional |
| **Sort Order** | int | Display priority | 0-11 (max 12 habits) |

---

### BINARY TRACKING

#### Completion Recording
- **Interaction:** One-tap mark complete
- **Timestamp:** Auto-recorded (prevents backdating abuse)
- **Data:** Stored as completed_date + completed_at

#### Daily Reset
- New day triggers fresh checkbox
- No carryover from previous days
- Enables clean completion tracking

---

### STREAK DISPLAY

| Element | Description |
|---------|-------------|
| **Current Streak** | Days completed consecutively |
| **Best Streak** | Highest streak in history |
| **Visual Style** | Ring or flame (celebratory but calm) |
| **Pressure Level** | Low (informative, not motivational) |

---

### HABIT LIMIT

#### Maximum 12 Habits
- **Rationale:** Forces prioritization (research shows >10 habits → failure)
- **UX:** Warning when approaching limit, suggest deactivating

#### Deactivation
- Don't delete (preserve history)
- Mark as archived/paused
- Can be reactivated later

---

### HABIT DATA ARCHITECTURE

```sql
CREATE TABLE habits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  icon text,
  schedule_type text CHECK (schedule_type IN ('daily', 'weekdays', 'weekends', 'custom')),
  schedule_days int[] DEFAULT '{}', -- [0-6] for Sun-Sat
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

---

## FEATURE 7: ANALYTICS

### Core Philosophy
Analytics are mirrors showing who the user is becoming—patterns invisible day-to-day, progress that feels invisible, insights that drive change.

### Analytics Data Types

#### 1. GitHub-Style Contribution Heatmap
- **Display:** Year-view calendar heatmap
- **Color Intensity:** By tasks_completed / focus_minutes / habits_done (user selects)
- **Interaction:** Click day for details (what was accomplished?)
- **Purpose:** Visual progress, motivation, pattern spotting

#### 2. Weekly Summary
| Metric | Display |
|--------|---------|
| Tasks Completed | Count (e.g., 8/12) |
| Focus Hours | Total (e.g., 18.5 hrs) |
| Habit Streak Status | Current/best for each habit |
| Average Mood | Trend (↑ / → / ↓) |
| Week-over-Week | Comparison to previous week |

#### 3. Category Breakdown
- **Time spent by goal category:** Academic / Career / Health / Personal / Financial
- **Visual:** Pie chart or stacked bar
- **Purpose:** Understand life balance

---

### ANALYTICS DATA ARCHITECTURE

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

**Computation:** Pre-aggregated at midnight IST via Supabase Edge Function

---

---

## FEATURE 8: AI MANAGER

### Core Philosophy
The AI Manager is not a chatbot—it is a thoughtful personal assistant that knows your whole life, surfaces insights at the right moment, and acts proactively without being asked.

### Psychology Behind AI Manager

| Concept | Implementation |
|---------|-----------------|
| Proactivity | Suggests without asking (batched, not interruptive) |
| Context Awareness | Uses diary + tasks + focus + goals for understanding |
| Gentleness | Observational, not pushy |
| Transparency | High-confidence only; shows confidence score |
| Respect for Agency | Suggests, doesn't decide |

---

### AI CAPABILITIES (MVP)

#### 1. Morning Brief Generation
- **Trigger:** Daily at 8am IST (user-configurable)
- **Content:** 3-5 bullets synthesizing tasks, goals, habits, diary, focus
- **Processing:** Supabase Edge Function + Groq LLM
- **Caching:** Stored in morning_briefs table (quick reload)

#### 2. Task Suggestions
- **Trigger:** "What should I work on right now?" (manual or scheduled offer)
- **Logic:** Priority + due date + energy + available time
- **Context:** Current readiness score, focus capacity, goal progress
- **Display:** Ranked list with reasoning

#### 3. Diary Extraction
- **Trigger:** Immediate on entry save
- **Extraction via Groq:**
  - Mood sentiment (positive/negative/neutral/mixed)
  - Mentioned goals (auto-link with high confidence)
  - Action items (suggest as tasks)
  - Emotional state categorization
- **Confidence Threshold:** Only high-confidence <auto-applied; others shown for review

#### 4. Gentle Nudges
- **Examples:**
  - "You mentioned wanting to start exercising. It's been 9 days — want to create a habit?"
  - "You've been focusing on Career goals. Your Health goals might be overdue for attention."
  - "Your mood has been trending down. Thought you might enjoy journaling today."
- **Batching:** Max 1 nudge per day (not interruptive)
- **Tone:** Observational, not pushy

---

### AI DATA ARCHITECTURE

```sql
CREATE TABLE ai_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  suggestion_type text, -- "task", "nudge", "insight"
  title text NOT NULL,
  description text,
  related_entity_type text, -- "task", "habit", "goal"
  related_entity_id uuid,
  confidence_score numeric CHECK (confidence_score BETWEEN 0 AND 1),
  dismissed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE ai_extractions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  source_type text, -- "diary", "task", etc.
  source_id uuid,
  extracted_type text, -- "goal", "action_item", "sentiment"
  extracted_value text,
  confidence_score numeric CHECK (confidence_score BETWEEN 0 AND 1),
  created_at timestamptz DEFAULT now()
);
```

---

---

## FEATURE 9: FINANCE

### Core Philosophy
Finance tracking for a student is not about wealth building—it's about awareness, budgeting within limited means, and building healthy money habits early.

### Psychology Behind Finance

| Concept | Implementation |
|---------|-----------------|
| Awareness | See daily spend without judgment |
| Agency | Budget per category (student reality) |
| Frugality | Celebrate saving, not earning |
| Context | Know where money goes |
| Simplicity | Manual entry for MVP (SMS parsing later) |

---

### STUDENT-FOCUSED CATEGORIES

| Category | Examples | Budget Use |
|----------|----------|------------|
| **Food** | Canteen, mess, groceries | High tracking |
| **Transport** | Auto, bus, fuel | Regular |
| **Books/Stationery** | Textbooks, notebooks | Seasonal spike |
| **Entertainment** | Movies, games, events | Discretionary |
| **Shopping** | Clothes, accessories | Discretionary |
| **Hostel/Rent** | Room, utilities | Fixed |
| **Miscellaneous** | Everything else | Tracking |

---

### MANUAL ENTRY (MVP)

#### Quick Capture Format
- **Input:** "Spent 250 on books"
- **NLP Parsing:** Amount (250) + Category (books/stationery)
- **Fallback:** Show parsed result for confirmation if low confidence

#### Entry Fields
| Field | Type | Example |
|-------|------|---------|
| Amount | numeric | 250 |
| Category | enum | books |
| Note | text | "DSA book + notebook" |
| Date | date | Today (default) |

---

### DAILY LIVE SPEND

#### Display Trigger
- Shows on app open
- Shows current day's total spending
- Resets at midnight (IST)

#### Example Display
```
Today's Spend: ₹845
 Food: ₹450
 Transport: ₹150
 Books: ₹245
```

---

### MONTHLY BUDGET

#### Budget Setting
- **Per Category:** Set limit (e.g., "Food: ₹2000/month")
- **Smart Defaults:** Suggest based on user spending patterns

#### Progress Visualization
- **Progress Bar:** 0-100% of budget
- **Warning:** At 80% threshold
- **Color:** Green (good) → Yellow (caution) → Red (over budget)

#### Budget Flexibility
- Can update mid-month
- Shows overage if exceeded
- No shaming, just awareness

---

### UPI SMS PARSING (Future Implementation)

**NOT in MVP, but designed for future:**
- Auto-read bank/UPI SMS (with permission)
- Extract: amount, merchant, date, category (ML-based)
- Walnut-style implementation
- User review before applying

---

### FINANCE DATA ARCHITECTURE

```sql
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  amount numeric NOT NULL,
  currency text DEFAULT 'INR',
  merchant text,
  category text,
  payment_method text, -- "cash", "card", "upi", "other"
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
  alert_threshold int DEFAULT 80, -- Alert at 80% spent
  UNIQUE(user_id, category)
);
```

---

---

## COMPLETE DATABASE SCHEMA SUMMARY

### Core Tables (All Features)
1. **users** — Auth + profile
2. **readiness_scores** — Daily readiness calculation
3. **dashboard_preferences** — Widget layout, settings
4. **morning_briefs** — Cached daily briefs
5. **tasks** — Task management
6. **task_templates** — Reusable templates
7. **goals** — Goal tracking
8. **key_results** — OKR-style outcomes
9. **goal_checkins** — Weekly check-ins
10. **habits** — Habit definitions
11. **habit_completions** — Daily habit logs
12. **focus_sessions** — Focus timer logs
13. **focus_streaks** — Streak tracking
14. **diary_entries** — Journal entries
15. **diary_templates** — Journaling prompts
16. **transactions** — Financial logs
17. **budgets** — Category budgets
18. **ai_suggestions** — AI recommendations
19. **ai_extractions** — AI-parsed entities
20. **analytics_daily_snapshots** — Pre-computed metrics

### Critical Indexes (Performance)
- **All tables:** user_id for tenant isolation
- **Time-series tables:** (user_id, date/created_at DESC) for fast recent queries
- **Foreign keys:** Indexed automatically for join performance

---

---

## TECHNOLOGY STACK

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | Next.js 14+ | React, SSR, App Router, performance |
| **Styling** | Tailwind CSS | Rapid development, responsive, utility-first |
| **UI Components** | shadcn/ui | Accessible, customizable, TypeScript |
| **Backend** | FastAPI (Python) | Groq LLM integration, NLP, async support |
| **Database** | Supabase (PostgreSQL) | Auth, realtime, vector search, RLS |
| **AI/LLM** | Groq API | Low latency, cost-effective, multi-turn |
| **Mobile** | Capacitor | iOS/Android from same web codebase |
| **Hosting** | Vercel | Edge deployment, performance, Next.js native |

---

---

## ECOSYSTEM INTEGRATION MAP

### Cross-Feature Data Flow

| Trigger Event | Source Table | Data Flows To | Updates In |
|---------------|--------------|---------------|-----------|
| Focus session completed | focus_sessions | Readiness calculation | Tomorrow's focus_rate + Dashboard streak widget |
| Habit marked complete | habit_completions | Readiness calculation | Today's habit_rate + Dashboard streak display |
| Diary mood logged | diary_entries | AI Manager + Readiness | AI sentiment analysis + morning brief tone |
| Task created (due=today) | tasks | Dashboard | Today's Priorities surface |
| Task completed | tasks | Goals + Analytics | Goal progress %, Daily snapshot, Evening brief |
| AI pattern detected (weekly) | ai_suggestions | Morning Brief | Insight card content |
| Goal progress updated | goals | Analytics | Category breakdown visualization |
| Energy check-in | user input | Task filtering | Suggest low-focus or deep-work tasks |

### Feature Interdependencies
- **Dashboard** → Aggregates data from Tasks, Focus, Habits, Diary, Goals
- **AI Manager** → Provides Daily brief, uses Diary extractions, suggests Tasks
- **Tasks** → Link to Goals, feed Focus Mode, drive Analytics
- **Habits** → Feed into Readiness, visible on Dashboard streaks
- **Diary** → Feeds Readiness (mood), AI extraction, Morning Brief insights
- **Focus** → Updates Daily focus rate in Readiness, creates focus streaks
- **Goals** → Show progress in Analytics, link Tasks, motivation for routines
- **Finance** → Tracked separately but available for life balance analytics

---

---

## IMPLEMENTATION ROADMAP

### Phase 1: MVP Foundation (Weeks 1-4)
**Goal:** Core Dashboard + Tasks working end-to-end

| Week | Focus | Deliverable |
|------|-------|-------------|
| 1 | Database schema + Auth | Supabase setup, user auth (email/password) |
| 2 | Dashboard MVP | Readiness calculation, Brief (static), Priorities, Quick Capture |
| 3 | Tasks MVP | CRUD, NLP parsing, Four-bucket views |
| 4 | Integration | Tasks → Dashboard, cross-feature connections working |

### Phase 2: Core Ecosystem (Weeks 5-8)
**Goal:** Focus, Diary, Habits, Goals fully functional

| Week | Focus | Deliverable |
|------|-------|-------------|
| 5 | Focus Mode | Timer UI, pre/post-session rituals, session tracking |
| 6 | Diary | Entry types (text, voice, photo), mood tracking, search |
| 7 | Habits | Tracking UI, streaks, 12-habit limit enforcement |
| 8 | Goals | OKR structure, progress roll-ups from tasks |

### Phase 3: Intelligence Layer (Weeks 9-12)
**Goal:** AI Manager, Analytics, Finance operational

| Week | Focus | Deliverable |
|------|-------|-------------|
| 9 | AI Manager | Morning brief generation, task suggestions, nudges |
| 10 | Analytics | Heatmaps, weekly summaries, category breakdown |
| 11 | Finance MVP | Manual entry, category budgets, daily spend display |
| 12 | Polish | Mobile optimization, offline support, error handling |

### Phase 4: Launch Prep (Weeks 13-16)
**Goal:** Production-ready, portfolio-worthy deployment

| Week | Focus | Deliverable |
|------|-------|-------------|
| 13 | Testing | Unit tests, integration tests, edge cases |
| 14 | Performance | Optimization, caching, load testing |
| 15 | Documentation | README, API docs, portfolio writeup, setup guide |
| 16 | Launch | Deploy to production, social post, gather feedback |

---

---

## HALLUCINATED FEATURES (REJECTED)

These were proposed in research but **not implemented** due to MVP constraints:

| Feature | Why Rejected | Studious Alternative |
|---------|------------|----------------------|
| **True HRV/Biometric Tracking** | No wearables in MVP (requires Oura/WHOOP API) | Self-reported readiness: mood, sleep, focus, habits |
| **Bank API Integration** | Indian banks restrict API access; more friction | SMS parsing (future roadmap) + manual entry (MVP) |
| **Auto-Calendar Blocking** | Motion-style; too complex (requires calendar sync) | Manual "busy" status + integration potential (future) |
| **Social Leaderboards** | Consensus: harmful for mental health, anxiety | Personal records only (competitive vs. self) |
| **AI Writing Diary Entries** | Violates authenticity principle | Extraction + gentle nudges only, user writes |

---

---

## DESIGN ANTI-PATTERNS (ACTIVELY AVOIDED)

| Anti-Pattern | Source App | Why Avoid | Studious Alternative |
|--------------|-----------|----------|----------------------|
| "Don't break your streak!" | Duolingo | Creates anxiety, loss aversion obsession | Show what you gain by continuing; pause after 3 days |
| Gamified achievements for trivial actions | Multiple | Feels hollow, shallow, exploitative | Celebrate only meaningful personal records |
| Today auto-populates every due task | Todoist | Creates dumping ground, decision paralysis | Manual + capped at 5, warning when overloaded |
| Overdue tasks stay red forever | Many apps | Shame spiral, users avoid app | Soft highlight + "Let's catch up" + reschedule option |
| AI suggestions interrupt workflow | Some AI apps | Annoying, feels like nagging | Batch insights once daily (morning brief) |
| "Perfect week" achievements | Habit apps | Perfectionism trap—one miss equals failure | "Your best week this month" (comparative, not absolute) |

---

---

## RESEARCH CONSENSUS & CONFIDENCE

### High Confidence Findings (5/5 Sources)
✅ Readiness Score (0-100, weighted components)
✅ Morning Brief (3-5 bullets max)
✅ Tasks (energy-level classification)
✅ Focus Mode (90-min default)
✅ Diary (AI extraction via Groq)
✅ Quick Capture (NLP via Groq, Cmd+K)

### Medium Confidence Findings (3-4/5 Sources)
⚠️ Streaks (separate from daily goals)
⚠️ Evening Brief (optional reflection)
⚠️ Analytics Dashboard
⚠️ Finance tracking

### Lower Confidence (1-2/5 Sources)
❓ Habits (max 12)
❓ Social features
❓ Voice note transcription

---

---

## KEY DESIGN PRINCIPLES

1. **"Accurate but Kind"** — Never lie about reality, but frame it supportively
2. **Intrinsic Motivation** — Support autonomy, mastery, purpose (avoid dark patterns)
3. **Compound Interest** — Small habits → extraordinary results
4. **Energy Awareness** — Design for CS student reality (variable energy, deep work blocks)
5. **Batch Insights** — Never interrupt flow; surface wisdom in structured moments (morning)
6. **Flexibility Over Rigidity** — Pause ≠ fail; archive ≠ delete
7. **Authenticity** — User writes, AI extracts; never generate emotional content
8. **Transparent AI** — Show confidence scores, explain reasoning

---

---

## BUILD CHECKLIST FOR SOLO DEVELOPER

### Quick Start (First 4 Weeks)
- [ ] Supabase project setup (auth, database)
- [ ] Database schema migration (all 20 tables)
- [ ] Next.js project scaffold (App Router, Tailwind, shadcn/ui)
- [ ] Auth flow (email signup/login → JWT)
- [ ] Dashboard readiness calculation
- [ ] Quick Capture NLP (Groq integration)
- [ ] Today view (task display + filtering)
- [ ] Task CRUD (create, edit, complete, archive)

### Weeks 5-8 (Core Features)
- [ ] Focus Mode timer UI + session tracking
- [ ] Diary entry forms (text, voice, photo)
- [ ] Mood tracking + AI extraction
- [ ] Habits CRUD + completion tracking
- [ ] Goals setup + Key Results
- [ ] Goal-Task linking + progress calculation
- [ ] Dashboard Morning Brief (static first)

### Weeks 9-12 (Intelligence)
- [ ] Morning Brief AI generation (Groq Edge Function)
- [ ] AI task suggestions
- [ ] AI gentle nudges
- [ ] Analytics heatmap + weekly summary
- [ ] Finance manual entry + budgets
- [ ] Dashboard evening brief

### Weeks 13-16 (Polish & Launch)
- [ ] Mobile responsive (iOS/Android testing)
- [ ] Offline support (sync queue)
- [ ] Performance optimization (React Query, pagination)
- [ ] Unit + integration tests
- [ ] Error handling + edge cases
- [ ] Documentation (README, API, setup)
- [ ] Deploy to production (Vercel)

---

## CONCLUSION

**Studious** is a comprehensively designed Life OS that:
- ✅ Grounds every feature in research (5 AI sources, 80+ competitor analysis)
- ✅ Respects psychological principles (intrinsic motivation, no dark patterns)
- ✅ Focuses relentlessly on CS student reality (energy, focus, growth)
- ✅ Remains technically buildable (16 weeks, solo developer)
- ✅ Avoids feature creep (MVP clear, future roadmap explicit)

**Start with Dashboard.** It has the strongest research consensus, clearest scope, and serves as the integration point for all other features. Building it well establishes the app's "nervous system."

---

**Generated:** April 7, 2026  
**Status:** Implementation-Ready ✅
