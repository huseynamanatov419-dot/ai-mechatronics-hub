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

/* Personal-link codes, stored only as SHA-256 hashes. New member: add a hash here. */
const ME_LINKS = {
 "6c045d48f0742a024a0fa7557989bd391fa5b1052b0c3b3ea9c2a9e2b165972c": "James Bond",
 "b0a23aae777ca313d8c0df863257df5bba832c6914b7b1bd13b4c64432f47f3f": "Ismayil Hajiyev",
 "c09e7246451082ae1c6ac0b929973fe4aba5ade1d9296a2dfb31282b784df4a1": "Hüseyn Amanatov",
 "0b346f0c10265e0fb0b3684e3b11ab8f546c13216d91a2243ab704c327183102": "Amin Mikayilov",
 "e6ae361d4bbd515091fb6e1a684e50e20ed9ef7b3053326ee6636eb4b760a2b5": "Huseynali Hanifazade",
 "74be53bbb0c024adb5cb31f2af5c959c6e1943efdba991936ffbabe0f8c48054": "Salman Hajiyev",
 "f7797aa24b95245a3889c95b23b94e4034913bd55bf4889e735e94d349e41c23": "Madina Jafarova",
 "6cabaf95ce76fd2172f1204a82b1651382692ffdd6ffa440c5809e743d183982": "Aytaj Taghizade",
 "df8f00c66c3d54b353cd07f34cfa42bf81d03feb0b7e855906116532a68fd78c": "Rail Abdullazade"
};

/* Test-only identity: reachable only through its personal link, never listed in the picker. */
const TEST_PEOPLE = ["James Bond"];
