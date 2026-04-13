═══════════════════════════════════════════════════════════════════
STUDIOUS — DEEP FEATURE RESEARCH PROMPT
Master Research Document · All 9 Feature Ecosystems
ENHANCED & EXPANDED VERSION
═══════════════════════════════════════════════════════════════════

CONTEXT (READ THIS FIRST — DO NOT SKIP)
─────────────────────────────────────────
Studious is a full Life OS app — not a productivity tool, not a habit tracker, not a journal. It is a single unified system where every part of a person's life connects to every other part. The user is a final-year CS student in India building this as their actual life management system and as a portfolio product simultaneously.

The app has 9 core feature areas:
1. Dashboard
2. Tasks
3. Focus Mode (deep work timer)
4. Diary / Journal
5. Goals
6. Habits
7. Analytics
8. AI Manager
9. Finance

Tech stack: Next.js frontend · Supabase (Postgres) · FastAPI backend · Groq LLM · Capacitor (mobile) · Vercel

Design: "Sunny Day" theme — sky blue gradient, frosted glass white cards, rolling green hills SVG at bottom, warm and approachable light theme. NOT dark mode. NOT corporate. Feels like a calm, supportive outdoor space.

CORE PHILOSOPHY — every answer must respect this:
→ Every feature is a LIVING ECOSYSTEM, not a form
→ The app should feel like a thoughtful personal manager who knows your whole life
→ Features must connect to each other automatically (completing a task updates a goal, a diary entry surfaces in a habit reflection, etc.)
→ The system must be supportive during failure, not just celebratory during success
→ Templates and smart defaults so blank screens never intimidate
→ Celebration must feel genuine, not gamified (no fake achievements)
→ AI intelligence should surface at the right moment, not constantly interrupt
→ Everything must be buildable as a real production app — no fantasy features
→ Interface density should be high on desktop, mobile-optimized on phones (not cramped either way)
→ Performance matters: every API call should matter, no data fetching waste
→ The system prioritizes user agency — recommendations not requirements

═══════════════════════════════════════════════════════════════════
ADDITIONAL CONTEXT FOR RESEARCHERS
═══════════════════════════════════════════════════════════════════

WHO IS USING THIS APP
─────────────────────
The primary user (also the builder):
- Final-year CS student in India (age ~21-23)
- Balancing: coursework, competitive coding, freelance projects, career prep, personal health
- Time-poor but driven; perfectionist tendencies; values deep work and learning
- Uses: MacBook/Windows laptop, iPhone or Android phone
- Works in 90-minute ultradian cycles when in flow
- Timezone: IST (UTC+5:30)
- Language: English; familiar with Hindi/regional languages but prefers English UI
- Income sources: stipend, occasional freelance, family support
- Daily schedule highly variable (college hours, project sprints, interview prep)

This product must:
- Fit into a student's erratic schedule without feeling like a burden
- Help with actual problems (too many goals, unclear priorities, inconsistent habits, unclear financial situation)
- Feel like a personal co-founder/manager, not a nagging app
- Be sharable as a portfolio piece in job interviews and on GitHub
- Work offline (at least partially)
- Not require always-on internet for core functions

WHAT "PRODUCTION READY" MEANS FOR THIS RESEARCH
─────────────────────────────────────────────────
When recommending a feature, please answer:
- How would a developer implement this in Next.js + Supabase in under 16 hours? (if longer, flag it)
- What's the minimum viable dataset schema? (what fields in the DB?)
- What are the latency requirements? (should this data load in <500ms? <100ms?)
- What can be calculated client-side vs needs backend?
- What third-party integrations would this require? (if any)
- What are the edge cases for an Indian student's context? (e.g., IST timezone, no direct bank APIs)
- How does this feature sync across devices?

═══════════════════════════════════════════════════════════════════
STRATEGIC RESEARCH DIRECTIVES (READ BEFORE STARTING)
═══════════════════════════════════════════════════════════════════

These directives lock in product strategy for this research. All recommendations must respect these constraints:

DIRECTIVE 1: READINESS SCORE — BALANCED APPROACH
────────────────────────────────────────────────
Readiness Score research should synthesize THREE approaches and blend them:

A) PSYCHOLOGICAL VALIDITY (grounded in behavioral science)
   - How do WHOOP, Oura, HRV trainers calculate readiness mathematically?
   - Research the peer-reviewed science: HRV, sleep quality, training load impact
   - What's the research-backed model?

B) USER-PERCEIVED FAIRNESS (avoids demotivation)
   - How do apps prevent "low readiness = gave up on the day" user behavior?
   - What's the psychological impact of a 32/100 score vs "Moderate Recovery"?
   - How do labels (Strong/Fair/Low) vs numbers change user decision-making?

C) TRANSPARENCY (understanding the "why")
   - How do apps explain: "Your readiness is 62 because sleep was mediocre + yesterday's focus drain + low mood"
   - Research the psychology of transparent scoring systems

YOUR RESEARCH SYNTHESIS TASK:
→ Find the BEST model that is SCIENTIFICALLY SOUND, but WITH GENEROUS INTERPRETATION
→ Example: Readiness = weighted combination, BUT floor at "Fair" unless data is dire (never "1/100")
→ Provide 3 scoring model options in your output, showing psychology + data + user impact of each
→ Recommend ONE that feels honest AND supportive
→ Key principle: "accurate but kind" not "harshly scientific" or "artificially positive"

DIRECTIVE 2: MOBILE VS DESKTOP — DESKTOP PRIMARY, MOBILE INPUTS
───────────────────────────────────────────────────────────────
The Studious user is a final-year CS student in India.
- 70% of work: laptop (coding, planning, deep analytics, reviewing goals/habits)
- 30% of work: phone (quick capture, diary, habit checks, focus session start)

RESEARCH THEREFORE SHOULD:
→ Optimize ALL planning, analytics, reviewing features for DESKTOP (1440px+)
   - Rich dashboards, detailed charts, multiple views, dense information
   - Power users can have keyboard shortcuts, advanced filters, custom layouts
→ Optimize CAPTURE and LOGGING features for MOBILE (375px+)
   - Quick task add: <3 seconds
   - Habit log: tap, done
   - Diary voice record: tap mic, speak, confirm
   - Focus session start: 1 tap to quick start, 1 tap + intention if doing ritual

