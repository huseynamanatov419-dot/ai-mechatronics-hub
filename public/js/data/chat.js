// AI & Mechatronics Hub — data: chat
// Classic script: shares global scope with the other files; load order is set in index.html.

/* ================= v26 · MY PROFILE · NOTIFICATIONS · TEAM CHAT =================
   Shared store:
   notices/<id>  — written by Hüseyn only: { kind, title, body, link, chat, at }
   chat/<uid>    — each person writes only their own doc: { name, msgs: [{ id, t, at, re, del }], react: { msgId: emoji }, read }
   Everything degrades: no store → no bell / chat; view-only invitation → reading works, sending says why it can't. */
const NOTICES = [];
const CHAT = { docs: {}, msgs: [], open: false, reply: null, actFor: null, err: "" };
const NKIND = {
  attendance: ["📋", "Attendance updated"], photos: ["📸", "New photos"], session: ["🗓", "Session news"],
  mentor: ["🤝", "Mentor news"], reminder: ["⏰", "Reminder"], custom: ["📣", "Announcement"],
};
const LINKS = [["", "No link"], ["#projects/bootcamp/attendance", "Bootcamp · Attendance tracker"], ["#projects/agents/attendance", "AI Agents · Attendance tracker"], ["#projects/bootcamp", "Bootcamp · Overview"], ["#projects/agents", "AI Agents · Overview"], ["#mentors", "Mentor Network"], ["#files", "Team Drive"], ["#recs", "Recommendations"], ["#guide", "Hub Guide"]];
const REACTS = ["👍", "❤️", "😂", "🎉", "🔥", "🙏"];
const PCOL = ["#e0475f", "#2f7de1", "#1f9d55", "#c27c0e", "#8b5cf6", "#0e9aa7", "#d9467d", "#5b6b7f"];
const ACCESS = [
  ["read", "Read every section, photos, documents and cards", ["owner", "chair", "chapter", "team", "guest", "anon"]],
  ["chat", "Write in the team chat", ["owner", "chair", "chapter", "team", "guest"]],
  ["addm", "Add mentors and remove the ones you added", ["owner", "chair", "chapter", "team", "guest"]],
  ["fb", "Give Chair feedback on mentors", ["chair"]],
  ["att", "Mark attendance and save the certificate rule", ["owner"]],
  ["edit", "Edit session topics, speakers and photo order", ["owner"]],
  ["mstat", "Change mentor status and project shortlists", ["owner"]],
  ["drive", "Move proposals and upload to the Team Drive", ["owner"]],
  ["notify", "Send notifications to everyone", ["owner"]],
  ["names", "Fix name picks and confirm the Chair", ["owner"]],
];
/* ---------- notifications: composer, live toasts, attendance prompt ---------- */
const NT = { kind: "attendance" };
