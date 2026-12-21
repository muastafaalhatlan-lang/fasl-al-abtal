# منصة فصل الأبطال — دليل المشروع (لأي جلسة Claude جديدة)

منصة تعليمية للصف الأول — مدرسة طارق بن زياد بالدمام — إعداد **أ. مصطفى الهتلان**.
المعلم يتحدث **بالعربية فقط**: اكتب له بالعربية وبخطوات بسيطة (يعمل غالباً من الجوال/آيباد).

## الروابط
- الموقع (GitHub Pages من فرع main): https://muastafaalhatlan-lang.github.io/fasl-al-abtal/
- اللوحة الصباحية: `morning.html` على نفس الموقع.
- قاعدة البيانات: Supabase — المشروع `ivqxjswamlqwmrkirmqo` (المفتاح المنشور publishable موجود داخل الكود وهذا طبيعي).
  محرر SQL: https://supabase.com/dashboard/project/ivqxjswamlqwmrkirmqo/sql/new
- لا تطلب أبداً كلمة سر المعلم أو مفتاح service_role أو كلمة سر قاعدة البيانات في المحادثة.

## الملفات
- `index.html` — المنصة كاملة (ملف واحد، JavaScript بدون أدوات بناء). كل جديد يُضاف إليه.
- `morning.html` — اللوحة الصباحية (حضور، قرص اختيار طالب، نجوم، إشارة المرور، أذكار الصباح…). حالتها تُحفظ في localStorage وفي Supabase (`docs` col=`mboard`).
- `supabase/setup.sql` — إعداد قاعدة البيانات كاملاً (آمن لإعادة التشغيل). تحديثات لاحقة: `block-students.sql` وغيرها.
- `voice/` — مقاطع صوتية (ElevenLabs): `voice/names` (أسماء بصوت Josh)، `voice/adhkar` (أذكار بصوت George)، `voice/cheer`، إلخ.
- `tools/` — سكربتات Node لتسجيل الأصوات (`voice-names.js`، `voice-roll.js` لحزمة الأسماء الثلاثية الخاصة — تُحفظ **خارج** المستودع لأنها تحوي أسماء الطلاب).
- `demo.html` — نسخة تجريبية قديمة (لا تُعدَّل).
- `.claude/skills/impeccable/` — مهارة التصميم **Impeccable** (من github.com/pbakaus/impeccable، ترخيص Apache-2.0، المصدر في `SOURCE.txt`): استخدمها عند تصميم أو تحسين واجهات المنصة واللوحة (`/impeccable critique|audit|polish|animate…`). لتحديثها: انسخ `.claude/skills/impeccable` من آخر نسخة في المستودع الأصلي.
- `adventure.html` + `adventure-data.js` — لعبة «المهمة الأسطورية – أبطال القراءة» (5 عوالم، قصص وأسئلة فهم). النصوص في `adventure-data.js`، الأصوات بصوت «ريان» `P9Rp4muJO7V4qnTENr43` في `voice/adventure/` (سجّل الناقص بـ `node tools/voice-adventure.js`)، الصور في `img/adventure/` (مرسومة بـ ElevenLabs). البطل واحد: «المحقق ريّان» (`hero-rayan.webp`، كرتون مأخوذ من صورة؛ الصورة الأصلية لا تُرفع للمستودع). القصص مشكولة كاملاً؛ بعد تعديل التشكيل أعد التسجيل بـ `--redo`. بعد أي تسجيل لقصة شغّل `node tools/voice-align.js`: يحدّث `voice/adventure/align.json` (توقيت كل كلمة لتظليلها مع الصوت) ويبلّغ عن الكلمات التي لم تُقرأ كما هي.
- `games/kanz-alqasr.html` — لعبة «كنز القصر العملاق» (Three.js) التي رفعها المعلم كملف لعبة؛ هذه نسختها المعدّلة (3 مستويات سهل/متوسط/صعب، كلمات وجمل مشكولة من لغتي). المحتوى بين `/*<KANZ-DATA>*/`. الأصوات في `voice/kanz/<vkey>.mp3` (ريان للكلمات والحروف، عبودي للتشجيع، سلامة `0pDT8WvJXiBq0hxYB2Cp` للراوي) وتُسجَّل بـ `node tools/voice-kanz.js`. بعد التعديل يستبدل المعلم ملف اللعبة من ✏️ تعديل ← «ملف اللعبة نفسها».

