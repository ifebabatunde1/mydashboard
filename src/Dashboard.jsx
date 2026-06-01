import { useState, useEffect, useCallback } from "react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const CATEGORIES = [
  { id: "phd", label: "PhD Dissertation", short: "PhD", color: "#8a7f74" },
  { id: "church", label: "Church", short: "Church", color: "#9aab96" },
  { id: "publications", label: "Publications & Manuscripts", short: "Pubs", color: "#c4a882" },
  { id: "equity", label: "Equity Roadmap", short: "Equity", color: "#b5907a" },
  { id: "ef", label: "Other EF Projects", short: "EF", color: "#a09080" },
  { id: "immigration", label: "Immigration", short: "Imm.", color: "#7a8f8a" },
  { id: "catering", label: "Catering", short: "Catering", color: "#b8a07a" },
];

const CHURCH_DEPTS = [
  { id: "all-church", label: "All Departments" },
  { id: "choir", label: "Choir" },
  { id: "media", label: "Media" },
  { id: "events", label: "Event Planning" },
  { id: "children", label: "Children" },
];

const TASKS_INIT = [
  { id: 1, text: "Draft Chapter 2 outline", done: false, cat: "phd" },
  { id: 2, text: "Email advisor re: meeting", done: false, cat: "phd" },
  { id: 3, text: "Prepare Sunday sermon notes", done: false, cat: "church", dept: "all-church" },
  { id: 4, text: "Coordinate volunteer schedule", done: true, cat: "church", dept: "all-church" },
  { id: 5, text: "Plan choir rehearsal setlist", done: false, cat: "church", dept: "choir" },
  { id: 6, text: "Order sheet music", done: false, cat: "church", dept: "choir" },
  { id: 7, text: "Update livestream equipment", done: false, cat: "church", dept: "media" },
  { id: 8, text: "Edit Sunday recap video", done: true, cat: "church", dept: "media" },
  { id: 9, text: "Book venue for anniversary", done: false, cat: "church", dept: "events" },
  { id: 10, text: "Plan children's summer program", done: false, cat: "church", dept: "children" },
  { id: 11, text: "Revise manuscript introduction", done: false, cat: "publications" },
  { id: 12, text: "Submit journal response", done: false, cat: "publications" },
  { id: 13, text: "Review equity framework draft", done: true, cat: "equity" },
  { id: 14, text: "Schedule stakeholder meeting", done: false, cat: "equity" },
  { id: 15, text: "Send document to attorney", done: false, cat: "immigration" },
  { id: 16, text: "Confirm weekend menu", done: false, cat: "catering" },
];

const HABITS_INIT = [
  { id: 1, name: "Daily Devotion", streak: 0, days: [false,false,false,false,false,false,false] },
  { id: 2, name: "Gratitude & Praise", streak: 0, days: [false,false,false,false,false,false,false] },
  { id: 3, name: "Walk 3 miles", streak: 0, days: [false,false,false,false,false,false,false] },
  { id: 4, name: "Singing practice", streak: 0, days: [false,false,false,false,false,false,false] },
  { id: 5, name: "Drink water", streak: 0, days: [false,false,false,false,false,false,false] },
];

const EVENTS_INIT = [
  { id: 1, title: "Advisor meeting", time: "10:00", day: 1, cat: "phd" },
  { id: 2, title: "Board call", time: "14:00", day: 2, cat: "equity" },
  { id: 3, title: "Sunday service", time: "9:30", day: 0, cat: "church", dept: "all-church" },
  { id: 4, title: "Choir rehearsal", time: "18:00", day: 3, cat: "church", dept: "choir" },
  { id: 5, title: "Media team sync", time: "17:00", day: 1, cat: "church", dept: "media" },
  { id: 6, title: "Catering prep", time: "16:00", day: 4, cat: "catering" },
  { id: 7, title: "Immigration appt.", time: "11:00", day: 3, cat: "immigration" },
];

