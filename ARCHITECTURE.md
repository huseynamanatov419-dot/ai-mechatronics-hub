# AI & Mechatronics Hub — arxitektura (v2)

Bu sənəd layihənin necə qurulduğunu izah edir: hansı fayl nə edir, sayt necə yüklənir, dəyişikliyi harada etmək lazımdır.

## Niyə yenidən quruldu?

v1-də bütün sayt bir fayl idi: `index.html` (783 KB). Onun içində 586 KB JavaScript, 174 KB CSS, HTML işarələməsi və 40-dan çox data bloku (komanda, mentorlar, sessiyalar, təqvim və s.) bir yerdə idi. Brauzer üçün bunun fərqi yoxdur, amma insan üçün problemdir. Bir üzvün adını dəyişmək üçün 783 KB-lıq faylı açmaq lazım gəlirdi, iki nəfər eyni anda işləyə bilmirdi və kodun harada nə etdiyi görünmürdü. GitHub da layihəni "100% HTML" göstərirdi, çünki bütün kod HTML faylının içində idi.

v2-də eyni sayt **məsuliyyətlərə görə ayrılıb**. Data, məntiq, dizayn və səhifə skeleti ayrı-ayrı fayllardadır. Layihəni Vite qurur, Vercel isə yayımlayır.

## Qovluq quruluşu

```
ai-mechatronics-hub/
├── index.html              ← səhifənin skeleti: menyu, bölmə konteynerləri, skriptlərin yüklənmə sırası
├── src/
│   └── styles/
│       ├── index.css       ← stillərin giriş faylı: digər CSS faylları kaskad sırası ilə import olunur
│       ├── base.css
│       └── part-01…08.css  ← dizayn (rənglər, şriftlər, kartlar, animasiyalar)
├── public/
│   ├── js/
│   │   ├── data/           ← DATA: yalnız məlumat, heç bir məntiq yoxdur
│   │   │   ├── team.js           TEAM, CHAPTER, TIERS, FACE …
│   │   │   ├── mentors.js        MENTORS, MSTAT, PROPOSALS, M_PLAN …
│   │   │   ├── sessions.js       SESS_PLAN, AGENTS, REGISTERED …
│   │   │   ├── projects.js       PHOTOS, HERO
│   │   │   ├── calendar.js       CALDB, CAL_KIND …
│   │   │   ├── attendance.js     ATT_KIND, MODES …
│   │   │   ├── insights.js       INS …
│   │   │   ├── guide.js          GUIDE, GUIDE_SHOTS …
│   │   │   ├── drive.js          DFILES, PROPDOCS …
│   │   │   ├── chat.js           NOTICES, CHAT …
│   │   │   ├── people.js         PEOPLE, GUEST
│   │   │   ├── recommendations.js
│   │   │   └── shell.js          SECTIONS, VIEW_OF
│   │   ├── features/       ← MƏNTİQ: hər bölmənin funksiyaları (render…, open…, route…)
│   │   │   ├── core.js           ümumi köməkçi funksiyalar
│   │   │   ├── shell.js          menyu, bölmələr arası keçid, swipe
│   │   │   ├── team.js           komanda, struktur sxemi, profil
│   │   │   ├── projects.js       layihələr
│   │   │   ├── sessions.js       sessiyalar, foto-qalereya, düzülüş
│   │   │   ├── mentors.js        mentor şəbəkəsi, raundlar
│   │   │   ├── guide.js          hub bələdçisi
│   │   │   ├── drive.js          komanda diski, sənədlər
│   │   │   ├── recommendations.js
│   │   │   ├── insights.js       qrafiklər və analitika
│   │   │   ├── calendar.js       təqvim
│   │   │   ├── attendance.js     davamiyyət cədvəli
│   │   │   ├── chat.js           çat, bildirişlər
│   │   │   └── people.js         "Who are you?" girişi, onlayn istifadəçilər
│   │   └── main.js         ← İŞƏ SALMA: başlanğıc vəziyyət və hadisə dinləyiciləri (orijinal sıra ilə)
│   ├── p/                  ← şəkillər
│   ├── g/                  ← bələdçi ekran görüntüləri
│   └── d/                  ← PDF sənədlər
├── package.json            ← layihənin asılılıqları (Vite) və əmrlər
├── vercel.json             ← Vercel-ə necə build ediləcəyini deyir
└── ARCHITECTURE.md         ← bu fayl
```