- `sheets/lughati-exam1.html` — اختبار لغتي (نهاية الفصل الأول) كورقة تفاعلية بنفس شكل الورقة الأصلية: الطالب يضغط الخانة ويكتب بإصبعه (لوحة كتابة)، والخط يُقرأ بخدمة Google للتعرف على الخط `inputtools.google.com` (وبديل تقريبي بلا إنترنت). الصوت بصوت الجهاز، والإملاء فقط بصوت «ريان» مع مؤقت (10 ث للأصوات، 20 ث للكلمات). كلمات الإملاء في `EXAM.dict`؛ بعد تغييرها شغّل `node tools/voice-exam.js` ثم `python3 tools/exam-vowel-length.py` (يقصّر الأصوات القصيرة ويطيل الطويلة) ثم `node tools/voice-exam.js` مرة أخرى للتضمين. صفحة تجربة الأصوات: `sheets/exam1-voices.html`. فقرة ٥ (رتب الحروف): البطاقات ثابتة في أماكنها كما في الورقة، والمربعات متلاصقة، والنقر على الحرف في المربع يغيّر شكله (منفصل/أول/وسط/آخر، `formsOf`/`wantForms`)، والإجابة صحيحة بالترتيب والشكل معاً. بعد التسليم تُصحَّح الورقة (`grade()`): ✔ أو ✘ على كل بند، ودرجة كل فقرة وكل سؤال، وبطاقة النتيجة من 40 في الأعلى. يرفعه المعلم من أوراق العمل كملف HTML؛ يرسل `fasl-answer` لكل بند و`fasl-score` من 40 مع `parts` (درجة كل سؤال من الأربعة، تظهر في «📊 الكشف المفصل» وفي Excel؛ أي ورقة ترسل parts:[{t,s,m}] تظهر درجات أجزائها).
- `rivo.html` — لعبة «مغامرة ريفو – لغتي» (منصات وقفز، ملف واحد مستقل: الصور والخط والأصوات مضمّنة base64). 3 مراحل × 5 أسئلة مشكولة، الأسئلة مقروءة: المرحلة 1 «عبودي»، 2 «ريان»، 3 «سلامة». تُضاف للألعاب تلقائياً (`_rivo1` في migrate، الغلاف `img/rivo/card.webp`). ترسل `fasl-score` (الإجابات الصحيحة من 15، والتفاصيل `⏱ mm:ss • ⭐`) وكؤوس `rivo_b/s/g/p`، وتطلب `fasl-board-req` فتعرض لوحة أبطال الفصل من `bestBoard(gid)` (أفضل نتيجة لكل طالب ثم الأسرع). خارج المنصة تحفظ اللوحة على الجهاز. في كل مرحلة قلب مكافأة (`L.bonus`) فوق أعلى منصة يُلتقط بالقفزة الثانية: يعيد قلباً، أو 5 عملات إن كانت القلوب ممتلئة.

- «مرسم الأبطال» في index.html (`vArt`/`artOpen`): استوديو بملء الشاشة بأدوات كبيرة (قلم، شمع، قوس قزح، لامع، سطل تلوين، ملصقات، ممحاة، مرآة، تراجع/إعادة)، صفحات تلوين SVG في `ART_PAGES`، «لوّن الحرف»، مسودة على الجهاز. المعلم يقيّم (`stars`/`stk` على الرسمة في subs)، ويعرضها في المعرض (`_gal_<id>`) أو يجعلها رسمة الأسبوع (`_artWeek`، تظهر في morning.html). إعجاب الزملاء ❤️ سجلات `react` بـ gid `art_<key>`.

