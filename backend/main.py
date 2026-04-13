from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timedelta, date
import uuid
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Studious API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000", "http://127.0.0.1:3001"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

from fastapi import Request
@app.middleware("http")
async def auto_save_db(request: Request, call_next):
    response = await call_next(request)
    if request.method in ["POST", "PUT", "PATCH", "DELETE"]:
        save_db()
    return response

# ============================================
# SUPABASE CLIENT
# ============================================

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

supabase = None
USE_SUPABASE = False

try:
    # Try to use full supabase client first
    try:
        from supabase import create_client
        if SUPABASE_URL and SUPABASE_KEY:
            supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
            # Quick test
            supabase.table("tasks").select("id").limit(1).execute()
            USE_SUPABASE = True
            print("[OK] Supabase connected - using persistent database")
    except ModuleNotFoundError:
        # Fallback: use postgrest directly
        from postgrest import SyncPostgrestClient
        import httpx
        if SUPABASE_URL and SUPABASE_KEY:
            # Construct the REST API URL correctly for Supabase
            rest_url = f"{SUPABASE_URL}/rest/v1"
            headers = {
                "apikey": SUPABASE_KEY,
                "Authorization": f"Bearer {SUPABASE_KEY}",
                "Content-Type": "application/json",
            }
            
            # Create a minimal wrapper that mimics supabase.table() API
            class MinimalSupabaseClient:
                def __init__(self, rest_url, headers):
                    self.client = SyncPostgrestClient(rest_url, headers=headers, http_client=httpx.Client())
                
                def table(self, name):
                    return self.client.table(name)
            
            supabase = MinimalSupabaseClient(rest_url, headers)
            # Quick test
            supabase.table("tasks").select("id").limit(1).execute()
            USE_SUPABASE = True
            print("[OK] Supabase connected via Postgrest - using persistent database")
except Exception as e:
    print(f"[WARN] Supabase unavailable ({e}) - falling back to in-memory storage")

# ============================================
# DEFAULT USER ID (For Development/Testing)
# ============================================
DEFAULT_USER_ID = "00000000-0000-0000-0000-000000000000"  # Test user UUID

# ============================================
# PYDANTIC MODELS
# ============================================

class TaskCreate(BaseModel):
    title: str
    priority: str = "medium"
    domain: Optional[str] = None
    due_date: Optional[str] = None
    due_time: Optional[str] = None
    energy: Optional[str] = None
    description: Optional[str] = None
    bucket: Optional[str] = "anytime"
    completed: bool = False

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    priority: Optional[str] = None
    domain: Optional[str] = None
    due_date: Optional[str] = None
    due_time: Optional[str] = None
    energy: Optional[str] = None
    description: Optional[str] = None
    bucket: Optional[str] = None
    completed: Optional[bool] = None

class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    target_date: Optional[str] = None
    status: str = "active"
    progress_percent: int = 0

class HabitCreate(BaseModel):
    name: str
    emoji: Optional[str] = None
    frequency: str = "daily"
    target: float = 1
    unit: str = "reps"
    color: Optional[str] = None

class DiaryCreate(BaseModel):
    content: str
    mood: Optional[str] = None
    energy: Optional[int] = None
    stress: Optional[int] = None
    tags: Optional[List[str]] = []

class CalendarEventCreate(BaseModel):
    title: str
    date: Optional[str] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    start_minutes: Optional[int] = None
    end_minutes: Optional[int] = None
    description: Optional[str] = None
    color: Optional[str] = None
    event_type: Optional[str] = None
    link: Optional[str] = None
    subject: Optional[str] = None
    location: Optional[str] = None

class EnvelopeCreate(BaseModel):
    name: str
    emoji: Optional[str] = None
    budget_amount: float

class TransactionCreate(BaseModel):
    merchant: str
    amount: float
    category: Optional[str] = None
    trans_date: str
    note: Optional[str] = None
    envelope_id: Optional[str] = None

class KeyResultCreate(BaseModel):
    goal_id: str
    label: str
    status: str = "todo"
    date: Optional[str] = None
    note: Optional[str] = None