## Sayt brauzerdə necə yüklənir

1. Brauzer `index.html` faylını açır. Kiçik bir skript dərhal açıq və ya qaranlıq temanı qoyur ki, ekran yanıb-sönməsin.
2. Vite-in birləşdirib sıxdığı CSS faylı yüklənir.
3. Skriptlər `index.html`-də yazılan sıra ilə yüklənir: əvvəl **data**, sonra **features**, ən sonda **main.js**.

Bu sıra vacibdir. `main.js` səhifəni işə salanda bütün funksiyalar və data artıq yüklənmiş olmalıdır. Bu skriptlər "klassik" skriptlərdir, yəni hamısı bir ümumi qlobal sahəni bölüşür. `features/team.js`-dəki funksiya `data/team.js`-dəki `TEAM`-i birbaşa adı ilə görür.

## Tez-tez lazım olan dəyişikliklər

| Nə etmək istəyirsən | Hansı faylı aç |
|---|---|
| Komandaya üzv əlavə etmək, vəzifəni dəyişmək | `public/js/data/team.js` → `TEAM` / `CHAPTER` |
| Yeni mentor | `public/js/data/mentors.js` |
| Yeni sessiya planı və ya qeydiyyat | `public/js/data/sessions.js` |
| Təqvim hadisəsi | `public/js/data/calendar.js` → `CALDB` |
| Yeni şəkil | faylı `public/p/`-yə qoy, adını data faylına yaz |
| Rəng, şrift, ölçü | `src/styles/` |
| Bölmənin necə göstərildiyi | `public/js/features/<bölmə>.js` |

## Lokal işə salmaq

Node.js 18 və ya daha yenisi lazımdır.

```bash
npm install      # Vite-i yükləyir (bir dəfə)
npm run dev      # http://localhost:5173 — dəyişikliklər dərhal görünür
npm run build    # yayım versiyasını dist/ qovluğuna qurur
```

## Yayım

`main` budağına hər push olunanda Vercel avtomatik olaraq `npm run build` əmrini işlədir və `dist/` qovluğunu yayımlayır. Başqa budağa push olunanda isə ayrıca önizləmə linki yaradır. Yeni dəyişikliyi əvvəlcə ayrı budaqda yoxlamaq olar.

## Necə yoxlanıldı

v1 ilə v2 headless brauzerdə (Playwright) yan-yana açıldı. Bütün menyu bölmələrinə klikləndi və hər bölmədə səhifənin mətni müqayisə edildi. Mətnlər eynidir, konsol xətası sıfırdır. Yalnız Insights bölməsində vaxtdan asılı rəqəmlər hər açılışda dəyişir, orijinalda da belədir.

## Növbəti mərhələ: React

v2 kodu fayllara ayırır, amma hələ köhnə üsulla işləyir: hər şey bir ümumi qlobal sahədədir və HTML sətir şəklində qurulur. Növbəti mərhələdə bölmələr bir-bir **React komponentlərinə** keçəcək: `src/components/Team.jsx`, `Mentors.jsx` və s. Data isə `import` ilə gələcək. Bu, Efficio saytında istifadə olunan quruluşdur. Hər mərhələdən sonra sayt işlək qalır.

## Şəxsi linklər (tanınma)

Hər üzvün şəxsi linki var: `https://ai-mechatronics-hub.vercel.app/?me=KOD`. Linki hansı cihazda (telefon, noutbuk) bir dəfə açsa, sayt həmin cihazda onu tanıyır və "Who are you?" bir daha çıxmır. Kodun özü kodda saxlanmır, yalnız SHA-256 həşi saxlanır: `public/js/data/people.js` → `ME_LINKS`. Yeni üzv üçün yeni kod yaradılır və həşi oraya əlavə olunur.

## Google Drive ilə əlaqə

Team drive bölməsindəki hər qovluğun "Open in Drive ↗" düyməsi və **Live view from Google Drive** bloku var. Live view birbaşa Drive-dan gəlir, yəni həmişə aktualdır. Hub-dakı fayl siyahısı (`public/js/data/drive.js`) Claude-un Drive-dan çıxardığı surətdir və hər dəyişiklikdə yenilənir.