function loadLS(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export default function Dashboard() {
  const today = new Date();
  const [tasks,  setTasksRaw]  = useState(() => loadLS("db:tasks",  TASKS_INIT));
  const [habits, setHabitsRaw] = useState(() => loadLS("db:habits", HABITS_INIT));
  const [events, setEventsRaw] = useState(() => loadLS("db:events", EVENTS_INIT));
  const [savedFlash, setSavedFlash] = useState(false);

  const [newTask, setNewTask] = useState("");
  const [newTaskCat, setNewTaskCat] = useState("phd");
  const [newTaskDept, setNewTaskDept] = useState("all-church");
  const [newEvent, setNewEvent] = useState({ title: "", time: "", day: today.getDay(), cat: "phd", dept: "all-church" });
  const [showTaskInput, setShowTaskInput] = useState(false);
  const [showEventInput, setShowEventInput] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [churchDept, setChurchDept] = useState("all-church");
  const [taskView, setTaskView] = useState("active");

  const flash = () => { setSavedFlash(true); setTimeout(() => setSavedFlash(false), 1200); };

  const setTasks = useCallback(updater => {
    setTasksRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLS("db:tasks", next); flash(); return next;
    });
  }, []);
  const setHabits = useCallback(updater => {
    setHabitsRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLS("db:habits", next); flash(); return next;
    });
  }, []);
  const setEvents = useCallback(updater => {
    setEventsRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLS("db:events", next); flash(); return next;
    });
  }, []);

  const todayIdx = today.getDay();
  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - today.getDay() + i);
    return d;
  });

  const addTask = () => {
    if (!newTask.trim()) return;
    const t = { id: Date.now(), text: newTask, done: false, cat: newTaskCat };
    if (newTaskCat === "church") t.dept = newTaskDept;
    setTasks(prev => [...prev, t]);
    setNewTask(""); setShowTaskInput(false);
  };
  const toggleTask = id => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = id => setTasks(prev => prev.filter(t => t.id !== id));
  const toggleHabit = (hid, di) => setHabits(prev => prev.map(h => {
    if (h.id !== hid) return h;
    const days = [...h.days]; days[di] = !days[di];
    return { ...h, days, streak: days.filter(Boolean).length };
  }));
  const addEvent = () => {
    if (!newEvent.title.trim()) return;
    setEvents(prev => [...prev, { id: Date.now(), ...newEvent }]);
    setNewEvent({ title: "", time: "", day: todayIdx, cat: "phd", dept: "all-church" });
    setShowEventInput(false);
  };

  const getCat  = id => CATEGORIES.find(c => c.id === id);
  const getDept = id => CHURCH_DEPTS.find(d => d.id === id);

  const visibleTasks = tasks
    .filter(t => {
      if (activeFilter === "all") return true;
      if (activeFilter === "church") {
        if (t.cat !== "church") return false;
        return churchDept === "all-church" || t.dept === churchDept;
      }
      return t.cat === activeFilter;
    })
    .filter(t => taskView === "all" ? true : taskView === "active" ? !t.done : t.done);

  const done = tasks.filter(t => t.done).length;
  const pct  = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const groupedTasks = CATEGORIES.map(cat => ({
    cat, tasks: visibleTasks.filter(t => t.cat === cat.id)
  })).filter(g => g.tasks.length > 0);

  const filterEvents = evList => evList.filter(e => {
    if (activeFilter === "all") return true;
    if (activeFilter === "church") {
      if (e.cat !== "church") return false;
      return churchDept === "all-church" || e.dept === churchDept;
    }
    return e.cat === activeFilter;
  });

  const churchColor = "#9aab96";

  return (
    <div style={{ minHeight: "100vh", background: "#f5f0e8", fontFamily: "'Cormorant Garamond', Georgia, serif", color: "#3d3530" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Lato:wght@300;400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .section { background: #faf7f2; padding: 28px; border: 1px solid #e8e0d0; position: relative; }
        .section::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: linear-gradient(90deg, #c4a882, transparent); }
        .fade-in { animation: fadeUp 0.5s ease both; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .task-row { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid #ede8de; transition: opacity 0.2s; cursor: pointer; }
        .task-row:last-child { border-bottom: none; }
        .task-row:hover { opacity: 0.65; }
        .check { width: 15px; height: 15px; border: 1px solid #ddd5c4; border-radius: 2px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
        .habit-cell { width: 28px; height: 28px; border: 1px solid #ddd5c4; border-radius: 2px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; font-size: 10px; color: transparent; }
        .habit-cell:hover { border-color: #c4a882; }
        .habit-cell.on { background: #3d3530; border-color: #3d3530; color: #c4a882; }
        .ghost-btn { background: none; border: 1px solid #ddd5c4; border-radius: 2px; cursor: pointer; font-family: 'Lato', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 6px 14px; color: #8a7f74; transition: all 0.2s; }
        .ghost-btn:hover { border-color: #c4a882; color: #3d3530; }
        .subtle-input { background: transparent; border: none; border-bottom: 1px solid #ddd5c4; padding: 6px 2px; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 16px; color: #3d3530; outline: none; width: 100%; transition: border-color 0.2s; }
        .subtle-input:focus { border-bottom-color: #c4a882; }
        .subtle-select { background: transparent; border: none; border-bottom: 1px solid #ddd5c4; padding: 5px 2px; font-family: 'Lato', sans-serif; font-size: 10px; color: #8a7f74; outline: none; letter-spacing: 0.5px; cursor: pointer; }
        .tab { background: none; border: none; cursor: pointer; font-family: 'Lato', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 5px 0; color: #b5a898; border-bottom: 1px solid transparent; transition: all 0.2s; }
        .tab.on { color: #3d3530; border-bottom-color: #c4a882; }
        .cat-pill { border: 1px solid; border-radius: 2px; padding: 3px 9px; font-family: 'Lato', sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; transition: all 0.15s; background: transparent; }
        .dept-pill { border: 1px solid; border-radius: 2px; padding: 3px 10px; font-family: 'Lato', sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; transition: all 0.15s; background: transparent; }
        .event-row { display: flex; align-items: baseline; gap: 14px; padding: 9px 0; border-bottom: 1px solid #ede8de; }
        .event-row:last-child { border-bottom: none; }
        .del-btn { background: none; border: none; cursor: pointer; color: #ddd5c4; font-size: 17px; line-height: 1; padding: 0 2px; transition: color 0.2s; opacity: 0; flex-shrink: 0; }
        .task-row:hover .del-btn { opacity: 1; }
        .del-btn:hover { color: #b5907a; }
        .cat-header { font-family: 'Lato', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; font-weight: 700; padding: 12px 0 6px; }
        .dept-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 10px 36px; background: #eef3ee; border-bottom: 1px solid #dce8dc; animation: fadeUp 0.25s ease both; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #ddd5c4; }
        .day-dot { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Lato', sans-serif; font-size: 11px; font-weight: 700; flex-shrink: 0; }
        .saved-toast { position: fixed; bottom: 20px; right: 24px; background: #3d3530; color: #c4a882; font-family: 'Lato', sans-serif; font-size: 10px; letter-spacing: 2px; text-transform: uppercase; padding: 8px 16px; border-radius: 2px; transition: opacity 0.4s; z-index: 999; pointer-events: none; }
      `}</style>

      <div className="saved-toast" style={{ opacity: savedFlash ? 1 : 0 }}>✓ saved</div>

      {/* Header */}
      <div style={{ background: "#3d3530", padding: "20px 36px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 4, color: "#c4a882", textTransform: "uppercase", marginBottom: 5 }}>Personal Dashboard</div>
          <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontSize: 26, color: "#f5f0e8", fontWeight: 300 }}>
            {DAYS[today.getDay()]}, {MONTHS[today.getMonth()]} {today.getDate()}, {today.getFullYear()}
          </div>
        </div>
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          {[
            { label: "Tasks done", value: `${done}/${tasks.length}` },
            { label: "Completion", value: `${pct}%` },
            { label: "Best streak", value: `${Math.max(...habits.map(h => h.streak))}d` },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 1.5, color: "#8a7f74", textTransform: "uppercase", marginBottom: 3 }}>{s.label}</div>
              <div style={{ fontFamily: "'Cormorant Garamond'", fontSize: 24, color: "#c4a882", fontWeight: 300 }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Category filter bar */}
      <div style={{ background: "#f0ebe0", padding: "12px 36px", borderBottom: "1px solid #e8e0d0", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 2, color: "#b5a898", textTransform: "uppercase", marginRight: 4 }}>Filter:</span>
        <button className="cat-pill" onClick={() => { setActiveFilter("all"); setChurchDept("all-church"); }}
          style={{ borderColor: activeFilter === "all" ? "#3d3530" : "#ddd5c4",
            background: activeFilter === "all" ? "#3d3530" : "transparent",
            color: activeFilter === "all" ? "#f5f0e8" : "#b5a898" }}>
          All
        </button>
        {CATEGORIES.map(cat => (
          <button key={cat.id} className="cat-pill"
            onClick={() => { setActiveFilter(cat.id); if (cat.id !== "church") setChurchDept("all-church"); }}
            style={{ borderColor: activeFilter === cat.id ? cat.color : "#ddd5c4",
              color: activeFilter === cat.id ? "white" : "#b5a898",
              background: activeFilter === cat.id ? cat.color : "transparent" }}>
            {cat.short}{cat.id === "church" && activeFilter === "church" && churchDept !== "all-church" ? ` · ${getDept(churchDept)?.label}` : ""}
          </button>
        ))}
      </div>

      {activeFilter === "church" && (
        <div className="dept-row">
          <span style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 2, color: churchColor, textTransform: "uppercase", marginRight: 4 }}>Department:</span>
          {CHURCH_DEPTS.map(dept => (
            <button key={dept.id} className="dept-pill" onClick={() => setChurchDept(dept.id)}
              style={{ borderColor: churchDept === dept.id ? churchColor : "#c4d4c4",
                color: churchDept === dept.id ? "white" : "#7a9a7a",
                background: churchDept === dept.id ? churchColor : "transparent" }}>
              {dept.label}
            </button>
          ))}
        </div>
      )}

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 1, background: "#e8e0d0" }}>

        {/* Tasks */}
        <div className="section fade-in">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 3, color: "#b5a898", textTransform: "uppercase", marginBottom: 5 }}>Tasks</div>
              <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontSize: 22, fontWeight: 300 }}>
                {activeFilter === "all" ? "All areas" :
                 activeFilter === "church" && churchDept !== "all-church"
                   ? `Church · ${getDept(churchDept)?.label}`
                   : getCat(activeFilter)?.label}
              </div>
            </div>
            <button className="ghost-btn" onClick={() => setShowTaskInput(!showTaskInput)}>
              {showTaskInput ? "cancel" : "+ new task"}
            </button>
          </div>

          {showTaskInput && (
            <div style={{ marginBottom: 18, paddingBottom: 18, borderBottom: "1px solid #ede8de" }}>
              <input className="subtle-input" placeholder="Task description…" value={newTask}
                onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} />
              <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                <select className="subtle-select" value={newTaskCat} onChange={e => setNewTaskCat(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                {newTaskCat === "church" && (
                  <select className="subtle-select" value={newTaskDept} onChange={e => setNewTaskDept(e.target.value)}>
                    {CHURCH_DEPTS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                  </select>
                )}
                <button className="ghost-btn" onClick={addTask} style={{ marginLeft: "auto" }}>add</button>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 18, marginBottom: 14 }}>
            {["active", "all", "done"].map(v => (
              <button key={v} className={`tab ${taskView === v ? "on" : ""}`} onClick={() => setTaskView(v)}>{v}</button>
            ))}
          </div>

          <div style={{ maxHeight: 420, overflowY: "auto" }}>
            {activeFilter !== "all" ? (
              visibleTasks.length ? visibleTasks.map(t => (
                <TaskRow key={t.id} t={t} getCat={getCat} getDept={getDept} toggleTask={toggleTask} deleteTask={deleteTask} />
              )) : <Empty />
            ) : (
              groupedTasks.length ? groupedTasks.map(({ cat, tasks: catTasks }) => (
                <div key={cat.id}>
                  <div className="cat-header" style={{ color: cat.color, borderBottom: `1px solid ${cat.color}30`, marginBottom: 4 }}>{cat.label}</div>
                  {catTasks.map(t => (
                    <TaskRow key={t.id} t={t} getCat={getCat} getDept={getDept} toggleTask={toggleTask} deleteTask={deleteTask} />
                  ))}
                </div>
              )) : <Empty />
            )}
          </div>
        </div>

        {/* Habits */}
        <div className="section fade-in" style={{ animationDelay: "0.1s" }}>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 3, color: "#b5a898", textTransform: "uppercase", marginBottom: 5 }}>Habits</div>
            <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontSize: 22, fontWeight: 300 }}>This week</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "90px repeat(7, 1fr)", gap: 4, marginBottom: 12 }}>
            <div />
            {DAYS.map((d, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "Lato", fontSize: 8, letterSpacing: 1, color: i === todayIdx ? "#c4a882" : "#c4b8a8", textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>{d[0]}</div>
                <div className="day-dot" style={{ margin: "0 auto", background: i === todayIdx ? "#3d3530" : "transparent", color: i === todayIdx ? "#f5f0e8" : "#b5a898", fontSize: 11, border: i === todayIdx ? "none" : "1px solid #e8e0d0" }}>
                  {weekDates[i].getDate()}
                </div>
              </div>
            ))}
          </div>
          {habits.map(h => (
            <div key={h.id} style={{ display: "grid", gridTemplateColumns: "90px repeat(7, 1fr)", gap: 4, marginBottom: 10, alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "'Cormorant Garamond'", fontSize: 14, color: "#3d3530", lineHeight: 1.2 }}>{h.name}</div>
                <div style={{ fontFamily: "Lato", fontSize: 9, color: "#c4a882", letterSpacing: 0.5, marginTop: 2 }}>{h.streak}d</div>
              </div>
              {h.days.map((on, di) => (
                <div key={di} className={`habit-cell ${on ? "on" : ""}`} style={{ margin: "0 auto" }} onClick={() => toggleHabit(h.id, di)}>
                  {on ? "✓" : ""}
                </div>
              ))}
            </div>
          ))}
          <div style={{ marginTop: 24, paddingTop: 18, borderTop: "1px solid #ede8de" }}>
            <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 2, color: "#b5a898", textTransform: "uppercase", marginBottom: 12 }}>Streaks</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {habits.map(h => (
                <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond'", fontSize: 26, color: "#c4a882", fontWeight: 300, minWidth: 32 }}>{h.streak}</div>
                  <div style={{ fontFamily: "Lato", fontSize: 9, color: "#8a7f74", letterSpacing: 0.5, lineHeight: 1.4 }}>{h.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="section fade-in" style={{ animationDelay: "0.2s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
            <div>
              <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 3, color: "#b5a898", textTransform: "uppercase", marginBottom: 5 }}>Schedule</div>
              <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontSize: 22, fontWeight: 300 }}>Week ahead</div>
            </div>
            <button className="ghost-btn" onClick={() => setShowEventInput(!showEventInput)}>
              {showEventInput ? "cancel" : "+ new"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
            {weekDates.map((d, i) => {
              const hasEvent = filterEvents(events).some(e => e.day === i);
              return (
                <div key={i} className="day-dot" style={{ background: i === todayIdx ? "#3d3530" : "transparent", color: i === todayIdx ? "#f5f0e8" : "#b5a898", border: i === todayIdx ? "none" : "1px solid #ddd5c4", position: "relative" }}>
                  {d.getDate()}
                  {hasEvent && <div style={{ position: "absolute", bottom: 2, left: "50%", transform: "translateX(-50%)", width: 4, height: 4, borderRadius: "50%", background: "#c4a882" }} />}
                </div>
              );
            })}
          </div>
          {showEventInput && (
            <div style={{ marginBottom: 18, paddingBottom: 18, borderBottom: "1px solid #ede8de" }}>
              <input className="subtle-input" placeholder="Event name…" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} style={{ marginBottom: 12 }} />
              <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
                <input type="time" className="subtle-input" value={newEvent.time} onChange={e => setNewEvent({ ...newEvent, time: e.target.value })} style={{ width: 90 }} />
                <select className="subtle-select" value={newEvent.day} onChange={e => setNewEvent({ ...newEvent, day: parseInt(e.target.value) })}>
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </div>
              <select className="subtle-select" value={newEvent.cat} onChange={e => setNewEvent({ ...newEvent, cat: e.target.value })} style={{ width: "100%", marginBottom: 8 }}>
                {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
              {newEvent.cat === "church" && (
                <select className="subtle-select" value={newEvent.dept} onChange={e => setNewEvent({ ...newEvent, dept: e.target.value })} style={{ width: "100%", marginBottom: 8 }}>
                  {CHURCH_DEPTS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
              )}
              <button className="ghost-btn" onClick={addEvent} style={{ width: "100%", textAlign: "center" }}>add event</button>
            </div>
          )}
          <div style={{ maxHeight: 380, overflowY: "auto" }}>
            {DAYS.map((day, di) => {
              const dayEvs = filterEvents(events).filter(e => e.day === di);
              if (!dayEvs.length) return null;
              return (
                <div key={di} style={{ marginBottom: 16 }}>
                  <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 2, color: di === todayIdx ? "#c4a882" : "#b5a898", textTransform: "uppercase", fontWeight: 700, marginBottom: 6 }}>
                    {di === todayIdx ? "— Today" : `— ${day}`}
                  </div>
                  {dayEvs.map(ev => {
                    const cat = getCat(ev.cat);
                    const dept = ev.dept && ev.dept !== "all-church" ? getDept(ev.dept) : null;
                    return (
                      <div key={ev.id} className="event-row">
                        <span style={{ fontFamily: "Lato", fontSize: 10, color: "#c4a882", letterSpacing: 0.5, minWidth: 36, flexShrink: 0 }}>{ev.time}</span>
                        <div>
                          <div style={{ fontFamily: "'Cormorant Garamond'", fontSize: 16, color: "#3d3530" }}>{ev.title}</div>
                          <div style={{ fontFamily: "Lato", fontSize: 9, color: cat?.color, letterSpacing: 1, textTransform: "uppercase", marginTop: 2 }}>
                            {cat?.short}{dept ? ` · ${dept.label}` : ""}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            {!filterEvents(events).length && <Empty />}
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 36px", background: "#f5f0e8", display: "flex", justifyContent: "space-between" }}>
        <div style={{ fontFamily: "Lato", fontSize: 9, letterSpacing: 2, color: "#c4b8a8", textTransform: "uppercase" }}>{today.getFullYear()}</div>
        <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", fontSize: 12, color: "#c4b8a8" }}>take it one day at a time</div>
      </div>
    </div>
  );
}

function TaskRow({ t, getCat, getDept, toggleTask, deleteTask }) {
  const cat = getCat(t.cat);
  const dept = t.dept && t.dept !== "all-church" ? getDept(t.dept) : null;
  return (
    <div className="task-row" onClick={() => toggleTask(t.id)}>
      <div className="check" style={{ background: t.done ? "#c4a882" : "transparent", borderColor: t.done ? "#c4a882" : "#ddd5c4" }}>
        {t.done && <span style={{ color: "white", fontSize: 9 }}>✓</span>}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'Cormorant Garamond'", fontSize: 16, color: t.done ? "#b5a898" : "#3d3530", textDecoration: t.done ? "line-through" : "none", textDecorationColor: "#c4a882", fontStyle: t.done ? "italic" : "normal", lineHeight: 1.3 }}>
          {t.text}
        </div>
        <div style={{ fontFamily: "Lato", fontSize: 9, color: cat?.color, letterSpacing: 1, textTransform: "uppercase", marginTop: 2 }}>
          {cat?.short}{dept ? ` · ${dept.label}` : ""}
        </div>
      </div>
      <button className="del-btn" onClick={e => { e.stopPropagation(); deleteTask(t.id); }}>×</button>
    </div>
  );
}

function Empty() {
  return (
    <div style={{ fontFamily: "'Cormorant Garamond'", fontStyle: "italic", color: "#c4a882", fontSize: 16, padding: "20px 0" }}>
      Nothing here.
    </div>
  );
}