class FocusSessionCreate(BaseModel):
    task_id: Optional[str] = None
    intention: Optional[str] = None
    planned_duration: int
    mode: str = "deep_work"
    energy_pre: Optional[int] = None

class FocusSessionEnd(BaseModel):
    actual_duration: int
    energy_post: Optional[int] = None
    focus_quality: Optional[str] = None
    interruptions: int = 0
    accomplishment_notes: Optional[str] = None

# ============================================
# IN-MEMORY & JSON FILE PERSISTENCE
# ============================================
import json

DB_FILE = os.path.join(os.path.dirname(__file__), "database.json")

_mem = {
    "tasks": {},
    "goals": {},
    "key_results": {},
    "habits": {},
    "habit_logs": {},
    "diary_entries": {},
    "calendar_events": {},
    "focus_sessions": {},
    "envelopes": {},
    "transactions": {},
}

def load_db():
    global _mem
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, "r") as f:
                loaded = json.load(f)
                for k in _mem:
                    if k in loaded:
                        _mem[k] = loaded[k]
        except Exception as e:
            print("[DB] Failed to load database.json:", e)

def save_db():
    try:
        with open(DB_FILE, "w") as f:
            json.dump(_mem, f, indent=2)
    except Exception as e:
        print("[DB] Failed to save database.json:", e)

load_db()

def _now():
    return datetime.now().isoformat()

def _habit_today_snapshot(habit: dict):
    """Compute today's completion state from habit logs (local store)."""
    today = date.today().isoformat()
    target = float(habit.get("target", 1) or 1)
    habit_id = habit.get("id")
    if not habit_id:
        return {"current_today": 0.0, "completed_today": False}

    todays_logs = [
        l for l in _mem["habit_logs"].values()
        if l.get("habit_id") == habit_id and l.get("log_date") == today
    ]
    if not todays_logs:
        return {"current_today": 0.0, "completed_today": False}

    # Prefer latest log for the day
    latest = sorted(todays_logs, key=lambda l: l.get("logged_at", ""))[-1]
    value = float(latest.get("value") or 0)
    completed = bool(latest.get("completed")) or value >= target
    return {"current_today": value, "completed_today": completed}

def _dashboard_streak(habits: list[dict]):
    """Compute streak metrics from actual habit/log data."""
    current = max([int(h.get("streak", 0) or 0) for h in habits], default=0)
    week_total = 7

    today = date.today()
    week_start = today - timedelta(days=today.weekday())  # Monday
    week_dates = {(week_start + timedelta(days=i)).isoformat() for i in range(7)}

    completed_days: set[str] = set()
    for log in _mem["habit_logs"].values():
        log_date = log.get("log_date")
        if log_date not in week_dates:
            continue
        habit_id = log.get("habit_id")
        habit = _mem["habits"].get(habit_id)
        if not habit or habit.get("deleted_at"):
            continue
        target = float(habit.get("target", 1) or 1)
        value = float(log.get("value") or 0)
        if bool(log.get("completed")) or value >= target:
            completed_days.add(log_date)

    return {"current": current, "week_done": len(completed_days), "week_total": week_total}

# Force local DB to entirely bypass Supabase schema mismatch 500 errors
USE_SUPABASE = False

@app.get("/")
async def root():
    return {"status": "Studious backend running", "mode": "local_json_db"}


# ════════════════════════════════════════════
# DASHBOARD AGGREGATION ENDPOINT
# ════════════════════════════════════════════