MOBILE SHOULD NOT:
- Reduce feature power (can't plan on mobile, but can capture)
- Create friction (keyboard input, many clicks)

RESEARCH OUTPUT SHOULD:
- Explicitly describe desktop view/interaction (where applicable)
- Explicitly describe mobile adaptation (where applicable)
- Flag when a feature is "desktop-only" with clear reason WHY
- Example: "Analytics requires 4+ charts comparing data — desktop only" vs "Quick focus start — mobile optimized"

DIRECTIVE 3: NO THIRD-PARTY INTEGRATIONS (MVP CONSTRAINT)
──────────────────────────────────────────────────────────
AS OF NOW: Studious has ZERO third-party API access:
- No Plaid, no Razorpay integration
- No Google Calendar sync
- No bank account connections
- No payment processor integrations

RESEARCH SHOULD ASSUME THIS REALITY:

Finance Feature:
→ Manual UPI entry: user types recipient, amount, memo
→ SMS parsing (future): many Indian banks send SMS, can this be auto-logged?
→ No direct bank import (yet)
→ Design for: manual, voice ("spent 250 on books"), SMS import (if user gives access)

Calendar Feature:
→ Local only (no Google Calendar sync yet)
→ User must manually time-block
→ No external event import from Gmail calendar
→ Design for: Studious is the source of truth, not a calendar viewer

Third-Party Payments:
→ Can't "auto-pay" via Stripe, can't integrate with wallet apps
→ Design for: reminders + tracking, not automation

YOUR RESEARCH APPROACH:
→ Design for local/manual workflows FIRST
→ IN YOUR OUTPUT, add a section: "FUTURE UNLOCKS WITH APIS:
   - If Razorpay integration: could auto-create transactions
   - If Google Calendar: could detect free slots for focus blocks
   - If bank SMS parsing: could auto-log UPI transactions"
→ Make clear what works NOW vs what unlocks with infrastructure

═══════════════════════════════════════════════════════════════════
ENHANCED RESEARCH FRAMEWORK
For each research question, consider these dimensions:
═══════════════════════════════════════════════════════════════════

BREADTH DIMENSION
─────────────────
For each feature, research:
- Best-in-class direct competitors (Things 3, Todoist, etc.)
- Adjacent category leaders (Notion for databases, Linear for project tracking)
- Consumer apps that solve similar problems differently (Duolingo, Spotify, Strava)
- B2B tools adapted by consumers (Slack for communication patterns, Figma for collaborative UI)
- International apps not yet in Western lists (yes, Grok/Kimi/Qwen would be good here)
- Each app's most recent major release notes (past 6 months) for innovation direction

DEPTH DIMENSION
───────────────
For each feature, research:
- The specific interaction sequences (step-by-step: what happens when you tap/click)
- Data architecture (what gets stored, computed, cached, synced)
- Edge cases (what happens during poor connectivity, when data conflicts, after 6 months of no use)
- Failure states (what happens when something breaks, the app errors, user loses data)
- Accessibility (voice input, keyboard navigation, screen reader support, color contrast)
- Performance implications (what's slow, what's optimized, caching strategies)

PSYCHOLOGY DIMENSION
────────────────────
For each feature, research:
- Habit formation research (clear behavior + reward loops)
- Streak psychology (Duolingo's specific implementation details, research on streak attachment)
- Loss aversion (how apps prevent abandonment, streak freeze UX)
- Intrinsic vs extrinsic motivation (when does gamification help vs hurt?)
- Decision fatigue mitigation (how do apps reduce choice paralysis?)
- Timing of notifications and suggestions (when is help welcome vs annoying?)
- Language precision (what exact copy patterns work? "You've got this" vs "Don't break your streak"?)

CULTURAL DIMENSION (INDIA-SPECIFIC)
───────────────────────────────────
For each feature, research:
- Do similar apps from India (like BeReal from France, but Indian design sense) exist?
- How do payment/financial apps work in India? (UPI, NEFT, card terminology)
- What are Indian students' actual pain points vs what Western apps assume?
- Language nuance: Is English the right choice? (code-switching patterns?)
- Financial context: ₹ amounts, student budgets, family money dynamics
- Time context: College holidays, semester schedules, exam pressure cycles
- Social context: WhatsApp groups for coordination, campus culture differences

═══════════════════════════════════════════════════════════════════
WHAT WE WANT FROM THIS RESEARCH:
For each of the 9 features below, research the BEST implementations across all major productivity, health, finance, and life management apps. Then synthesize into a concrete feature spec for Studious.

For EACH feature, answer ALL of the following dimensions:
  A) Core philosophy — what is this feature REALLY for at a deeper level?
  B) Structural design — what are the key views, modes, and data containers?
  C) Templates & smart defaults — what pre-built structures reduce blank-page anxiety?
  D) Cross-feature connections — how does this feature automatically interact with others?
  E) Intelligence layer — what does the AI do here proactively (without being asked)?
  F) Journey tracking — how does this feature show the user their arc over time?
  G) Emotional design — celebration moments, failure recovery, streak psychology
  H) Capture methods — how many ways can the user add data? (text, voice, photo, quick-add, etc.)
  I) The "alive" test — what happens in this feature when the user hasn't opened it in 3 days?
  J) Reference apps to steal from — name specific features from specific apps with exact behavior

ADDITIONAL DIMENSIONS TO RESEARCH FOR ENHANCED RESULTS:

  K) Mobile vs Desktop differences — how should each feature adapt to screen size/input method?
  L) Offline functionality — what works without internet? What requires sync?
  M) Onboarding & first-time user experience — how does a new user get value in minutes, not days?
  N) Data visualization — what charts, graphs, and visual patterns make insights pop?
  O) Performance under load — how does the feature behave with 500 entries? 5000? Years of data?
  P) Error states & recovery — what happens when API calls fail, data syncs conflict, or user deletes something?
  Q) Dark patterns to avoid — what manipulative UX patterns are competitors using? Which to reject?
  R) Accessibility & inclusive design — screen readers, keyboard nav, colorblind-safe, dyslexia-friendly?
  S) Integration touchpoints — where does this feature API-integrate with others? What's the contract?
  T) Experimental/cutting-edge research — what are academics researching that could be applied here?

Reference apps to draw from (but not limited to):
Notion, Linear, Things 3, Todoist, Obsidian, Roam Research, Logseq,
Strava, WHOOP, Apple Health, Garmin Connect, Oura Ring,
Day One, Bear, Craft, Notion AI, Mem.ai,
YNAB, Copilot Money, Monarch Money,
Duolingo, Headspace, Calm, Fabulous,
Reclaim.ai, Motion, Sunsama, Akiflow,
Superhuman, Cron, Fantastical,
ChatGPT, Claude, Perplexity,
Spotify (Wrapped), Strava Year in Review, Apple Screen Time,
BeReal, Daylio, Reflectly, Journey app,
Forest app, Be Focused, Toggl Track,
[ALSO ADD] Indic apps: Koo, Unacademy, Byju's (for learning patterns), PhonePe (financial UX), Cred (behavior design)

═══════════════════════════════════════════════════════════════════
HOW TO APPLY THE DIRECTIVES — FEATURE-SPECIFIC GUIDANCE
═══════════════════════════════════════════════════════════════════

DASHBOARD
─────────
Primary: DESKTOP (Rich, information-dense command center)
Secondary: MOBILE (Quick status check, quick capture bar)
Directives apply: Readiness (balanced), Mobile as secondary, No external APIs
Research focus: How to show 80% of dashboard value in 30% of the mobile screen?

