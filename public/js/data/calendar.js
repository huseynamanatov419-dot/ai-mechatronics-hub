// AI & Mechatronics Hub — data: calendar
// Classic script: shares global scope with the other files; load order is set in index.html.

/* donut with a centre that answers when you tap a slice */
const DCOL = ["#3b78d7", "#14b8a6", "#f2a516", "#e6408f", "#8b5cf6", "#ef2b47", "#20b25a", "#94a3b8"];
/* ================= CALENDAR (v35) =================
   The team's memory, one day at a time. Session days are drawn as the big days they are (a photo from the
   day, the session number, a glow); every day opens with a tap. Built-in events come from the hub's own data
   (bootcamp sessions, the AI Agents workshop, registration windows); everything else is kept in the shared
   store under events/<id> and only the owner can add, change or remove it. */
const CAL_PROJ = {
  bootcamp: { l: "Robotics & Mechatronics Bootcamp", s: "Bootcamp", c: "#3b78d7" },
  agents: { l: "Agentic AI: From Models to Systems Workshop", s: "AI Agents", c: "#8b5cf6" },
  team: { l: "Our team", s: "Team", c: "#f97316" },
  chapter: { l: "IMechE ASOIU chapter", s: "Chapter", c: "#c8102e" },
  other: { l: "Other", s: "Other", c: "#64748b" },
};
const CAL_KIND = { session: "Session", deadline: "Deadline", registration: "Registration", meeting: "Team meeting", event: "Event", memory: "Memory", note: "Note" };
const CAL_ICON = { session: "★", deadline: "⏳", registration: "📝", meeting: "👥", event: "📍", memory: "📸", note: "✎" };
const CALDB = {};
