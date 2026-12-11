// AI & Mechatronics Hub — data: shell
// Classic script: shares global scope with the other files; load order is set in index.html.

/* ---------- meniscus rail (drawing) ---------- */
const MELT = { svg: null, btns: [] };
const SECTIONS = [["nav-home", ""], ["nav-guide", "#guide"], ["nav-team", "#team"], ["nav-proj", "#projects"], ["nav-mentors", "#mentors"], ["nav-files", "#files"], ["nav-recs", "#recs"], ["nav-ins", "#insights"], ["nav-cal", "#calendar"]];
/* ================= v31: one section at a time =================
   A tap on the bar (or a swipe) always brings the tapped section to the front and closes whatever else was open.
   Every section follows the address (#team, #guide, #files …), so moving the address closes the others;
   the safety net below closes anything that is still showing. */
const VIEW_OF = { "nav-guide": "guide-view", "nav-team": "team-view", "nav-proj": "proj-view", "nav-mentors": "mentor-view", "nav-files": "drive-view", "nav-recs": "rec-view", "nav-ins": "insight-view", "nav-cal": "cal-view" };