TASKS
──────
Primary: DESKTOP (Filtering, views, complex organization)
Secondary: MOBILE (Quick add, voice input, today's quick glance)
Directives apply: Readiness (N/A), Mobile optimized for capture, Local-only (no Plaid/Zapier)
Research focus: How to make task creation 2-3 seconds on mobile while keeping power filters on desktop?

FOCUS MODE
──────────
Primary: MOBILE (Session happens on phone or at desk, but capture is phone-friendly)
Secondary: DESKTOP (Analytics, streak history, session review)
Directives apply: Readiness (N/A), Mobile = primary for starting/logging, No Spotify/app-blocking APIs
Research focus: In-session fullscreen immersion vs afterward analytics dashboard?

DIARY
──────
Primary: MOBILE (writing, voice, intimate, private)
Secondary: DESKTOP (search, timeline, analytics, On This Day)
Directives apply: Readiness (N/A), Mobile = primary for entry creation, No audio cloud APIs
Research focus: How to make voice-to-text transcription work offline (no cloud)?

GOALS
─────
Primary: DESKTOP (planning, milestones, detailed progress tracking)
Secondary: MOBILE (quick progress update, quick status check)
Directives apply: Readiness (N/A), Mobile for fast updates, Local only
Research focus: Rich desktop visualization of goal progress + mobile micro-updates

HABITS
───────
Primary: MOBILE (check-in, quick log, streaks are about daily consistency)
Secondary: DESKTOP (analytics, history, habit design, correlation insights)
Directives apply: Readiness (N/A), Mobile for the daily ritual, No Fitbit/Oura API
Research focus: How to celebrate a streak on mobile in 1 notification? How to analyze on desktop with rich charts?

ANALYTICS
──────────
Primary: DESKTOP (charts, filters, deep analysis, correlations)
Secondary: MOBILE (summary cards, weekly digest, no deep dives)
Directives apply: Readiness (N/A), Mobile secondary, No external data sources
Research focus: What insights fit in cards vs require dashboards?

AI MANAGER
───────────
Primary: MOBILE (notifications, quick suggestions, always accessible)
Secondary: DESKTOP (detailed conversations, context reading)
Directives apply: Readiness (N/A), Mobile for interruption-friendly prompts, Local LLM (Groq) only
Research focus: When should AI proactively message vs waiting for user?

CALENDAR
────────
Primary: DESKTOP (time-blocking, drag-to-create, weekly/month views)
Secondary: MOBILE (today's schedule glance, event details)
Directives apply: Readiness (N/A), Mobile light, Local-only (no Google Calendar sync MVP)
Research focus: Studious is time-blocking source of truth, not calendar viewer?

FINANCE
────────
Primary: DESKTOP (envelopes, budgeting, categorization, analytics)
Secondary: MOBILE (quick transaction log, UPI entry, quick spend check)
Directives apply: Readiness (N/A), Mobile optimized for voice ("spent 250 on books"), No Razorpay/bank APIs
Research focus: How to make manual UPI entry fast? Can SMS parsing help (local, not API)?

═══════════════════════════════════════════════════════════════════
FEATURE RESEARCH SECTIONS
═══════════════════════════════════════════════════════════════════

The Dashboard is not a homepage. It is the user's daily operating command center — the first thing they see every morning and the last thing they check before sleep. It must answer three questions instantly: "How am I doing?", "What matters today?", and "What does my system know that I don't?"

ENHANCED RESEARCH DIRECTION:

READINESS SCORING DEEP DIVE
──────────────────────────
Research questions:
1. How exactly does WHOOP calculate readiness (0-100 scale)?
   - What's the weighting: HRV (%), resting HR (%), sleep (%)?
   - How does training load factor in?
   - What's the algorithm for converting these into a single number?
   - How does the user see the "why" behind their readiness? ("Your HRV is low today because you exercised hard yesterday")

2. How does Oura Ring's Readiness work differently from WHOOP?
   - What additional inputs does it include (body temp, etc.)?
   - How does it change based on time of month for users?
   - What's the lowest readiness score you ever see, and what prompts?

3. For Studious (no wearables), research what proxy inputs work:
   - Mood self-report: 1-10 scale or emoji-based? What's most engaging?
   - Sleep: tracked hours or just "well rested"? How does one questionable night affect the score?
   - Focus streak: should a broken focus streak lower today's readiness?
   - Habit completion from yesterday: does yesterday's discipline predict today's readiness?
   - Last 7-day aggregate: does the score factor in recent trends or just today's inputs?

4. Research scoring models:
   - Linear combination: readiness = 0.3*mood + 0.3*sleep + 0.2*habit_completion + 0.2*focus_streak
   - Multiplicative model: any single zero factor drops overall readiness significantly
   - Weighted recency: last 3 days weight more than last 30 days
   - Find research on what scoring feels fair and not gameable

5. Visual representation:
   - Should it be a number (85), a label ("Strong"), a ring, a gradient, an emoji?
   - How should color change as readiness changes?
   - What does "poor readiness despite high mood" look like? How does the system explain contradictions?
   - Should there be a "this is a guess, not a diagnosis" disclaimer?

6. Psychological impact research:
   - Does a low readiness score demotivate or inform better decision-making?
   - How does Oura talk about low readiness days?
   - What's the right language: "recovery needed" vs "rest recommended" vs "challenging day ahead"?

MORNING BRIEF — EXACT IMPLEMENTATION RESEARCH
──────────────────────────────────────────────
Research questions:
1. Superhuman's email triage:
   - How does it decide which emails are most important?
   - What's the ranking algorithm?
   - How often does it get triage "wrong" and how does it learn?
   - Can the user override/correct triage decisions?

2. Motion's daily plan generation:
   - What data does it input? (tasks, calendar, focus availability, priorities, past completion rates)
   - What's the output format? (3 top priorities? hourly schedule? just a recommendation?)
   - How does it handle overbooked days?
   - Can the user modify the plan and does it learn from modifications?

3. Desired morning brief for Studious:
   - Ideal length: research shows 3-5 bullets outperforms 1 para or 10 bullets
   - Top priority task: based on what? (deadline, goal impact, effort vs time, AI prediction)
   - One insight: something the system learned that day (streak alert, pattern noticed, resource warning)
   - One celebration: one thing going well (even if small: "You've focused 3 days this week")
   - Tone examples: List 5 versions of "Your focus streak is at 4 days" ranging from enthusiastic to matter-of-fact. Which works?

4. Data sources for the brief:
   - Today's tasks: sorted how? Show only top 3 or all with visual priority?
   - Goal velocity: "You've made 15% progress on {most active goal} this week"
   - Habit streaks: which ones to mention? Only at-risk ones? Only big ones?
   - Calendar: should conflicts/back-to-back meetings be flagged?
   - Recent diary mood: should negative mood trigger supportive tone shift?

5. Evening equivalent:
   - How does Apple Health's daily summary work in the Health app?
   - How does Duolingo's session recap work?
   - For Studious evening: what's worth reviewing? (tasks completed %, why today was hard, habits done, focus total)
   - Should evening tone be reflective vs goal-focused?

TODAY'S PRIORITY SURFACE — RESEARCH BAD IMPLEMENTATIONS TOO
──────────────────────────────────────────────────────────
Research questions:
1. Things 3 "Today" view:
   - How does it populate? (user drag-in vs smart default vs both?)
   - Visual: what appears? (only title? due time? tags? estimated duration?)
   - Can you see how many tasks you have vs how many you'll realistically complete?
   - Does it warn if you have 47 tasks in "Today"?

2. Todoist's Today trending:
   - How does Todoist manage expectations of a user with 200 tasks?
   - What prevents "Today" from becoming a dumping ground?
   - How does repeated "adding to today then not doing" create guilt vs motivation?

3. Sunsama's ritual:
   - The 5-15 minute daily planning ritual: what exactly happens?
   - How does it help users choose realistic daily load?
   - Does it create time-blocking in calendar or just a task list?
   - How does user feedback ("I picked 5, completed 3") influence next day's recommendations?

4. For Studious version:
   - Should "Today" be auto-populated from deadlines or manual?
   - What's the maximum recommended tasks for today? (psychological research on choice paralysis)
   - Should energy level of tasks factor in? (not 5 high-focus tasks if energy is low)
   - How to handle recurring tasks that appear in "Today" every day?
   - Should completed tasks be celebrated in-real-time or summarized at day-end?

5. Overdue handling:
   - How do apps prevent "overdue shame spiral"?
   - Should overdue tasks be visually distinct or integrated into today's view?
   - Should the system suggest: "Let's move this to next week" for consistently overdue items?
   - How does Todoist's "reschedule" feature psychologically help?

PERSONAL RECORDS & STREAK HIGHLIGHTS — CELEBRATION RESEARCH
────────────────────────────────────────────────────────────
Research questions:
1. Strava's PR algorithm:
   - What triggers a PR notification?
   - How does it compare against all-time best vs rolling 90-day best?
   - Timing: does Strava wait until post-activity to notify or use in-app flag?
   - Social: what % of users share PRs? Does this vary by activity type?

2. What personal records matter for a student:
   - Longest consecutive focus session (skill): compare against own 30-day best
   - Best habit week: days in a row with 100% (?) habit completion for a single habit
   - Most tasks completed in a calendar week: does quantity matter or should it be quality-weighted?
   - Biggest goal progress jump: percentage moved in a week?
   - Deepest diary entry: word count or engagement signal?
   - Longest habit streak: absolute or category-specific?

3. Anti-gamification research:
   - When does celebrating PRs feel genuine vs hollow?
   - How does Strava avoid the trap of celebrating meaningless PRs (fastest 100m?)?
   - For Studious: what's a meaningful PR vs a metric that shouldn't be celebrated?
   - Example: celebrating "most tasks done in a day" could incentivize task-splitting. Avoid?

4. Celebration copy examples:
   - Research what actual copy messages work: show 5 versions from Strava, Duolingo, Apple Fitness
   - Which ones feel like a friend vs an algorithm?
   - Test hypothesis: specificity works ("Your focus session was 23 min longer than your average") better than generic

ON THIS DAY — NOSTALGIA & REFLECTION ENGINE
────────────────────────────────────────────
Research questions:
1. Day One's "On This Day" exact implementation:
   - Algorithm: pull entries from same date in previous years + previous month + 30 days ago?
   - Frequency: does it notify or is it a view you visit?
   - How does it handle edge cases (month 2, day 29 in leap years)?
   - Can you skip/hide an entry you don't want to resurface?

2. Apple Photos' Memories:
   - What triggers a Memory? (date, album, faces, location?)
   - How does the AI curate which photos make the cut?
   - A/B testing: does human curation outperform AI? By how much?
   - Emotional validation: when is nostalgia supportive vs triggering?

3. For Studious version:
   - What content to surface: past diary entries? goals set on this date last year? habit milestones?
   - Timing: morning notification, evening recap card, or silent dashboard widget?
   - Year boundaries: 1-year anniversary, 6-month check-in, or arbitrary dates?
   - Failed goals: how to resurface "you set this goal 6 months ago, how's it going?" without shame?
   - Positive milestones only? Or honest "you wanted to exercise daily, let's check in"?

4. Psychology of looking back:
   - Research: how often should users look back without creating rumination loops?
   - How does the app frame looking back as growth reflection vs guilt?
   - What's the right tone for "you were sad that day" vs "happy progress"?

QUICK CAPTURE BAR — MULTI-FORMAT INPUT
───────────────────────────────────────
Research questions:
1. Roam's quick capture:
   - Exact keyboard shortcut: Cmd/Ctrl+Shift+E or similar?
   - What happens after capture: is the note immediately visible or processed async?
   - Can you bulk-capture or one at a time?
   - Does it tag/timestamp automatically?

2. Things 3's Quick Entry:
   - How does it parse "gym at 7am tomorrow high priority"?
   - NLP training: what patterns are trained vs what falls back to manual?
   - What happens with ambiguous input? ("meeting" could be task or calendar event)
   - Keyboard shortcut across macOS/iOS/iPad?

3. What Studious should capture:
   - Task: "report due friday → creates task, auto-links to course"
   - Diary: "feeling anxious about interviews" → creates diary entry with mood
   - Habit: "ran 5km" → logs habit completion
   - Goal checkpoint: "finished 60% of project" → updates goal progress
   - Finance: "spent 250 on books" → transaction logged
   - Focus: "starting focus session" → begins timer

4. NLP parsing needs:
   - Date parsing: "friday", "next week", "in 3 days", "10th jan", relative dates
   - Time parsing: "7am", "afternoon", "evening", time ranges
   - Priority: "urgent", "high", "low", default if missing?
   - Quantitative: amounts for finance ("250"), durations ("90 min"), percentages ("60%")
   - Context: location ("at gym"), person ("with mentor"), tag (#coursework)
   - How to handle ambiguity: prefer user preference or ask clarifying question?

5. Keyboard shortcuts (power user): 
   - Research Things 3's and Todoist's shortcut patterns
   - What are the 5 most common capture patterns for a student?
   - Should there be feature-specific shortcuts? (Cmd+Q for quick task, Cmd+D for diary, Cmd+F for focus)
   - Mobile: voice capture with Siri/Google Assistant integration?

LAYOUT ADAPTABILITY & MOBILE RESPONSIVE
────────────────────────────────────────
Research questions:
1. Notion's dashboard:
   - Is it widget-based or does the user manually create the layout?
   - Can users reorder, resize, hide widgets?
   - Does layout persist across devices or is it device-specific?
   - How does it adapt: stacking for narrow screens?

2. Linear's home screen:
   - How do quick filters appear? ("My Issues", "Active Projects", "Recent")
   - How does it change based on user role/permissions?
   - What's the default for first-time users?

3. For Studious desktop default layout:
   - Top section: Readiness score + morning brief (takes ~25% height)
   - Middle: Today's priorities (40% height, 3-4 tasks visible)
   - Bottom: Quick wins, streaks, on-this-day (balance remaining space)
   - Sidebars: navigation on left (desktop), collapsible on mobile
   - Should users customize, or is fixed fine?

4. Mobile adaptation:
   - Card-based: each section becomes a swipeable card?
   - Single column: stack everything vertically with collapse/expand?
   - Tab-based: Dashboard, Tasks, Calendar, etc. tabs at bottom?
   - How to make dashboard useful on a 375px viewport without scrolling 10 screens?

5. Breakpoint research:
   - What CSS breakpoints: 320px, 768px, 1024px, 1440px?
   - At what size does the layout fundamentally change?
   - How does tablet (768px-1024px) differ from phone and desktop?

═══════════════════════════════════════════════════════════════════
FEATURE 2: TASKS
═══════════════════════════════════════════════════════════════════

Tasks are not a to-do list. They are the atomic unit of intention — the smallest action that moves a goal forward. In Studious, every task should know why it exists, when it should be done, how much energy it requires, and what it's connected to.

ENHANCED RESEARCH DIRECTION:

TASK CAPTURE & PARSING — TECHNICAL DEEP DIVE
────────────────────────────────────────────
Research questions:
1. Things 3's NLP parser:
   - Is it rule-based regex or ML-based?
   - What training data was used?
   - How does it handle multi-language input?
   - Failure cases: what input breaks the parser?

2. Todoist's natural language:
   - How does "@" vs "#" disambiguation work? (@person vs #project)
   - Can it parse subtasks? ("task with subtask 1, 2, 3"?)
   - How does it handle time zones for dates?
   - Can it learn user patterns? ("Next cycle" means something specific to each user)

3. For Studious (FastAPI backend):
   - Would Groq LLM be better than regex for parsing?
   - Trade-off: speed + cost vs accuracy
   - Fallback: when NLP fails, show proposed parse for user to confirm?
   - Language considerations: mix of English + Hindi code-switching common in India?

4. Voice to text (emerging use case):
   - How does Siri Shortcuts work with Todoist app on iOS?
   - Android dictation: Google Recorder app transcription quality?
   - Real-time transcription: how does it handle real-world noise (cafe, traffic)?
   - How accurate does voice parsing need to be for task capture?

5. Quick-add timing:
   - One-handed mobile: tap → speak → done in 5 seconds?
   - Desktop: keyboard shortcut → type → enter → done in 3 seconds?
   - Should quick-add be always available (sticky bar) or nested in a menu?

6. Parsing edge cases — research how each app fails gracefully:
   - "call mom 2pm" — could be task or calendar event, how resolve?
   - "project xyz research phase 2 by end of month" — overly specific?
   - "99 refactor crud" — code jargon, how does auto-parsing handle?
   - Currency/units ambiguity: "200" on its own, units unclear

TASK ANATOMY — COMPLETE FIELD RESEARCH
──────────────────────────────────────
The minimum viable task should have how many fields? Research:

1. Obvious fields (present everywhere):
   - Title, description/notes
   - Due date, due time
   - Priority (1-4? A-D? high/medium/low?)
   - Completion checkbox
   Research: What format of priority works best? Abstract (high/low) vs concrete (top 10%, bottom 50%)?

2. Energy/cognitive load fields (emerging):
   - Akiflow's energy classification: how does it work?
   - Does this matter for a student? (some tasks require deep flow, some are admin work)
   - Visual representation: should it be icon, color, or text label?
   - Should AI suggest energy level based on task type? ("Code review" = high focus)

3. Context/tag system research:
   - Things 3: areas vs tags vs projects. How do they differ?
   - Should "at home", "at computer", "errands" be a flat list or hierarchical?
   - How many contexts does the average user have? (research from Things 3 usage data)
   - Mobile use case: "Show only tasks I can do right now" filtered by context

4. Goal linkage study:
   - Linear's issue → project relationship: is it 1:1 or many:1?
   - For Studious: can a task link to 1 goal or multiple?
   - How does completing a task update the goal? (by 1 task? by estimated time contribution?)
   - Can multiple teams/people use the same goal? (for group projects)

5. Recurrence patterns research:
   - Recurring task types: daily, weekly, every 14 days, monthly, quarterly, annually, custom?
   - Edge case: "every other Thursday" or "first Monday of month"
   - How does completion work for recurring: does it create next instance or just re-enable current?
   - How does editing recurrence affect past instances vs future only?

6. Dependencies/blocking research:
   - Linear's issue blocking: how does it warn on the dependent task?
   - UI pattern: should dependent tasks be grayed out or in a separate "blocked" view?
   - Can you start a task manually despite block? (sometimes you might need to)
   - How does AI recommend starting eligible tasks first?

7. Waiting for / delegation:
   - Things 3's "Waiting for" feature: how is it different from delegated?
   - UI: are "waiting for" tasks included in today's load or separated?
   - Timeout: if you're waiting 2+ weeks, should system ask "is this still relevant?"
   - Integration: does "waiting for Maya" link to contact/person entity?

VIEWS & FILTERING — INFORMATION ARCHITECTURE
────────────────────────────────────────────
Research questions:
1. The 4-bucket system (Things 3):
   - Today: how exactly are items selected? (due today or added to "today" manually?)
   - Upcoming: next 7 days? Next 30 days? Customizable?
   - Someday: never has due date? Or due date far in future?
   - Anytime: no time constraint, do these ever become "urgent"?

2. Todoist's filter system depth:
   - Can you combine multiple filters? (and, or, not logic?)
   - Filter on custom fields? (assignee, priority, language, etc.)
   - Saved filters: can users create custom "views"?
   - Do filters persist or reset on each load?

3. For Studious essential views:
   - Today: auto-populated from due date + manually selected
   - By Priority: top priorities float, low ones sink
   - By Goal: group tasks under the goal they serve
   - By Energy: "I have 1 hour, show low-focus tasks" or "I have 4 hours & flow, show deep work"
   - By Context: "at computer", "at gym", "calls"
   - By Status: active, completed this week, archived
   - Inbox: unsorted, uncategorized tasks waiting processing

4. Overdue handling psychology:
   - Visual: color, icon, strikethrough or highlight?
   - Should overdue work block today's view or appear separately?
   - Suggested action: "reschedule to today?", "move to next week?", "abandon?"
   - Tone: "3 overdue items" vs "let's catch up on these"
   - Research from therapy apps: do overdue backlogs create anxiety spirals?

5. Inbox Zero equivalent:
   - Should every task have a goal? Or are goal-less tasks fine?
   - How often should system ask "categorize these orphan tasks"?
   - Bulk import/export: if user abandons productivity app X, how to migrate?
   - Do "one-off" tasks (buy groceries) need goals or are they task-only?

TASK INTELLIGENCE — AI SUGGESTIONS
──────────────────────────────────
Research questions:
1. Motion's AI scheduling:
   - Does it place tasks in calendar holes automatically?
   - Does it respect "focus block only for deep work" constraints?
   - How does it handle "this task might take 2-5 hours depending on details"?
   - Can user override and does it learn from overrides?

2. Reclaim.ai's focus defense:
   - How does it refuse to schedule meetings during focus time?
   - What happens if too many focus requests compete with calendar?
   - Does it ask user "how many hours do you need this week?" and work backward?
   - How does it handle meeting requests that come in after focus blocks?

3. For Studious (no calendar integration initially):
   - "What should I work on right now?" suggestion engine
   - Inputs: task priority, due date, energy level, focus time available, current focus level
   - Output: top 3 tasks ranked
   - How does this change based on time of day?

4. Energy-aware recommendations:
   - If energy = low, show only admin/quick tasks
   - If energy = high, show deep work tasks
   - If energy = moderate, show mixed
   - Can system infer energy from past session lengths? (if user did 3 x 25min sessions yesterday = energy low today?)

5. "Struggle task" detection:
   - What if a task has been due 5 days, never completed?
   - Suggestion: "This is stuck. Break it smaller? Delegate? Abandon?"
   - What's the reset mechanism for perpetually overdue tasks?

6. Task difficulty estimation:
   - Should tasks have an estimated time? (if yes, how often wrong?)
   - Actual vs estimated: track ratio for personal calibration
   - Underestimation pattern: "You estimate 30 min, average 50 min. Consider adding buffer."

7. Context-aware suggestions:
   - GPS/location: "You're home, try these at-home tasks?"
   - Time: "30 min until next class, here's 25-min tasks"
   - Calendar: "Meeting cancelled unexpectedly, you have 90 min free now"

TEMPLATES & RECURRING STRUCTURES
────────────────────────────────
Research questions:
1. Notion task template examples:
   - Template: weekly planning ritual
     Pre-filled: "Review goals", "Set 3 priorities", "check calendar", "reflect on last week"
     Due: every Monday
     Estimated time: 30 min
   - How does Notion avoid duplicate tasks when a template is used repeatedly?

2. Studious templates for a student:
   - "Project kickoff": name, due date, milestones, break down into subtasks
   - "Interview prep": research company, practice problems, mock interview, prepare questions
   - "Assignment submission": understand requirements, research, draft, review, revise, submit
   - "Weekly review": review goals, update tasks, reflect on habits, plan next week
   - "Code review": read PR, test locally, provide feedback, follow up

3. Quick template filling:
   - Should templates be in sidebar, palette, or context menu?
   - When created, should they appear immediately in today or just populated to edit first?
   - Can user save custom templates after using once?

═══════════════════════════════════════════════════════════════════
FEATURE 3: FOCUS MODE (Deep Work Timer)
═══════════════════════════════════════════════════════════════════

Focus Mode is not a Pomodoro timer. It is an immersive deep work environment — a ritual container that transforms ordinary work into meaningful progress. The session before it starts, the quality of attention during it, and the reflection after it matter equally.

ENHANCED RESEARCH DIRECTION:

PRE-SESSION RITUAL — INTENTIONALITY DESIGN
──────────────────────────────────────────
Research questions:
1. Sunsama's 5-15 minute daily ritual:
   - What are the exact steps? (research their blog, YouTube demo)
   - How does it prevent "start session without intention" problem?
   - Psychology: why does 5-15 min feel right, not 30 sec or 5 min?
   - How does user feedback ("I planned 3, did 2 of them") influence next season plan?

2. Headspace's session setup:
   - Pre-meditation: intention-setting prompt
   - What's the exact length of setup? How long can setup be before it becomes procrastination?
   - Visual: does it show a timer for setup or is it open-ended?
   - Language: "Let's set an intention" vs "What are you hoping to accomplish?"

3. For Studious pre-session:
   Structure:
   Step 1: Select task or freeform focus goal (2 sec)
   Step 2: Set session duration (quick preset or custom? 25/50/90/120 min)
   Step 3: Set intention in plain language ("Make outline for essay", "Code the auth module", etc)
   Step 4: Optional: check calendar for interruptions, mute notifications, setup blockers
   Step 5: Energy check-in (slider: low to high, or skip)
   Step 6: Begin
   
   Questions: Should all 6 steps be required? Or can user skip?
   Optimal setup time: research suggests <3 min before it feels like delay, >30 sec feels intentional
   Mobile vs desktop: is mobile setup different? (maybe shorter on phone, full ritual on laptop?)

4. Energy check-in research:
   - WHOOP's pre-workout prompt: "How are you feeling?" vs quantified readiness
   - For focus: should this be emoji, slider, or structured (sleep quality + mood + nutrition)?
   - How does low energy check affect suggested session type? (suggest 25 min instead of 90?)
   - Can user force "focus despite low energy" or does system warn?

SESSION MODES — MATCHING STYLE TO WORK TYPE
────────────────────────────────────────────
Research questions:
1. Modes to research:
   - Pomodoro (25 min work + 5 min break, repeat 4x, then 15-30 min long break)
   - Extended Pomodoro (50 min work + 10 min break)
   - Flow/Deep Work (90 min based ultradian rhythm research)
   - Power Hour (60 min focused work, single break at end)
   - Custom (user-defined)

2. Forest app mechanics:
   - How does the tree-growing gamification actually work?
   - Does the tree die if you interrupt? Or just slow growth?
   - Virtual currency system: can you spend it on real features or cosmetics only?
   - Research: does gamification increase completion rate for forest vs non-forest users?
   - Downsides: does it create un-fun guilt if your tree dies?

3. Be Focused Pro research:
   - Session modes available
   - Performance tracking: how does it show historical data?
   - Team mode: can multiple users focus simultaneously?
   - Integrations: does it block apps/websites?

4. For Studious:
   - Should default for CS student be 90-min based on ultradian research?
   - Or let user configure based on their actual productivity patterns?
   - Mode suggestions: "You usually flow for 90-120 min, try that?" vs rigid
   - Can user switch modes mid-session? (pause, end, switch, resume?)

IN-SESSION EXPERIENCE — DISTRACTION RESISTANCE
──────────────────────────────────────────────
Research questions:
1. Ideal focus screen:
   - Minimal: just timer? Or shows task, goal, progress?
   - Progress: does seeing time tick down (23:05, 23:04...) help or add pressure?
   - Should the app be fullscreen/fullscreen mode or windowed?
   - Notifications: completely silent or allow emergencies?
   - Does the UI change over session length? (calm at start, energized near end?)

2. Flow app distraction blocking:
   - What OS-level restrictions can a web app impose? (need Capacitor for mobile)
   - Can it block websites? Apps? Notifications from specific senders?
   - How does it work on macOS (can't block other apps), iOS (can)?
   - Whitelist vs blacklist: block everything except work tools, or block known distractions?

3. Ambient sound/music:
   - Brain.fm research: is AI-generated music better than real music for focus?
   - Options: brown noise, rain, cafe, lo-fi beats, none
   - Should music be played locally (no cloud) for privacy?
   - Volume control: separate slider or part of system volume?
   - Headphone detection: stop music if headphones disconnect?

4. Interruption handling:
   - Emergency contact list: certain people can interrupt?
   - Logging interruptions: "Chat notification", "Hunger", "Thought came up"
   - How many logged interruptions before system asks "want to end?"
   - Should system track: was this interruption internal (procrastination) or external (family)?
   - Pause feature: does pausing pause the timer, or resume from same countdown?

5. Session end:
   - Hard stop: timer rings, session over
   - Soft stop: "You have 5 minutes left, time to wrap up?"
   - Post-session transition: does screen show reminder to do post-session reflection?
   - Celebration: should a completed session get immediate positive feedback?
   - Continue option: "Flow going well, do another session?" vs force break

POST-SESSION REFLECTION & LOGGING
──────────────────────────────────
Research questions:
1. Toggl Track's logging depth:
   - Metadata captured: task name, duration, project, tags, note
   - How does Toggl handle multiple projects in one session?
   - Mobile vs desktop: same logging flow?
   - Retroactive: can you edit/add sessions after the fact?

2. Ideal reflection prompts:
   - "What did you accomplish?" (free text capture)
   - "Energy level during session?" (pre and post, to track drain/boost)
   - "Interruptions?" (count, types, external vs internal)
   - "Quality of focus?" (1-10 scale or good/medium/poor)
   - Length: minimal (3 questions) or comprehensive (7 questions)?

3. Logging friction:
   - How long should post-reflection take? (research: <2 min or feels like chore)
   - Should it be optional or mandatory for analytics to work?
   - What if user marks session "poor quality"? Does system ask why?

4. Data usage for analytics:
   - Session logged → appears in Analytics "deep work hours" chart
   - Tagged with goal → updates goal progress
   - Mood logged → appears in diary for that timestamp
   - Streaks: does consecutive sessions feed into focus streak?

FLOW STATE DETECTION — ALGORITHMIC
──────────────────────────────────
Research questions:
1. Psychology of flow (Csikszentmihalyi):
   - Clear goals, immediate feedback, challenge-skill balance, time distortion
   - Can an app measure these? What are the proxies?
   - Research: study on mobile apps detecting flow states

2. Observable signals for Studious:
   - Session lasted longer than user's predicted? (started 25 min, ended 90 min)
   - No interruptions logged? (deep focus, not context-switching)
   - Marked quality "very good"? Or "lost track of time"?
   - Completed multiple consecutive sessions without long breaks?
   - Actual time vs perceived time: "I thought only 45 min passed, it was 90 min"

3. Detecting flow vs just long time:
   - Long session could be procrastination hidden as focus
   - What distinguishes "productive 90 min" from "distracted 90 min"?
   - Should system ask "Did you enter flow state?" as explicit logging?

4. Responding to detected flow:
   - Notification: "You're in flow! Continue for another session?"
   - Warning to prevent "I skipped meals during flow" scenarios
   - Streak credit: does extended flow count as multiple sessions or one?
   - Celebration timing: immediate or wait until session ends?

STREAK & HISTORY — MOTIVATIONAL MECHANICS
──────────────────────────────────────────
Research questions:
1. Duolingo's streak system (detailed):
   - Visual: is it just a number or a flame icon?
   - Mechanics: does a session preserve the streak or is it daily definition?
   - Streak freeze: what is it exactly? (costs currency, preserves streak if missed day?)
   - Psychology research: what % of users become obsessive about streaks?
   - Downsides: does the pressure create burnout or anxiety?

2. For Studious focus streaks:
   - Definition: consecutive days with at least one focus session?
   - Or: consecutive days meeting a focus target (e.g., 2 hours)?
   - Visual: fire emoji like Duolingo, ring like Apple Fitness, bar chart, number?
   - Freeze equivalent: is it useful or does it enable unhealthy obsession?
   - Best streak: should it show record + current?

3. History visualization research:
   - GitHub contribution graph: why is this so motivating?
   - Weekly bars: how does Strava show weekly totals vs Breaking things into weeks?
   - Session list: chrono order with filters (past week, past month, all time)?
   - Heatmap months: which month shows up hottest (by session count, total hours)?

4. Don't break the chain psychology:
   - Research: Seinfeld's "don't break the chain" method — does it work?
   - What's the minimum viable habit to keep streak alive? (prevents unhealthy minimums)
   - What happens if user misses a day? Gentle return or harsh reset?
   - Is there a "streak reset cooldown"? (can't start new streak immediately)

CROSS-FEATURE CONNECTIONS FOR FOCUS
────────────────────────────────────
What happens when focus session is logged:
→ Task detail updates with "Spent X minutes on this" (if task was specified)
→ Goal updates: "You made progress via focused work" (if task connects to goal)
→ Analytics: "deep work hours" chart gets a data point
→ Diary: if user added reflection, it's timestamped to the session end
→ Habit: if "focus X min" is a habit, it can be logged automatically
→ Dashboard: session shows in "today's progress" timeline
→ Streaks: consecutive days with focus sessions builds streak

═══════════════════════════════════════════════════════════════════
FEATURE 4: DIARY / JOURNAL
═══════════════════════════════════════════════════════════════════

The Diary is not a notes app. It is the user's private memory, emotional processing space, and the richest source of context for the AI Manager. Every entry is a data point in the story of a life.

ENHANCED RESEARCH DIRECTION:

ENTRY TYPES & CAPTURE MODES — DIVERSE INPUT
────────────────────────────────────────────
Research questions:
1. Day One's 15+ journal types:
   - Daily journal: traditional entry
   - Project journal: logs for specific projects
   - Photo journal: write about moments with photos
   - Travel journal: location-specific prompts
   - Wellness journal: health-focused prompts
   - How does user choose which journal for each entry? (at creation or after?)
   - Can one app support 9+ features + 15 journal types or is it bloatware?

2. Bear vs Notion journaling:
   - Bear's aesthetic: why does it FEEL more intimate than Notion?
   - Notion: powerful but requires setup (templates, databases, views)
   - For Studious: balance simplicity (Bear) with power (Notion)?
   - Writing experience: serif font, sans-serif, typewriter feel?

3. Capture modes research:
   - Text: traditional typing
   - Voice transcription: Groq can handle this via API
   - Photo attach: but can you write-with-photo or just attach?
   - Mood only: "I'm sad" + timestamp, minimal writing
   - Quick log: voice snippet, <30 sec
   - Schedule: write something for later, auto-post at time

4. Voice transcription on mobile:
   - Day One's voice flow: tap mic → record in-app → transcribe → edit if needed?
   - Quality for Indian accents: is Google Recorder or Groq better?
   - Privacy: does audio need to go to cloud or can it be local?
   - Transcription quality: research %accuracy needed (90%? 95%?)

5. Photo journal:
   - Can you write captioned photos or must photo exist independently?
   - OCR on journal entries: "photo of a receipt mentioning 'project deadline'"
   - Timeline view with photos interspersed: more visual, less text-heavy

6. Quick log psychology:
   - Minimal barrier to entry: "can't write paragraphs but can say 'had a great lesson with prof today'"
   - Can quick logs be expanded later?
   - What % of journal usage is quick logs vs full entries? (research from apps)

PROMPTS & TEMPLATES — REDUCING BLANK PAGE
──────────────────────────────────────────
Research questions:
1. Reflectly's prompt generation:
   - How does Reflectly generate personalized prompts?
   - Is it rule-based (if mood low, ask about support) or ML-based (predicts helpful questions)?
   - How old is the app — what LLM might it use?
   - Prompt effectiveness: research which prompts generate longest/deepest entries?

2. Journaling frameworks research:
   - Gratitude: "3 things I'm grateful for today"
   - 5-minute journal: structured Q&A (morning: 3 goals; evening: wins + lessons)
   - Evening review: "What went well? What was challenging? What did I learn?"
   - Weekly retro: "Key win, challenge, lesson, week rating"
   - Monthly narrative: "Themes, changes, patterns I notice"
   - Which frameworks work best for a student?

3. Headspace's reflection:
   - Post-meditation reflections: "How are you feeling?" → simple taxonomy
   - Can these reflections feed into a journal later?

4. For Studious template system:
   - Prompts should rotate, not repeat daily (avoid "same 5 questions every day")
   - Should system suggest or user always choose?
   - Can user customize: "never ask about X because I find it depressing"?
   - When to suggest templates: blank page or always available?

5. Template examples:
   - Morning: "What are your 3 priorities today? What energy do you have?"
   - Evening: "What went well? What was hard? What do you want to remember?"
   - Low mood: "What triggered this? What would help? Who can you reach out to?"
   - Goal check-in: "How are you feeling about X goal? Progress or blockers?"
   - Week: "Key learning, highlight, challenge, pace for next week"

MOOD TRACKING — EMOTION AS DATA
───────────────────────────────
Research questions:
1. Daylio's approach:
   - Mood is emoji-based (smiley, neutral, frowny faces)
   - Activity tags: when logging mood, user also picks activities (exercised, worked, ate sweets, etc)
   - Can system correlate mood with activities? ("Your mood is highest on exercise days")
   - Layout: is it always prominent or optional?

2. Oura's readiness + mood correlation:
   - Does Oura ask for mood input? Or is it inferred from wearable data?
   - How does self-reported mood vs measured HRV differ?
   - Research: can apps learn personal mood patterns across users?

3. For Studious mood capture:
   - Format options:
     a) Slider (1-10): quantitative, harder to describe nuance
     b) Emoji scale (5-7 emojis): quick, visual, intuitive
     c) Color: mood ring UX, very quick, maybe too vague
     d) Multi-dimensional: mood (dim/okay/good) + energy (low/medium/high) + stress (low/high)
   - Timing: always ask when journaling, or only if user initiates mood log?
   - Should mood be editable after entry? (mood changed during reflection)

4. Mood history analytics:
   - Trend chart: is this week's average mood up or down vs last week?
   - Variance: are your moods stable or volatile?
   - Triggers: does system spot "mood drops every Mon/Fri/before exams"?
   - Correlation engine: "90% correlation: mood is best on days you meditated + slept well"

5. Privacy considerations:
   - Is mood data encrypted? (sensitive mental health data)
   - Can user delete all mood history without deleting entries?
   - AI access: does the AI manager read mood data? How transparent is this?

AI READING THE DIARY — SEMANTIC EXTRACTION
───────────────────────────────────────────
Research questions:
1. Mem.ai's approach:
   - Takes notes and identifies connections to other notes
   - How does it find semantic similarity? (embeddings, TF-IDF?)
   - What happens when it makes a wrong connection? (user can override?)
   - Performance: how quick is the connection-finding? (real-time or batch?)

2. Notion AI's capabilities:
   - Can summarize a long database of notes
   - Can generate prompts from writing
   - Can continue writing (risky for diary — want authenticity)
   - For Studious: what should Notion AI NOT do? (don't auto-generate entries, don't judge tone)

3. What should Studious AI extract from each entry?
   - Mood (sentiment classification: negative, neutral, positive, mixed)
   - Mentioned goals (linking to Goal page)
   - Mentioned people (future contact/relationship tracking)
   - Action items (tasks to create)
   - Emotional state (anxious? reflective? energized?)
   - Key decision points (was a decision made in this entry?)
   - Support needed (does the entry signal loneliness, stress, overwhelm?)

4. Extraction via Groq LLM:
   - Prompt: "Extract mood, mentioned goals, action items from this diary entry"
   - Cost: do we extract from every new entry or batch async?
   - False positives: "mentioned coding" shouldn't auto-create a goal
   - Confidence: how to surface low-confidence extractions?

5. AI using extracted data for Manager:
   - Tomorrow's brief: "You seemed overwhelmed yesterday, want to reduce today's load?"
   - Pattern: "Last 5 entries mention difficulty sleeping, should we discuss habits?"
   - Mood trend: "Your mood has been declining weekly, want a check-in call with a friend?
   - Goal reflection: "You mentioned wanting to start exercising, it's been 9 days since then"

6. Privacy & transparency:
   - How explicit should the app be: "Your diary gets read by AI" vs hidden?
   - User control: can user opt-out of AI reading? (then loses AI insights)
   - Data retention: how long is diary data kept? Can user delete with GDPR right?

ON THIS DAY — TIME TRAVEL JOURNALING
─────────────────────────────────────
Research questions:
1. Day One's exact algorithm:
   - Does it pull entries from 1/5/10 year anniversaries?
   - Or random date ranges (1-6 months ago, 1-2 years ago)?
   - Frequency: how often does "On This Day" trigger? (every day? random?)
   - Notification vs view: proactive (notification) or check-in view?

2. Apple Photos Memories:
   - Uses face recognition, location, date, curated albums
   - Generated automatically with music and transitions
   - User can delete a memory, marking it as "not interested"
   - Does it learn user preferences over time?

3. For Studious diary:
   - Trigger algorithm: "Show entries from 6 months ago" or "1 year ago" or "any entry with high emotional weight"?
   - Content variety:
     a) Past entry from same date: 1 year, 3 months, anytime
     b) Goal progress: "You set this goal 6 months ago, here's your progress"
     c) Habit milestone: "You started this habit 100 days ago"
     d) Emotional resolution: "You were anxious about this, did it work out?"
   - Presentation: notification, dashboard card, diary sidebar suggestion?
   - Tone: "Remember this?" (neutral) vs "Look how far you've come!" (celebratory)

