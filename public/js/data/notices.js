// AI & Mechatronics Hub — data: notices
// Claude adds an entry here whenever the hub is updated (attendance, photos, sessions...).
// Everyone sees a red badge on the bell until they open it. "to" limits a notice to named people (omit = everyone).

const HUB_NOTICES = [
  { id: "u-agents-tracker", at: 1797107363300, kind: "attendance", title: "AI Agents attendance tracker is ready",
    body: "Both sessions, 20 participants and the contest podium, in the same format as the Bootcamp tracker. It opens live in Team drive.",
    link: "#files/doc/1_D574ccz5jGbLXrAjHeLb8-J0jE9E7nbegNsNQm8DLA" },
  { id: "u-bond-test", at: 1797107364300, kind: "custom", title: "Test message for James Bond",
    body: "If you can read this, personal notifications work. Only the Bond test account sees this one.",
    link: "#files", to: ["James Bond"] },
];
