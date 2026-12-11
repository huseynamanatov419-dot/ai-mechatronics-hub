// AI & Mechatronics Hub — data: attendance
// Classic script: shares global scope with the other files; load order is set in index.html.

/* the AI Agents workshop runs as a contest: both sessions are on Sundays, so there is no "excused" — everyone attends both.
   Certificates go to the competition winners (1st, 2nd, 3rd), not by attendance; the tracker still records who came. */
const ATT_KIND = { agents: "contest" };
const PLACE = { 1: ["🥇", "1st place"], 2: ["🥈", "2nd place"], 3: ["🥉", "3rd place"] };
const ATT_UI = { filter: "all", q: "", sort: "name", dir: 1, col: null, preview: {}, person: null, saving: "" };
const MODES = {
  credit: ["Excused counts as present", "(attended + excused) ÷ sessions"],
  neutral: ["Excused not counted", "attended ÷ (sessions − excused)"],
  strict: ["Excused counts as absent", "attended ÷ sessions"],
};
const MK_NEXT = { A: "E", E: "X", X: "-", "-": "A" };
const MK_NAME = { A: "Attended", E: "Excused", X: "Absent", "-": "Not marked" };
const PILL = { ok: ["ok", "Certificate"], no: ["no", "No certificate"], track: ["track", "On track"], risk: ["risk", "At risk"], pending: ["no", "Not started"], full: ["ok", "Attended all"], missed: ["miss", "Missed a session"] };