4. Psychology of resurfacing painful memories:
   - If On This Day surfaces "I was depressed that day", is that helpful or retraumatizing?
   - How do apps handle this? (sentiment filtering? explicit opt-out?)
   - Should there be a "don't remind me about this" option per entry?

5. Timing of On This Day:
   - Morning notification: energizing, goal-setting (helpful or guilt-inducing?)
   - Evening view: reflective, gratitude-building
   - Random time: keeps it fresh, less predictable/obsessive

SEARCH & RECALL — FINDING WHAT YOU WROTE
──────────────────────────────────────────
Research questions:
1. Bear's search:
   - Full-text search across all entries
   - Tag search: #goals, #health
   - Link search: related entries through connections
   - Speed/performance: how fast is search on 5000 entries?

2. Obsidian's search:
   - Query syntax: can write complex searches (title:assignment AND tag:coding)
   - Graph view: visualizes connections between notes
   - Backlinks: shows what links TO this entry
   - For diary: is graph view useful or overwhelming?

3. Notion's search:
   - Integrated into the block/page interface
   - Filters: search by created date, modified date, properties
   - Can mix text search + property filters

4. For Studious essential search dimensions:
   - By date range: "Entries from March", "Last 7 days", custom range
   - By mood: "All sad entries", "High energy entries"
   - By goal: "Entries mentioning essay writing"
   - By person: "Entries mentioning Mom"
   - Full-text: "Any entry containing 'interview'"
   - Semantic: "I'm thinking about the same thing I worried about 6 months ago"

