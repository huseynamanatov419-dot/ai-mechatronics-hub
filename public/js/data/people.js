// AI & Mechatronics Hub — data: people
// Classic script: shares global scope with the other files; load order is set in index.html.

const PEOPLE = { uid: null, me: null, claims: [], peers: [], room: null, user: null, asked: false, ownerUid: null, chairUid: null };
/* The owner is recognised by the claude.ai account (user.isOwner(), decided by the platform), never by a picked name.
   The owner's account id is kept in people/_owner, a doc only the owner can write; any other account that claims or
   broadcasts the owner's name is shown as "Someone". */
const OWNER_NAME = "Hüseyn Amanatov";
/* ---------- Guest (testing only): a password keeps it from becoming a way to stay anonymous.
   Only a SHA-256 hash of the password is in the page. It is a light gate for a read-only view, not real security. ---------- */
const GUEST = "Guest", GUEST_HASH = "3153b6f2b589ad365deba5111f533bd401a334ebf83a3b2cfffdc92722c4d505";
