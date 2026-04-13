# Quick Start: Verify Backend Integration

## 5-Minute Quick Test

### Step 1: Start Both Servers
```bash
# Terminal 1
cd backend
python main.py

# Terminal 2  
cd frontend
npm run dev
```

### Step 2: Open Browser
- Frontend: http://localhost:3000
- Backend Health: http://localhost:8000/api/health

### Step 3: Quick Integration Test
1. Go to http://localhost:3000/tasks
2. Click "New Task"
3. Title: "Integration Test ✅"
4. Save
5. ✅ **Task appears immediately**
6. Refresh page (Ctrl+F5)
7. ✅ **Task still there**

**If both checkmarks pass = Integration works! 🎉**

---

## Full Test (30 minutes)

See **[END_TO_END_TEST_GUIDE.md](END_TO_END_TEST_GUIDE.md)** for 10 detailed tests

---

## What Was Fixed

### Issue 1: Focus Page
- **Before:** Empty static task list
- **After:** Loads real tasks from backend, saves focus sessions

### Issue 2: Analytics Page  
- **Before:** All empty arrays and zeros
- **After:** Fetches real data, calculates week score, shows heatmap

---

## All Pages Status

| Page | Create | Read | Update | Delete |
|------|--------|------|--------|--------|
| Tasks | ✅ | ✅ | ✅ | ✅ |
| Habits | ✅ | ✅ | ✅ | ✅ |
| Goals | ✅ | ✅ | ✅ | ✅ |
| Diary | ✅ | ✅ | ✅ | ✅ |
| Calendar | ✅ | ✅ | ✅ | ✅ |
| Finance | ✅ | ✅ | ✅ | ✅ |
| Focus | ✅ | ✅ | - | - |
| Analytics | - | ✅ | - | - |
| Dashboard | - | ✅ | - | - |

---

## Files Modified

1. `frontend/app/focus/page.tsx` - Added task fetching + session saving
2. `frontend/app/analytics/page.tsx` - Added data aggregation + calculation

---

## Documentation Created

1. **BACKEND_INTEGRATION_STATUS.md** - Complete audit & endpoint list
2. **END_TO_END_TEST_GUIDE.md** - 10 step-by-step tests
3. **INTEGRATION_COMPLETE.md** - Full summary & next steps
4. **QUICK_REFERENCE.md** - This file

---

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| "404 Not Found" | Backend not running - check http://localhost:8000/api/health |
| "No data showing" | Create test data on other pages first |
| "Data doesn't persist" | Hard refresh browser (Ctrl+Shift+Delete) |
| "Focus page shows no tasks" | Create a task on /tasks page first |
| "Analytics all zeros" | Create data then wait 5 seconds, refresh |

---

## Next Steps

1. ✅ Run Quick Test (5 min)
2. ✅ Run Full Test Suite (30 min) 
3. ✅ Create sample data across all pages
4. ✅ Verify analytics updates
5. ✅ check performance
6. ✅ Plan deployment

---

**Status: Ready to Test** 🚀