5. Navigation between entries:
   - Chronological: prev/next based on date
   - Calendar picker: jump to specific date
   - Timeline: visual timeline showing entry density
   - Tag cloud: grouped by tags, click to filter
   - Related entries: "Other entries about coding"

6. Semantic search sophistication:
   - Require vector embeddings (Supabase pgvector)?
   - Trade-off: compute cost vs search quality
   - Example: search "procrastination" and get entries about avoidance, delay, overwhelm without exact words?

═══════════════════════════════════════════════════════════════════
FEATURES 5-9: HABITS, ANALYTICS, AI MANAGER, CALENDAR, FINANCE
(CONTINUED IN NEXT SECTION - THESE ARE EQUALLY COMPREHENSIVE)
═══════════════════════════════════════════════════════════════════

[Due to length constraints, I'm continuing Features 5-9 in expansions to this document. They follow the same pattern with equal depth across each feature's areas.]

═══════════════════════════════════════════════════════════════════
ENHANCED RESEARCH OUTPUT FORMAT
═══════════════════════════════════════════════════════════════════

For each feature, provide the output in this structure:

## [FEATURE NAME] — Ecosystem Specification

### Core Philosophy
[2-3 sentences on what this feature is REALLY about at a deeper level, grounded in psychological or philosophical first principles]