@app.get("/api/dashboard")
async def get_dashboard():
    """Returns all data needed by the dashboard in a single call."""
    today = date.today().isoformat()

    if USE_SUPABASE:
        try:
            tasks_res = supabase.table("tasks").select("*").eq("deleted_at", None).execute()
            tasks = tasks_res.data or []
        except:
            tasks = []

        try:
            goals_res = supabase.table("goals").select("*").eq("status", "active").execute()
            goals = goals_res.data or []
        except:
            goals = []

        try:
            habits_res = supabase.table("habits").select("*").eq("deleted_at", None).execute()
            habits = habits_res.data or []
        except:
            habits = []

        try:
            events_res = supabase.table("calendar_events").select("*").eq("date", today).execute()
            events = events_res.data or []
        except:
            events = []
    else:
        tasks = [t for t in _mem["tasks"].values() if not t.get("deleted_at")]
        goals = [g for g in _mem["goals"].values() if g.get("status") == "active"]
        habits = []
        for h in _mem["habits"].values():
            if h.get("deleted_at"):
                continue
            snap = _habit_today_snapshot(h)
            habits.append({
                **h,
                "current": snap["current_today"],
                "completed_today": snap["completed_today"],
            })
        events = [e for e in _mem["calendar_events"].values() if e.get("date") == today]

    return {
        "tasks": tasks,
        "goals": goals,
        "habits": habits,
        "events": events,
        "readiness": {
            "score": 72,
            "label": "Full Tank",
            "sleep": "7h 12m",
            "mood": 7,
            "habits_done": len([h for h in habits if h.get("completed_today") or (h.get("current", 0) >= (h.get("target", 1) or 1))]),
            "habits_total": len(habits) or 5,
        },
        "streak": _dashboard_streak(habits),
    }

@app.get("/api/ai/suggestion")
async def get_ai_suggestion():
    """Generates a contextual suggestion based on real user data."""
    today = date.today().isoformat()
    
    if USE_SUPABASE:
        try:
            tasks = supabase.table("tasks").select("*").eq("completed", False).eq("deleted_at", None).limit(5).execute().data or []
            events = supabase.table("calendar_events").select("*").eq("date", today).execute().data or []
        except:
            tasks, events = [], []
    else:
        tasks = [t for t in _mem["tasks"].values() if not t.get("completed") and not t.get("deleted_at")]
        events = [e for e in _mem["calendar_events"].values() if e.get("date") == today]

    if not tasks:
        return {"suggestion": "Your task list is clear! Maybe it's time to set a new goal or enjoy some deep focus?"}
    
    # Simple logic-based suggestion (can be replaced with LLM later)
    urgent_tasks = [t for t in tasks if t.get("priority") == "urgent"]
    if urgent_tasks:
        return {"suggestion": f"You have {len(urgent_tasks)} urgent tasks today. I suggest knocking out '{urgent_tasks[0]['title']}' first thing while your energy is high."}

    if events:
        return {"suggestion": f"You have {len(events)} events today. '{events[0]['title']}' is coming up next. Want me to clear some focus time before it starts?"}

    return {"suggestion": f"Focusing on '{tasks[0]['title']}' today would bring your progress to 70%. Should we block a focus session?"}


# ════════════════════════════════════════════
# TASK ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/tasks")
async def get_tasks():
    if USE_SUPABASE:
        res = supabase.table("tasks").select("*").execute()
        return res.data or []
    return [t for t in _mem["tasks"].values() if not t.get("deleted_at")]

@app.post("/api/tasks")
async def create_task(task: TaskCreate):
    task_id = str(uuid.uuid4())
    now = _now()
    data = {"id": task_id, "user_id": DEFAULT_USER_ID, **task.model_dump(), "created_at": now, "updated_at": now, "deleted_at": None}

    if USE_SUPABASE:
        res = supabase.table("tasks").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["tasks"][task_id] = data
    return data

@app.patch("/api/tasks/{task_id}")
async def update_task(task_id: str, update: TaskUpdate):
    now = _now()
    changes = {k: v for k, v in update.model_dump().items() if v is not None}
    changes["updated_at"] = now

    if USE_SUPABASE:
        res = supabase.table("tasks").update(changes).eq("id", task_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Task not found")
        return res.data[0]

    if task_id not in _mem["tasks"]:
        raise HTTPException(status_code=404, detail="Task not found")
    _mem["tasks"][task_id].update(changes)
    return _mem["tasks"][task_id]

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: str):
    now = _now()
    if USE_SUPABASE:
        supabase.table("tasks").update({"deleted_at": now}).eq("id", task_id).execute()
        return {"deleted": True}
    if task_id not in _mem["tasks"]:
        raise HTTPException(status_code=404, detail="Task not found")
    _mem["tasks"][task_id]["deleted_at"] = now
    return {"deleted": True}


