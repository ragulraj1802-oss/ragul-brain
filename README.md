# 🧠 Jennifer v7 EXTREME — Ragul-oda Sondha AI

Naan Jennifer, un sondha AI Ragul. **API key illa, veliya AI illa, ellame un control.**
Nee solli kudukka kudukka adhuvae kathukittu upgrade aagum.

## Run panna (laptop)
1. Node.js install pannu (nodejs.org)
2. Indha folder-la terminal open panni: `npm start`
3. Browser-la `http://localhost:3000` open pannu
4. First time un password create pannu — adhu dhaan final password

## Deploy panna (web)
Render / entha Node hosting-layum: build `npm install`, start `npm start`. PORT automatic.
Note: free hosting-la data.json restart-la azhiyalam — mukkiyamna database upgrade later, illa data.json backup edu.

## Permanent password (final, eppodhum adhe dhaan)
1. First time password create panna, oru value (salt:hash) **oru thadava mattum** kaatum
2. Adha copy panni Render > Environment-la `OWNER_PASSWORD_HASH` nu paste panni save pannu (redeploy aagum)
3. Adhuku aprm: create-password screen varave varadhu, andha password mattum dhaan login aagum, data.json reset aanalum password maaradhu
4. Andha value-a chat-la yaarkittayum anuppadha

## Epdi teach panna
Chat-laye type pannu:
- `teach: un peru enna => En peru Jennifer da`
- **Bulk teach:** neraya `teach:` lines onna paste pannu, ellathayum thani thaniya kathukkuven
- **Spelling:** enne/enna, per/peru/name, yar/yaar maadhiri thappa type pannalum purinjikkuven
- **Technical:** civil (concrete, BoQ, AutoCAD, safety), computer/phone, AI/programming basics theriyum
- **Python:** variable, print, loop, function, list, dict, if/else, class, import, error types — example-oda solluven
- **Life knowledge (29 vayasu mature level):** panam/save/budget, velai/career, health general, saapadu/cooking, veedu, travel, family/relationship, kovam/mudivu/confidence, safety/scam, English vaarthai artham, general knowledge — amaithiya sister/friend maadhiri advice, follow-up kelvi keppen
- **Thinking:** kanakku (`25 * 4 enna`, `3000 la 10% evlo`), compare (`concrete vs steel edhu nalladhu`), plan steps
- `correct: kelvi => sariyaana badhil` (thappu fix panna)
- `remember: en birthday ...` / `memories`
- `task: velai naalaikku` / `tasks` / `done 1`
- `good` / `bad` — en reply-ku feedback, adha vechu kathukkuven
- `learned` — enna kathukitten nu kaatum
- `upgrade` — en self-upgrade proposals
- `help` — ella commands

**v6 conversation:** Good morning/evening/night, daily chat, enna theriyum, joke, kadhai, opinion, emotion, follow-up — ellaam natural-aa pesuven. Theriyaadha topic-na first naane web-la thedi padichu kathukkuven; teach panna kekuradhu last resort mattum dhaan.
Teach panna udane brain auto-retrain aagi version perusagum (7.0.0 → 7.0.1 → ...).

## Self-training (naane train pannikuren)
- Ovvoru chat-layum kathukkuven: fact sonna (`enakku cricket pudikkum`), definition sonna (`X na Y`), correction sonna (`sariyaana badhil: ...`) — naane teach line create panni save pannikuren
- Theriyaadha kelvigala count-oda collect pannuven, adikkadi vandha teach panna kaatuven
- `good`/`bad` feedback vechu weak answer-a self-train-la remove pannikuren
- 10 chat-ku oru thadava / 1 hour-ku oru thadava naane self-retrain panni version perusaakikuren
- `training` nu chat-la sollu illa side panel ☰ — en training status/log theriyum
- **Safe knowledge upgrade naane auto-apply pannikuren. Code change-na proposal create pannuven, nee UI-la Approve panna dhaan apply aagum.**

## Self-upgrade epdi work aagum
1. Nee pesuradhu / teach pandradhu ellaam learning data-la save aagum
2. Brain adha vechu retrain pannikkum, version increase aagum
3. Pudhu feature idea vandha naane proposal create pannuven (side panel ☰)
4. **Nee Approve panna dhaan apply aagum** — un approval illama code maaradhu, safe

## APK later
Web ready aanadhum, indha web URL-a WebView APK-aa maathalam (Galaxy Hire / Sakthi maadhiri).
Web-la change panna APK-layum maaridum.

## Honest limit
Jennifer innum chinna kozhandhai maadhiri dhaan — Gemini maadhiri ella kelvikkum badhil theriyaadhu.
Aana nee teach panna panna, un style, un vishayam ellaam kathukittu valarum.
Idhu un brain, un data, un control. Yaarukum API key-um illa, bill-um illa.

## Conversation + Self-study (v4 pudhusu)
- **Conversation:** summa pesalam — multi-turn context, follow-up (`adhu enna`, `yen`, `innum sollu`), emotion puriyum (kaduppu/sandhosham/bore/tired), small talk, avale kelvi thirumba keppa
- **Naane poi padikuren:** theriyaadha topic ketta, naane web-la thedi padichu (Wikipedia / DuckDuckGo, API key illa), simple-aa solli, brain-la save pannikuren. Source-um solluven
- `padichu sollu concrete` / `thedi sollu python` / `concrete pathi padichu sollu` — nee sonna topic-a naane padichu varen
- `enna padicha` — naane padicha topic list
- **Periodic self-study:** server awake irukura time-la, civil/python/AI topic onnu onna naane padichu kathukkuven (rate-limited, log irukku). Daily self-train-um pannikuren
- Net illa-na graceful-aa solliduven, teach panna keppen


## v7 EXTREME own-brain (no API)
- Intent classifier (Naive Bayes) boot-la thousands of Tanglish pattern variants-la train aagum: greeting, tired, stress, happy, sad, anger, motivation, dream, money, family, friends, love, food, cooking, health, sleep, work, career, study, travel, home, weather, joke, story, opinion, advice, bored, plans...
- Entity/memory: place, food, likes/dislikes, favourite, name, when — chat-la irundhu eduthu nyabagam vechukkum.
- Retrieval KB perusu: life, civil, Python, science, history, geography, UAE/India, money, health, cooking, travel, English vocab (80+ words meaning).
- Sentence generation: n-gram/Markov built-in corpus + learned/studied text-la train aagi, template-oda serndhu coherent-aa pesum.
- Self-study aggressive: Wikipedia + Simple Wikipedia + DuckDuckGo parallel thedi, merge panni, Tanglish framing-oda sollum, 30 days cache. Theriyaadha kelvi study queue-la poi, server awake irukumbodhu naane padichukkuven.
- Self-training: facts/corrections/preferences learn, auto teach lines, retrain, weak answer prune, proposals (code change-na Ragul approval dhaan).
- Permanent password (`OWNER_PASSWORD_HASH`), bulk teach, fuzzy spelling ellaam same.

**Honest limit:** Idhu sondha brain maximum dhaan — patterns + KB + web study + Markov + learned memory. ChatGPT/Gemini-level general reasoning varaadhu. Learned data Render free-la ephemeral; permanent password mattum env-la safe.