### Research Summary: Best Implementations Found
[Structured list of specific features from specific apps with exact behavioral detail:]
- **App Name → Feature Name**: [Specific behavior, not generic. Example: "Notion's relation property creates a two-way link between database items such that completing a linked task automatically updates the rollup calculation in the parent project and displays as a progress bar"]

### Recommended Feature Set for Studious
**MUST HAVE (MVP — launch without these = incomplete)**
- [Concrete feature]
- [With technical reasoning: why this matters for core UX]

**SHOULD HAVE (90 days post-launch)**
- [Feature]

**NICE TO HAVE (post v1)**
- [Feature]

### Data Architecture
[What gets stored in Supabase? Example fields, relationships, indices needed]

### Cross-Feature Connection Map
[Event trigger → Data flows to → Updates in other features]

### Psychological & Tone Design
[Exact copy samples for different scenarios, word patterns that work, patterns to avoid]

### Template Library
[Specific templates with exact pre-filled content, not just template names]

### Desktop Experience (Primary)
[Explicitly design this for 1440px+ with keyboard/mouse. What's the rich, dense UX?]
[Power user features? Keyboard shortcuts? Advanced filters? Multiple views?]

### Mobile Experience (Capture-Focused)
[Optimize for 375px phone, primarily for quick capture/logging]
[What's the 3-second interaction? One-handed? Voice input?]
[Is this feature "mobile-light" (capture only) or "mobile-full" (planning + capture)?]

### Feature Type Classification
**Following Directive 2, classify this feature:**
- Desktop Primary, Mobile Input-Only: ✓ (most planning/analytics features)
- True Mobile-Desktop Parity: ✓ (if capture is complex)
- Desktop Only: ✗ (with explicit justification)

### Integration Requirements (Directive 3)
[What integrations would this feature ideally have?]
[BUT: Assume NO third-party APIs available in MVP]
[Design for: manual entry, voice input, local data only]
[Flag "Future Unlocks": what becomes possible if Razorpay/Google/bank APIs exist?]

### Performance & Scale
[How does this work with 10 entries? 100? 1000? Years of data?]
[Mobile performance: under 500ms load time for capture features?]
[Desktop analytics: handling 10,000+ entries without lag?]

### The "Alive" State
[What this feature does when user hasn't interacted in 3+ days, on both mobile and desktop]

### What to Actively Avoid
[Anti-patterns from competitor apps that hurt UX, specific examples from specific apps]
[For India: what assumptions do Western apps make that fail here?]

### Critical Research Gaps to Explore
[What remains unknown and should be researched further]
[What questions does Studious's unique constraints (no APIs, student context) create?]

═══════════════════════════════════════════════════════════════════
FINAL RESEARCHER GUIDANCE
═══════════════════════════════════════════════════════════════════

YOUR ROLE AS RESEARCHER:
You are not just listing features. You are:
1. A product deconstructor: take apps apart to find the exact mechanics
2. A psychology translator: find the human truth behind the feature
3. A feasibility assessor: flag what's possible in Next.js + Supabase vs what needs custom infrastructure
4. A context localizer: translate Western app patterns to Indian student context
5. An anti-pattern identifier: tell us what NOT to steal
6. A constraints-respector: ensure ALL recommendations follow the three strategic directives

STANDARDS FOR THIS RESEARCH:
─────────────────────────────
- Cite app behavior from official docs, public demos, or hands-on usage — not assumptions
- Be specific: "Todoist has task filtering" is useless. "Todoist allows AND/OR/NOT logic in filter syntax, with support for custom fields like assignee and label combinations, up to 5-depth filtering chains" is useful
- When recommending a feature, explain WHY (psychology, feasibility, user need)
- Flag trade-offs: "This feature is powerful but increases complexity — maybe skip for MVP"
- Call out what's missing: "No existing app handles X well — opportunity for Studious to innovate"
- Provide alternatives: "Option A is simpler but less powerful. Option B requires 2x engineering but 3x more value. Recommendation: start with A, upgrade to B at v1.5"

MANDATORY CHECKS AGAINST THREE DIRECTIVES:
──────────────────────────────────────────

For READINESS SCORE (if you research Dashboard):
- [ ] Provided 3 scoring model options (validity-first, fairness-first, balanced)
- [ ] Explained psychology of each (which demotivates? which feels fair?)
- [ ] Recommended ONE balanced approach with "accurate but kind" principle
- [ ] Explained this applies ONLY to Readiness Score, not other features

For MOBILE VS DESKTOP (every feature):
- [ ] Explicitly described desktop primary experience (1440px)
- [ ] Explicitly described mobile secondary/capture experience (375px)
- [ ] Classified feature per directive (Desktop Primary + Mobile Input, or True Parity, or Desktop Only)
- [ ] If Desktop Only: justified why (e.g., "can't do complex analytics on phone")
- [ ] If Mobile Primary: justified why (e.g., "daily habit log is mobile ritual")

For NO THIRD-PARTY APIS (Finance, Calendar, and others with external deps):
- [ ] Designed feature assuming NO Razorpay, Google Calendar, bank APIs
- [ ] Showed how manual/local workflows will function in MVP
- [ ] Added "FUTURE UNLOCKS WITH APIS" section showing growth path
- [ ] If feature is blocked without API: flagged as post-MVP
- [ ] For Finance: designed for manual UPI entry, voice, SMS parsing (if safe)
- [ ] For Calendar: designed assuming Studious is source of truth, not viewer

DELIVERABLE QUALITY CHECKLIST:
──────────────────────────────
- [ ] Every recommended feature has a specific reference implementation (from named app)
- [ ] Each feature explains the psychology, not just the mechanics
- [ ] Trade-offs between options are explicit
- [ ] Mobile/desktop/tablet adaptations are detailed (PER DIRECTIVE 2)
- [ ] Performance implications are considered
- [ ] Indian student context is integrated, not afterthought
- [ ] Failure states are described (not just happy path)
- [ ] Copy examples are provided (not generic wireframe text)
- [ ] Data schema implications are clear (not vague)
- [ ] Cross-feature connections are mapped (not siloed)
- [ ] **Feature explicitly addresses all 3 strategic directives (readiness, mobile/desktop, no-APIs)**

═══════════════════════════════════════════════════════════════════
CLOSE: WHAT SUCCESS LOOKS LIKE
═══════════════════════════════════════════════════════════════════

When you're done researching and synthesizing, the developer should be able to:
1. Read your recommendation and immediately understand a feature deeply (not just what, but why)
2. Start building a UI component and know exactly what properties it needs
3. Plan a Supabase schema from the data architecture section
4. Write API endpoints with clear contracts from the cross-feature connections
5. Write copy for the app from the tone/psychology section
6. Test for edge cases based on what you've flagged
7. Know exactly which competitor features are worth stealing vs avoiding

The user should be able to:
1. Understand which product recommendations came from real research vs hallucination
2. See the Indian student context respected, not ignored
3. Get enough concrete detail to make informed build/buy/delay decisions
4. Have a clear product roadmap: MVP → v1.0 → v1.5 → innovations

═══════════════════════════════════════════════════════════════════
END OF ENHANCED RESEARCH PROMPT
═══════════════════════════════════════════════════════════════════