## البنية في index.html
- `D` كائن البيانات: مصفوفات (students, menus, games, scores, recs, notifs, sheets, videos, stories, heroes, assign, subs, threads) وخرائط (custom, gstore).
- المزامنة: `flush()` يقارن ويرفع الفروق إلى جدول `docs` (col,id,data)؛ الطلاب في جدول `students`. `poll()` كل 30 ثانية.
- صلاحيات الطالب: يقرأ menus,games,sheets,videos,stories,heroes,assign,custom,scores وسجلاته (sid)، ويكتب scores/subs/threads/gstore/notifs فقط.
- `CX(k)`/`setCX(k,v)` إعدادات داخل `D.custom` (يقرؤها الطلاب). صور الطلاب: `D.custom['_sphoto_'+sid]`.
- `gstore[sid+':...']` بيانات خاصة بالطالب (المشاعر اليومية `:feel:YYYY-MM-DD`، تصنيف التسميع `:grp`…).
- `form(title, fields, onSubmit)` نموذج عام. في `onclick` داخل HTML استخدم `window.form(` وليس `form(`.
- الدوال المعرّفة لاحقاً في الملف تستبدل السابقة بنفس الاسم.
- `heroSVG(name, up, pose)` شخصية البطل (أوضاع POSES متحركة).
- تحديث تلقائي: الصفحة تقارن نصوصها بالنسخة المنشورة وتعيد التحميل عند نشر نسخة أحدث.

## طريقة العمل المعتادة
1. اعمل على فرع جديد، اختبر محلياً: `python3 -m http.server 8765` + Playwright (مثبّت مسبقاً).
2. تحقق من صحة JavaScript: `node -e "...new Function(script)..."` لكل `<script>` داخلي.
3. ارفع الفرع وافتح Pull Request بعنوان ووصف بالعربية، ثم اشرح للمعلم بالعربية ماذا تغيّر وكيف يجربه.
4. المعلم يعمل Merge بنفسه من GitHub. أي تعديل على قاعدة البيانات: جهّز ملف SQL آمناً لإعادة التشغيل وأعطه رابط محرر SQL أعلاه.

## الأصوات
- ElevenLabs: صوت المنصة الافتراضي في `voice/voice.json`؛ الأسماء بصوت Josh `TxGEqnHWrfWFTfGW9XjX`؛ الأذكار بصوت George `JBFqnCBsd6RMkjVDRZzb`. «أخلاقي وعاداتي» بصوت «عبودي» `ExbaioxEQ6CmfDa8ipTU` في `voice/values/` (النصوص في `tools/values-voice.json`، التسجيل بـ `node tools/voice-values.js`). أصوات الحروف بحركاتها بصوت «ريان» في `voice/letters/` (`tools/letters-voice.json`، `node tools/voice-letters.js`).
- قصص الإثراء الجاهزة: `SEED_STORIES` بين `/*<STORY-SEED>*/` في index.html (تُضاف تلقائياً عند فتح المعلم لقسم الإثراء، مع أسئلة فهم `qs` وأنشطة لغوية `acts`؛ العنصر الثالث في السؤال نص منطوق بديل). الرواية بصوت «سلامة» `0pDT8WvJXiBq0hxYB2Cp` في `voice/stories/` وتُسجَّل بـ `node tools/voice-stories.js` (تحقق من النطق بـ scribe_v1). الطالب يقرأ بنفسه، وزر «🔊 اقرأ لي» يشغّل الرواية مع خط تحت الكلمة المقروءة؛ بعد التسجيل شغّل `node tools/voice-stories-align.js` لتحديث `voice/stories/align.json`.
- مفتاح ElevenLabs لا يُكتب في الكود؛ يُضاف كبيانات اعتماد لبيئة الجلسة (يحقنه الوسيط في الطلبات إلى api.elevenlabs.io).

## خصوصية
- أسماء الطلاب الكاملة وأصواتها الخاصة لا تُرفع إلى المستودع العام.
- التصنيفات والملاحظات الخاصة بالمعلم تُحفظ بحيث لا يقرؤها الطلاب الآخرون.