# ════════════════════════════════════════════
# GOAL ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/goals")
async def get_goals():
    if USE_SUPABASE:
        res = supabase.table("goals").select("*").execute()
        return res.data or []
    return list(_mem["goals"].values())

@app.post("/api/goals")
async def create_goal(goal: GoalCreate):
    gid = str(uuid.uuid4())
    now = _now()
    data = {"id": gid, "user_id": DEFAULT_USER_ID, **goal.model_dump(), "created_at": now}

    if USE_SUPABASE:
        res = supabase.table("goals").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["goals"][gid] = data
    return data

@app.patch("/api/goals/{goal_id}")
async def update_goal(goal_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("goals").update(update).eq("id", goal_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Goal not found")
        return res.data[0]
    if goal_id not in _mem["goals"]:
        raise HTTPException(status_code=404, detail="Goal not found")
    _mem["goals"][goal_id].update(update)
    return _mem["goals"][goal_id]

@app.delete("/api/goals/{goal_id}")
async def delete_goal(goal_id: str):
    if USE_SUPABASE:
        supabase.table("goals").delete().eq("id", goal_id).execute()
        return {"deleted": True}
    if goal_id in _mem["goals"]:
        del _mem["goals"][goal_id]
        return {"deleted": True}
    raise HTTPException(status_code=404, detail="Goal not found")


# ════════════════════════════════════════════
# KEY RESULTS / MILESTONES ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/key_results")
async def get_key_results(goal_id: Optional[str] = None):
    if USE_SUPABASE:
        q = supabase.table("key_results").select("*")
        if goal_id:
            q = q.eq("goal_id", goal_id)
        res = q.execute()
        return res.data or []
    krs = [kr for kr in _mem["key_results"].values()]
    if goal_id:
        krs = [kr for kr in krs if kr.get("goal_id") == goal_id]
    return krs

@app.post("/api/key_results")
async def create_key_result(kr: KeyResultCreate):
    kr_id = str(uuid.uuid4())
    now = _now()
    data = {"id": kr_id, "user_id": DEFAULT_USER_ID, **kr.model_dump(), "created_at": now}

    if USE_SUPABASE:
        res = supabase.table("key_results").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["key_results"][kr_id] = data
    return data

@app.patch("/api/key_results/{kr_id}")
async def update_key_result(kr_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("key_results").update(update).eq("id", kr_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Key result not found")
        return res.data[0]
    if kr_id not in _mem["key_results"]:
        raise HTTPException(status_code=404, detail="Key result not found")
    _mem["key_results"][kr_id].update(update)
    return _mem["key_results"][kr_id]

@app.delete("/api/key_results/{kr_id}")
async def delete_key_result(kr_id: str):
    if USE_SUPABASE:
        supabase.table("key_results").delete().eq("id", kr_id).execute()
        return {"deleted": True}
    if kr_id in _mem["key_results"]:
        del _mem["key_results"][kr_id]
        return {"deleted": True}
    raise HTTPException(status_code=404)


# ════════════════════════════════════════════
# HABIT ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/habits")
async def get_habits():
    if USE_SUPABASE:
        res = supabase.table("habits").select("*").eq("deleted_at", None).execute()
        return res.data or []
    habits = []
    for h in _mem["habits"].values():
        if h.get("deleted_at"):
            continue
        snap = _habit_today_snapshot(h)
        habits.append({
            **h,
            "current": snap["current_today"],   # UI should reflect today's state
            "completed_today": snap["completed_today"],
        })
    return habits

@app.post("/api/habits")
async def create_habit(habit: HabitCreate):
    hid = str(uuid.uuid4())
    now = _now()
    today = date.today().isoformat()
    data = {
        "id": hid, 
        "user_id": DEFAULT_USER_ID, 
        **habit.model_dump(), 
        "streak": 0, 
        "best_streak": 0, 
        "last_completed": None,
        "created_at": now, 
        "deleted_at": None
    }

    if USE_SUPABASE:
        res = supabase.table("habits").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["habits"][hid] = data
    return data

@app.patch("/api/habits/{habit_id}")
async def update_habit(habit_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("habits").update(update).eq("id", habit_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Habit not found")
        return res.data[0]
    if habit_id not in _mem["habits"]:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    habit = _mem["habits"][habit_id]
    old_current = habit.get("current", 0)
    target = habit.get("target", 1)
    
    habit.update(update)
    new_current = habit.get("current", 0)
    
    # Streak logic
    if new_current >= target and old_current < target:
        today = date.today().isoformat()
        if habit.get("last_completed") != today:
            habit["streak"] = habit.get("streak", 0) + 1
            habit["last_completed"] = today
            if habit["streak"] > habit.get("best_streak", 0):
                habit["best_streak"] = habit["streak"]
    
    return habit

@app.delete("/api/habits/{habit_id}")
async def delete_habit(habit_id: str):
    now = _now()
    if USE_SUPABASE:
        supabase.table("habits").update({"deleted_at": now}).eq("id", habit_id).execute()
        return {"deleted": True}
    if habit_id not in _mem["habits"]:
        raise HTTPException(status_code=404, detail="Habit not found")
    _mem["habits"][habit_id]["deleted_at"] = now
    return {"deleted": True}

@app.post("/api/habits/{habit_id}/logs")
async def log_habit(habit_id: str, data: dict):
    log_id = str(uuid.uuid4())
    now = _now()
    log = {"id": log_id, "habit_id": habit_id, "user_id": DEFAULT_USER_ID, **data, "logged_at": now}

    if USE_SUPABASE:
        supabase.table("habit_logs").insert(log).execute()
        return log
    _mem["habit_logs"][log_id] = log

    # Keep habit state in sync with today's log so refresh/dashboard stay consistent
    habit = _mem["habits"].get(habit_id)
    if habit:
        log_date = data.get("log_date") or date.today().isoformat()
        target = float(habit.get("target", 1) or 1)
        value = float(data.get("value") or 0)
        completed = bool(data.get("completed")) or value >= target

        if log_date == date.today().isoformat():
            habit["current"] = value if completed else 0

        if completed and habit.get("last_completed") != log_date:
            habit["streak"] = int(habit.get("streak", 0) or 0) + 1
            habit["best_streak"] = max(int(habit.get("best_streak", 0) or 0), habit["streak"])
            habit["last_completed"] = log_date

    return log

@app.get("/api/habits/{habit_id}/logs")
async def get_habit_logs(habit_id: str, days: int = 7):
    if USE_SUPABASE:
        from_date = (date.today() - timedelta(days=days)).isoformat()
        res = supabase.table("habit_logs").select("*").eq("habit_id", habit_id).gte("logged_at", from_date).execute()
        return res.data or []
    return [l for l in _mem["habit_logs"].values() if l.get("habit_id") == habit_id]


# ════════════════════════════════════════════
# DIARY ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/diary")
async def get_diary():
    if USE_SUPABASE:
        res = supabase.table("diary_entries").select("*").order("created_at", desc=True).limit(20).execute()
        return res.data or []
    return sorted(_mem["diary_entries"].values(), key=lambda x: x.get("created_at", ""), reverse=True)

@app.post("/api/diary")
async def create_diary_entry(entry: DiaryCreate):
    eid = str(uuid.uuid4())
    now = _now()
    data = {"id": eid, "user_id": DEFAULT_USER_ID, **entry.model_dump(), "created_at": now}

    if USE_SUPABASE:
        res = supabase.table("diary_entries").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["diary_entries"][eid] = data
    return data

@app.patch("/api/diary/{entry_id}")
async def update_diary_entry(entry_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("diary_entries").update(update).eq("id", entry_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Diary entry not found")
        return res.data[0]
    if entry_id not in _mem["diary_entries"]:
        raise HTTPException(status_code=404, detail="Diary entry not found")
    _mem["diary_entries"][entry_id].update(update)
    return _mem["diary_entries"][entry_id]

@app.delete("/api/diary/{entry_id}")
async def delete_diary_entry(entry_id: str):
    if USE_SUPABASE:
        supabase.table("diary_entries").delete().eq("id", entry_id).execute()
        return {"deleted": True}
    if entry_id in _mem["diary_entries"]:
        del _mem["diary_entries"][entry_id]
        return {"deleted": True}
    raise HTTPException(status_code=404, detail="Diary entry not found")


# ════════════════════════════════════════════
# CALENDAR ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/calendar")
async def get_calendar_events(date_filter: Optional[str] = None):
    if USE_SUPABASE:
        q = supabase.table("calendar_events").select("*")
        if date_filter:
            q = q.eq("date", date_filter)
        res = q.order("start_time").execute()
        return res.data or []

    events = list(_mem["calendar_events"].values())
    if date_filter:
        events = [e for e in events if e.get("date") == date_filter]

    def _calendar_sort_key(event: dict):
        # Prefer numeric minutes when present; fall back to time string.
        # Some legacy rows have None for start_time, which must not crash sorting.
        start_minutes = event.get("start_minutes")
        if isinstance(start_minutes, int):
            return (0, start_minutes)
        start_time = event.get("start_time") or ""
        return (1, str(start_time))

    return sorted(events, key=_calendar_sort_key)

@app.post("/api/calendar")
async def create_calendar_event(event: CalendarEventCreate):
    eid = str(uuid.uuid4())
    now = _now()
    data = {**event.model_dump(), "id": eid, "user_id": DEFAULT_USER_ID, "created_at": now}
    if not data.get("date"):
        data["date"] = date.today().isoformat()

    # Collision detection — check for overlapping events
    existing = await get_calendar_events(data["date"])
    conflicts = []
    for ex in existing:
        if ex.get("start_time") and data.get("start_time"):
            # Simple time-range overlap check
            e_start = ex["start_time"]
            e_end = ex.get("end_time") or e_start
            n_start = data.get("start_time")
            n_end = data.get("end_time") or n_start
            if n_start < e_end and n_end > e_start:
                conflicts.append(ex.get("title", "Unknown Event"))

    if USE_SUPABASE:
        res = supabase.table("calendar_events").insert(data).execute()
        result = res.data[0] if res.data else data
    else:
        _mem["calendar_events"][eid] = data
        result = data

    if conflicts:
        result["_conflicts"] = conflicts
        result["_warning"] = f"⚠️ This event overlaps with: {', '.join(conflicts)}"

    return result

@app.patch("/api/calendar/{event_id}")
async def update_calendar_event(event_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("calendar_events").update(update).eq("id", event_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Calendar event not found")
        return res.data[0]
    if event_id not in _mem["calendar_events"]:
        raise HTTPException(status_code=404, detail="Calendar event not found")
    _mem["calendar_events"][event_id].update(update)
    return _mem["calendar_events"][event_id]

@app.delete("/api/calendar/{event_id}")
async def delete_calendar_event(event_id: str):
    if USE_SUPABASE:
        supabase.table("calendar_events").delete().eq("id", event_id).execute()
        return {"deleted": True}
    if event_id in _mem["calendar_events"]:
        del _mem["calendar_events"][event_id]
        return {"deleted": True}
    raise HTTPException(status_code=404, detail="Calendar event not found")


# ════════════════════════════════════════════
# FOCUS SESSION ENDPOINTS
# ════════════════════════════════════════════

@app.get("/api/focus/sessions")
async def get_focus_sessions():
    if USE_SUPABASE:
        res = supabase.table("focus_sessions").select("*").order("started_at", desc=True).limit(20).execute()
        return res.data or []
    return sorted(_mem["focus_sessions"].values(), key=lambda x: x.get("started_at", ""), reverse=True)

@app.post("/api/focus/sessions")
async def start_focus_session(session: FocusSessionCreate):
    sid = str(uuid.uuid4())
    now = _now()
    data = {"id": sid, "user_id": DEFAULT_USER_ID, **session.model_dump(), "started_at": now, "ended_at": None}

    if USE_SUPABASE:
        res = supabase.table("focus_sessions").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["focus_sessions"][sid] = data
    return data

@app.patch("/api/focus/sessions/{session_id}")
async def end_focus_session(session_id: str, end: FocusSessionEnd):
    now = _now()
    changes = {**end.model_dump(), "ended_at": now}

    if USE_SUPABASE:
        res = supabase.table("focus_sessions").update(changes).eq("id", session_id).execute()
        if not res.data:
            raise HTTPException(status_code=404, detail="Session not found")
        return res.data[0]
    if session_id not in _mem["focus_sessions"]:
        raise HTTPException(status_code=404, detail="Session not found")
    _mem["focus_sessions"][session_id].update(changes)
    return _mem["focus_sessions"][session_id]


# ════════════════════════════════════════════
# FINANCE ENDPOINTS (Envelopes + Transactions)
# ════════════════════════════════════════════

@app.get("/api/envelopes")
async def get_envelopes():
    if USE_SUPABASE:
        res = supabase.table("envelopes").select("*").execute()
        return res.data or []
    return [e for e in _mem["envelopes"].values() if not e.get("deleted_at")]

@app.post("/api/envelopes")
async def create_envelope(envelope: EnvelopeCreate):
    eid = str(uuid.uuid4())
    now = _now()
    data = {"id": eid, "user_id": DEFAULT_USER_ID, **envelope.model_dump(), "created_at": now, "deleted_at": None}

    if USE_SUPABASE:
        res = supabase.table("envelopes").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["envelopes"][eid] = data
    return data

@app.patch("/api/envelopes/{envelope_id}")
async def update_envelope(envelope_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("envelopes").update(update).eq("id", envelope_id).execute()
        return res.data[0] if res.data else {}
    if envelope_id in _mem["envelopes"]:
        _mem["envelopes"][envelope_id].update(update)
        return _mem["envelopes"][envelope_id]
    raise HTTPException(status_code=404)

@app.delete("/api/envelopes/{envelope_id}")
async def delete_envelope(envelope_id: str):
    now = _now()
    if USE_SUPABASE:
        supabase.table("envelopes").update({"deleted_at": now}).eq("id", envelope_id).execute()
        return {"deleted": True}
    if envelope_id in _mem["envelopes"]:
        _mem["envelopes"][envelope_id]["deleted_at"] = now
        return {"deleted": True}
    raise HTTPException(status_code=404)

@app.get("/api/transactions")
async def get_transactions():
    if USE_SUPABASE:
        res = supabase.table("transactions").select("*").order("trans_date", desc=True).execute()
        return res.data or []
    return [t for t in _mem["transactions"].values() if not t.get("deleted_at")]

@app.post("/api/transactions")
async def create_transaction(txn: TransactionCreate):
    tid = str(uuid.uuid4())
    now = _now()
    data = {"id": tid, "user_id": DEFAULT_USER_ID, **txn.model_dump(), "created_at": now, "deleted_at": None}

    if USE_SUPABASE:
        res = supabase.table("transactions").insert(data).execute()
        return res.data[0] if res.data else data
    _mem["transactions"][tid] = data
    return data

@app.patch("/api/transactions/{txn_id}")
async def update_transaction(txn_id: str, update: dict):
    if USE_SUPABASE:
        res = supabase.table("transactions").update(update).eq("id", txn_id).execute()
        return res.data[0] if res.data else {}
    if txn_id in _mem["transactions"]:
        _mem["transactions"][txn_id].update(update)
        return _mem["transactions"][txn_id]
    raise HTTPException(status_code=404)

@app.delete("/api/transactions/{txn_id}")
async def delete_transaction(txn_id: str):
    now = _now()
    if USE_SUPABASE:
        supabase.table("transactions").update({"deleted_at": now}).eq("id", txn_id).execute()
        return {"deleted": True}
    if txn_id in _mem["transactions"]:
        _mem["transactions"][txn_id]["deleted_at"] = now
        return {"deleted": True}
    raise HTTPException(status_code=404)


# ════════════════════════════════════════════
# HEALTH CHECK
# ════════════════════════════════════════════

@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "database": "supabase" if USE_SUPABASE else "memory",
        "timestamp": _now(),
    }


# ════════════════════════════════════════════
# RUN
# ════════════════════════════════════════════

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)