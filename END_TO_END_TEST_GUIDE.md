# Complete End-to-End Integration Test Guide

## Pre-Test Checklist

Before running tests, verify:
- ✅ Backend running: `cd backend && python main.py` (should show http://0.0.0.0:8000)
- ✅ Frontend running: `cd frontend && npm run dev` (should show http://localhost:3000)
- ✅ Database: Supabase configured or in-memory fallback active
- ✅ All files saved and frontend hot-reload completed

---

## Test Scenarios (In Order)

### TEST 1: Tasks Page - Full CRUD
**Objective:** Verify tasks are created, read, updated, deleted from backend

**Steps:**
1. Navigate to http://localhost:3000/tasks
2. **CREATE:** Click "New Task" button
   - Title: "Test Task - Complete Me"
   - Priority: "High"
   - Domain: "Personal"
   - Due Date: Today
   - Save task
   - ✅ **VERIFY:** Task appears in list immediately
   - ✅ **VERIFY:** Open browser DevTools → Network tab → should see POST /api/tasks (201 response)

3. **READ:** Refresh page (Ctrl+F5)
   - ✅ **VERIFY:** "Test Task - Complete Me" still appears in the list
   - ✅ **VERIFY:** Network tab shows GET /api/tasks (200 response)

4. **UPDATE:** Click task to expand, click checkbox to complete
   - ✅ **VERIFY:** Task moves to "Completed" section
   - ✅ **VERIFY:** Network tab shows PATCH /api/tasks/{id} with completed=true

5. **DELETE:** Click delete icon on completed task
   - Confirm deletion
   - ✅ **VERIFY:** Task disappears from list
   - ✅ **VERIFY:** Network tab shows DELETE /api/tasks/{id} (200 response)

6. **READ PERSISTENCE:** Refresh page
   - ✅ **VERIFY:** Deleted task does not reappear

**Expected Result:** ✅ All CRUD operations persist to database

---

### TEST 2: Habits Page - Full Integration
**Objective:** Verify habits are created, tracked, logged to backend

**Steps:**
1. Navigate to http://localhost:3000/habits
2. **CREATE:** Click "New Habit" button
   - Name: "Test Exercise"
   - Emoji: "💪"
   - Frequency: "Daily"
   - Target: "1 session"
   - Color: Pick a color
   - Save
   - ✅ **VERIFY:** Habit appears in list
   - ✅ **VERIFY:** Network shows POST /api/habits

3. **LOG:** Click the habit card
   - Should show HabitDetail overlay
   - ✅ **VERIFY:** Network shows GET /api/habits/{id}/logs (loads past logs for heatmap)

4. **READ PERSISTENCE:** Refresh page
   - ✅ **VERIFY:** "Test Exercise" habit still there
   - ✅ **VERIFY:** Data persisted to database

**Expected Result:** ✅ Habits create and load from backend

---

### TEST 3: Goals Page - Goal Creation & Tracking
**Objective:** Verify goals persist and load from backend

**Steps:**
1. Navigate to http://localhost:3000/goals
2. **CREATE:** Click "New Goal" button
   - Title: "Complete Project"
   - Domain: "Project"
   - Deadline: 30 days from today
   - Add 2-3 milestones
   - Save
   - ✅ **VERIFY:** Goal appears in grid
   - ✅ **VERIFY:** Network shows POST /api/goals

3. **READ PERSISTENCE:** Refresh page
   - ✅ **VERIFY:** Goal still visible with all milestones

**Expected Result:** ✅ Goals persist across page reloads

---

### TEST 4: Calendar Page - Event Creation
**Objective:** Verify calendar events persist

**Steps:**
1. Navigate to http://localhost:3000/calendar
2. **CREATE:** Click on a day to create event
   - Title: "Test Meeting"
   - Time: 2:00 PM - 3:00 PM
   - Save
   - ✅ **VERIFY:** Event appears on calendar
   - ✅ **VERIFY:** Network shows POST /api/calendar

3. **READ PERSISTENCE:** Refresh page
   - ✅ **VERIFY:** "Test Meeting" still appears on calendar
   - ✅ **VERIFY:** Time is correct

**Expected Result:** ✅ Calendar events load from backend

---

### TEST 5: Diary Page - Entry & Mood Logging
**Objective:** Verify diary entries persist

**Steps:**
1. Navigate to http://localhost:3000/diary
2. **CREATE:** Write diary entry
   - Type: "Test diary entry about backend integration"
   - Select mood: 🔥 (On fire)
   - Save
   - ✅ **VERIFY:** Entry appears in list
   - ✅ **VERIFY:** Network shows POST /api/diary with mood data

3. **READ PERSISTENCE:** 
   - Switch to another date
   - Click back to today
   - ✅ **VERIFY:** Entry still there with mood intact

**Expected Result:** ✅ Diary entries and mood persist

---

### TEST 6: Finance Page - Transaction Tracking
**Objective:** Verify transactions and envelopes persist

**Steps:**
1. Navigate to http://localhost:3000/finance
2. **LOAD DATA:** Page should auto-fetch
   - ✅ **VERIFY:** Network shows GET /api/envelopes and GET /api/transactions
   - ✅ **VERIFY:** Any existing data displays (should initially be empty)

3. **CREATE TRANSACTION:** Click "Add Transaction"
   - Category: "Food"
   - Amount: ₹500
   - Save
   - ✅ **VERIFY:** Transaction appears
   - ✅ **VERIFY:** Network shows POST /api/transactions

4. **READ PERSISTENCE:** Refresh page
   - ✅ **VERIFY:** Transaction amount still showing

**Expected Result:** ✅ Transactions load and persist

---

### TEST 7: Focus Page - Task Selection & Session Logging
**Objective:** Verify focus sessions save to backend

**Steps:**
1. Navigate to http://localhost:3000/focus
2. **LOAD TASKS:** Page should auto-fetch active tasks
   - ✅ **VERIFY:** Network shows GET /api/tasks
   - ✅ **VERIFY:** Task dots appear (number of dots = number of active tasks)
   - ✅ **NOTE:** If no active tasks, should show "No active tasks"

3. Create a task on /tasks page (if needed) and come back to focus

4. **START SESSION:** 
   - Select Pomodoro (25 min)
   - Click play button
   - Wait 5-10 seconds (or fast forward in DevTools)

5. **COMPLETE SESSION:** Let timer run to 0 (or use browser DevTools to skip time)
   - Should see "Complete! 🎉" message
   - ✅ **VERIFY:** Network shows POST /api/focus/sessions with task_id and duration

**Expected Result:** ✅ Focus sessions save to backend

---

### TEST 8: Analytics Page - Data Aggregation
**Objective:** Verify analytics aggregates data from all sources

**Steps:**
1. Navigate to http://localhost:3000/analytics
2. **LOAD DATA:** Page should auto-fetch from all endpoints
   - ✅ **VERIFY:** Network shows GET requests for:
     - /api/habits
     - /api/focus/sessions
     - /api/goals
     - /api/tasks
     - /api/diary

3. **VERIFY HEATMAP:** 
   - Should show habit activity heatmap
   - ✅ **NOTE:** Actually filled depending on data (all zero initially is fine)

4. **VERIFY SCORES:**
   - Week grade should calculate (A, B, C, S possible)
   - Focus chart should show data if focus sessions exist

5. **CREATE DATA ACROSS OTHER PAGES** (to populate analytics):
   - Create 2-3 tasks and complete 1-2
   - Create 2 habits
   - Complete some focus sessions
   - Add diary entry
   - Create a goal

6. **REFRESH ANALYTICS:** Go back to /analytics
   - ✅ **VERIFY:** Heatmap shows activity
   - ✅ **VERIFY:** Week score updates (should be higher)
   - ✅ **VERIFY:** Charts show data

**Expected Result:** ✅ Analytics aggregates all backend data correctly

---

### TEST 9: Dashboard - Aggregated Overview
**Objective:** Verify dashboard shows latest data from all sources

**Steps:**
1. Navigate to http://localhost:3000/dashboard
2. **VERIFY LOAD:**
   - ✅ Should see GET /api/dashboard in Network tab
   - ✅ Should see GET /api/ai/suggestion (15s polling)

3. **CREATE TEST DATA:** On other pages, create:
   - 3 new tasks (with different priorities)
   - 1 new habit
   - 1 new event
   - 1 new goal

4. **REFRESH DASHBOARD:**
   - ✅ **VERIFY:** Task count updates (shows 3 tasks created)
   - ✅ **VERIFY:** Recent tasks appear in list
   - ✅ **VERIFY:** Habit count updates
   - ✅ **VERIFY:** Upcoming events appear

**Expected Result:** ✅ Dashboard reflects real-time data from all modules

---

### TEST 10: Full Data Persistence Test
**Objective:** Verify all data persists across browser restart

**Steps:**
1. **CREATE COMPREHENSIVE TEST DATA:**
   - 5 tasks (various priorities)
   - 3 habits
   - 2 goals
   - 3 calendar events
   - 2 diary entries
   - 3 transactions
   - 2 focus sessions (at minimum 50 minutes each)

2. **VERIFY:** Each data appears immediately after creation
   - ✅ Network tab shows POST requests for each

3. **HARD REFRESH:** 
   - Close all browser tabs
   - Restart browser
   - Navigate to http://localhost:3000

4. **VERIFY DATA RESTORATION:**
   - Dashboard should show all created items count
   - Each page should display respective data
   - ✅ **VERIFY tasks**: /tasks page shows 5 tasks
   - ✅ **VERIFY habits**: /habits page shows 3 habits
   - ✅ **VERIFY goals**: /goals page shows 2 goals
   - ✅ **VERIFY events**: /calendar page shows 3 events
   - ✅ **VERIFY diary**: /diary page shows 2 entries
   - ✅ **VERIFY finance**: /finance page shows 3 transactions
   - ✅ **VERIFY focus**: /focus page can see focus hours
   - ✅ **VERIFY analytics**: Week score and charts show data

**Expected Result:** ✅ All data persists indefinitely in database

---

## Test Success Criteria

✅ **ALL TESTS PASSED if:**
1. No 404 errors in Network tab (all endpoints exist)
2. No 401/403 errors (authentication working)
3. No 500 errors (backend handling requests correctly)
4. All CREATE operations return 201 or 200
5. All READ operations show correct data
6. All UPDATE operations persist
7. All DELETE operations remove data
8. Data survives page refresh and browser restart
9. Multiple users can create independent data (user isolation working)
10. No console errors in DevTools

---

## Debugging Checklist if Tests Fail

### If GET requests return 404:
- ✅ Check backend is running on http://localhost:8000
- ✅ Verify endpoint exists in backend/main.py
- ✅ Check CORS is enabled for http://localhost:3000

### If POST requests return 400:
- ✅ Check request body format matches backend schema
- ✅ Verify required fields are present
- ✅ Check Content-Type header is application/json

### If requests return 401/403:
- ✅ Verify user authentication is working
- ✅ Check RLS policies on database tables
- ✅ Verify user_id is being sent in request

### If data doesn't persist:
- ✅ Verify database connection (check backend logs)
- ✅ Confirm Supabase credentials are correct
- ✅ Check soft_delete logic (deleted_at field)
- ✅ Verify no errors in database migrations

### If page shows "No data":
- ✅ Check if GET endpoint returns empty array (data hasn't been created)
- ✅ Verify useEffect is firing (check Network tab)
- ✅ Check for network errors in DevTools Console

---

## Test Completion Checklist

- [ ] TEST 1: Tasks CRUD ✅
- [ ] TEST 2: Habits ✅
- [ ] TEST 3: Goals ✅
- [ ] TEST 4: Calendar ✅
- [ ] TEST 5: Diary ✅
- [ ] TEST 6: Finance ✅
- [ ] TEST 7: Focus ✅
- [ ] TEST 8: Analytics ✅
- [ ] TEST 9: Dashboard ✅
- [ ] TEST 10: Data Persistence ✅

**Final Status:** Ready for production ✅

---

## Performance Notes

- Initial page load should take < 2 seconds
- Each API request should complete within 1-5 seconds
- No memory leaks (check DevTools Memory tab)
- No infinite loops (check DevTools Network tab for repeating requests)

---

**Test Date:** Today
**Tester:** Your Name
**Environment:** localhost (http://localhost:3000 & http://localhost:8000)
**Database:** Supabase
**Result:** [PASS / FAIL]
