// واجهة ثنائية اللغة: عربي (الأصل) / English.
// نصوص الأذكار والقرآن والأدعية لا تُترجم أبدًا؛ نترجم فقط نصوص الواجهة المعروضة.
(function () {
  'use strict';
  var lang = 'ar';
  try { var s = JSON.parse(localStorage.getItem('azkar.v1') || '{}'); if (s && s.settings && s.settings.lang === 'en') lang = 'en'; } catch (e) {}
  var EN = lang === 'en';
  window.LANG = lang;

  var P = { 'الفجر': 'Fajr', 'الشروق': 'Sunrise', 'الظهر': 'Dhuhr', 'العصر': 'Asr', 'المغرب': 'Maghrib', 'العشاء': 'Isha' };
  var D = {
    // رمضان
    'لسه': 'Not yet', 'البقرة: ١٨٤': 'Al-Baqarah: 184',
    '🌙 رمضان': '🌙 Ramadan', 'رمضان': 'Ramadan', 'الإمساكية والأدعية والختمة ومتابعة الصيام والقضاء': 'Timetable, duas, khatma, fasting tracker and make-up days',
    '🌙 باقي على رمضان': '🌙 Ramadan begins in', 'باقي على رمضان': 'Ramadan begins in', 'الإمساكية والأدعية': 'Timetable & duas',
    'متابعة الأيام والقضاء': 'Tracker & make-up days', 'باقي على الإفطار': 'Time to iftar', 'باقي على الإمساك': 'Time to imsak',
    'باقي على أذان الفجر': 'Time to Fajr adhan', '🌙 عيد فطر مبارك': '🌙 Eid Mubarak', 'تقبّل الله منا ومنكم. ولا تنسَ زكاة الفطر قبل صلاة العيد.': 'May Allah accept from us and you. Give zakat al-fitr before the Eid prayer.',
    'رمضان عندنا ٣٠ يوم': 'Ramadan is 30 days here', 'بكرة العيد': 'Eid is tomorrow', '🌙 الليلة تحرّي هلال شوال': '🌙 Tonight: Shawwal moon sighting', 'إيه اللي اتعلن عندكم؟': 'What was announced where you are?', 'تقبّل الله منا ومنكم': 'May Allah accept from us and you', 'اختر مدينتك عشان يظهر عدّاد الإفطار والإمساك صح.': 'Choose your city to get a correct iftar and imsak countdown.', '📍 اختر مدينتك': '📍 Choose your city',
    'اختر مدينتك': 'Choose your city', '📅 الإمساكية': '📅 Timetable', '🤲 الأدعية': '🤲 Duas',
    '✅ متابعتي': '✅ My tracker', '📖 الختمة': '📖 Khatma', '🔔 التنبيهات': '🔔 Alerts',
    'إمساكية رمضان': 'Ramadan timetable', 'الإمساك': 'Imsak', 'اليوم': 'Day',
    'التاريخ': 'Date', 'تطبيق أذكار المؤمن': 'Adhkar Al-Mumin app', 'بداية الشهر ونهايته بثبوت رؤية الهلال، والصيام يبدأ من أذان الفجر': 'Dates depend on moon sighting. The fast begins at the Fajr adhan.',
    'المواعيد دي بتوقيت القاهرة. اختر مدينتك عشان تبقى مظبوطة عندك.': 'These times are for Cairo. Choose your city for correct times.', 'الإمساك احتياط قبل الفجر، والصيام نفسه يبدأ من أذان الفجر. المواعيد محسوبة فلكيًا وممكن تفرق دقيقة عن أذان مسجدك.': 'Imsak is a precaution; the fast itself begins at the Fajr adhan. Times are calculated and may differ by a minute from your mosque.', '📤 شارك الإمساكية كصورة': '📤 Share timetable as an image',
    'جارٍ تجهيز الصورة…': 'Preparing the image…', 'ضبط الشهر حسب الرؤية': 'Adjust to the moon sighting', 'أول يوم رمضان': 'First day of Ramadan',
    'عدد أيام الشهر': 'Days in the month', 'الإمساك قبل الفجر بـ': 'Imsak before Fajr by', '✨ ليلة القدر والعشر الأواخر': '✨ Laylat al-Qadr & last ten nights',
    '🌇 عند الإفطار': '🌇 At iftar', '☀ أثناء الصيام': '☀ While fasting', '🕌 قنوت الوتر وبعده': '🕌 Witr qunut and after',
    '🌙 عند رؤية الهلال': '🌙 On sighting the crescent', '🎉 زكاة الفطر والعيد': '🎉 Zakat al-fitr & Eid', 'السابق': 'Previous',
    'التالي': 'Next', '🌙 الصيام': '🌙 Fasting', '🕌 التراويح': '🕌 Taraweeh',
    '📖 ورد القرآن': '📖 Quran portion', '🤲 الصدقة': '🤲 Charity', 'صمت ✓': 'Fasted ✓',
    'أفطرت (قضاء)': 'Missed (make up)', 'تم ✓': 'Done ✓', 'الشهر كله': 'Whole month',
    'صيام': 'Fasts', 'تراويح': 'Taraweeh', 'قرآن': 'Quran',
    'صدقة': 'Charity', 'أيام القضاء': 'Days to make up', 'قضيت يوم ✓': 'Made up a day ✓',
    '+ يوم قديم': '+ older day', '📅 جدول المتابعة هيبدأ مع أول يوم رمضان بإذن الله.': '📅 The tracker starts on the first day of Ramadan, God willing.', 'أي يوم تسجّله «أفطرت» يتضاف هنا لوحده. ولو عليك أيام من قبل كده زوّدها بنفسك، وبعد رمضان دوس «قضيت يوم».': 'Days marked as missed are added here. Add older days yourself, then tap "Made up a day" after Ramadan.',
    'خطة الختمة في رمضان': 'Ramadan khatma plan', 'نفسك تختم كام مرة؟': 'How many times do you want to finish the Quran?', 'بعد كل صلاة': 'After each prayer',
    'النهارده': 'Today', '📖 افتح المصحف': '📖 Open the Quran', 'الصفحات اللي تقراها في التطبيق بتتحسب لوحدها. ولو قريت من مصحف ورق زوّدها من هنا:': 'Pages read in the app count automatically. Add pages read from a paper mushaf here:',
    'محسوبة على مصحف المدينة (٦٠٤ صفحة)': 'Based on the Madina mushaf (604 pages)', 'محسوبة على مصحف الشمرلي (٥٢٢ صفحة)': 'Based on the Shamarly mushaf (522 pages)', 'تقبّل الله، أتممت خطة الختمة 🤲': 'May Allah accept, your khatma plan is complete 🤲',
    'تنبيهات رمضان': 'Ramadan alerts', '🥣 السحور': '🥣 Suhoor', '⏳ الإمساك': '⏳ Imsak',
    '🤲 الدعاء قبل المغرب': '🤲 Dua before Maghrib', '🌇 الإفطار': '🌇 Iftar', '✨ الليالي الوترية': '✨ Odd nights',
    '🌾 زكاة الفطر': '🌾 Zakat al-fitr', '🎉 تكبيرات العيد': '🎉 Eid takbir', 'قبل أذان الفجر بـ٤٥ دقيقة، بنغمة المنبّه': '45 minutes before Fajr, with the alarm tone',
    'قبل المغرب بـ١٠ دقائق': '10 minutes before Maghrib', 'دعاء الإفطار يظهر مع أذان المغرب': 'The iftar dua appears with the Maghrib adhan', 'ليالي ٢١ و٢٣ و٢٥ و٢٧ و٢٩، الساعة ٨:٣٠ مساءً': 'Nights 21, 23, 25, 27, 29 at 8:30 PM',
    'يوم ٢٧ ويوم ٢٩ رمضان، الساعة ١١ صباحًا': '27 and 29 Ramadan at 11 AM', 'ليلة العيد بعد المغرب': 'Eid eve, after Maghrib', 'تنبيهات الإمساك والإفطار مش هتشتغل غير لما تختار مدينتك.': 'Imsak and iftar alerts only work once you choose your city.',
    'التنبيهات بتتجهز لشهرين قدام وتتجدد كل ما تفتح التطبيق، فافتحه مرة على الأقل قبل رمضان بأسبوع.': 'Alerts are prepared two months ahead and renew each time you open the app, so open it at least once in the week before Ramadan.', 'التنبيهات والهاتف مقفل متاحة في تطبيق أندرويد فقط.': 'Alerts while the phone is locked are only available in the Android app.',
    // عام والتبويبات
    'أذكار': 'Adhkar', 'أذكار المؤمن': 'Adhkar Al-Mumin', '📤 مشاركة': '📤 Share', 'مشاركة التطبيق': 'Share the app', 'سياسة الخصوصية': 'Privacy policy', '🤍 شارك التطبيق مع أحبابك، والدال على الخير كفاعله': '🤍 Share the app with your loved ones', 'الرئيسية': 'Home', 'الأذكار': 'Adhkar', 'المصحف': 'Quran', 'المواقيت': 'Prayer times', 'الإعدادات': 'Settings',
    'إعادة': 'Reset', 'تغيير': 'Change', 'إضافة': 'Add', 'حذف': 'Delete', 'إلغاء': 'Cancel', 'إغلاق': 'Close', 'تمام': 'OK', 'بعدين': 'Later',
    'اختيار': 'Choose', 'بحث': 'Search', 'انتقال': 'Go', 'مسح': 'Clear', 'سماح': 'Allow', 'تفعيل': 'Enable', 'استثناء': 'Exempt', 'إيقاف': 'Stop',
    'عدّ': 'Count', 'تم، جزاك الله خيرًا': 'Done, may Allah reward you',
    // الرئيسية
    '🔕 صامت مؤقت': '🔕 Temporary mute', '(الأذان والتذكير)': '(adhan & reminders)', 'رجّع الصوت': 'Unmute',
    '🔕 صوت التطبيق مكتوم · باقي': '🔕 App sound muted · left',
    'الهدف اليومي:': 'Daily goal:', 'تغيير الهدف': 'Change goal', 'تصفير': 'Reset', 'إجمالي اليوم': 'Today total', 'أيام متتالية': 'Day streak',
    'متابعة القراءة': 'Continue reading', 'ختمة جديدة': 'New khatma', '🕌 الصلاة القادمة:': '🕌 Next prayer:', 'المواقيت والقبلة': 'Times & Qibla',
    '🕌 مواقيت الصلاة واتجاه القبلة': '🕌 Prayer times & Qibla direction',
    'التذكير الساعي متوقف': 'Reminders are off', 'جرّب التنبيه': 'Test reminder', 'تحميل': 'Download',
    'نسخة جديدة من التطبيق متاحة': 'A new version is available', 'تحديث': 'Update', '✨ فيه إضافات جديدة نزلت وجاهزة': '✨ New content downloaded and ready', 'افتحها': 'Open', 'افتح الإضافات الجديدة': 'Open new content', 'تثبيت النسخة الجديدة': 'Install new version', 'جارٍ التنزيل…': 'Downloading…', 'جارٍ التثبيت…': 'Installing…', 'أكمل الإعداد': 'Finish setup',
    'لضمان وصول التذكير والهاتف مقفل، أكمل الإعداد (دقيقة واحدة).': 'To get reminders while the phone is locked, finish setup (1 minute).',
    // الأذكار
    '☀ الصباح': '☀ Morning', '☾ المساء': '☾ Evening', '◈ بعد الصلاة': '◈ After prayer', '☽ النوم': '☽ Sleep', '✧ الاستيقاظ': '✧ Waking',
    '✦ أذكار متنوعة': '✦ Various', '🤲 أدعية': '🤲 Duas',
    'أذكار الصباح': 'Morning adhkar', 'أذكار المساء': 'Evening adhkar', 'أذكار بعد الصلاة': 'After-prayer adhkar', 'أذكار النوم': 'Sleep adhkar',
    'أذكار الاستيقاظ': 'Waking adhkar', 'ذكر الله بصيغ متنوعة': 'Various forms of dhikr', 'أدعية مختارة': 'Selected duas',
    'الأذكار حسب الصلاة (آخر صلاة دخل وقتها):': 'Adhkar by prayer (latest prayer that started):', 'الأذكار حسب الصلاة:': 'Adhkar by prayer:',
    '➕ إضافة دعاء أو ذكر': '➕ Add a dua or dhikr', 'يظهر أيضًا في الودجت والفقاعة': 'Also show in widget and bubble',
    'اكتب الدعاء أو الذكر هنا…': 'Write the dua or dhikr here…', '✏️ تعديل': '✏️ Edit', '🗑 حذف': '🗑 Delete',
    '🕋 التلبية «لبيك اللهم لبيك»': '🕋 Talbiyah «Labbayk Allahumma Labbayk»', 'بصوت تلبية الحج والعمرة، مع إشعار': 'Hajj & Umrah talbiyah audio, with a notification',
    'انتهت المدة اللي اخترتها، شغّلها تاني لو حبيت': 'The period you chose has ended; turn it on again if you like', 'تتكرر': 'Repeat',
    'كل نص ساعة': 'Every 30 minutes', 'كل ساعتين': 'Every 2 hours', 'كل ٣ ساعات': 'Every 3 hours', 'كل ٦ ساعات': 'Every 6 hours', 'المدة': 'Duration',
    'دائمًا لحد ما أقفلها': 'Always, until I turn it off', 'يوم واحد': '1 day', '٣ أيام': '3 days', 'أسبوع': '1 week', '١٠ أيام': '10 days', '١٥ يوم': '15 days', 'شهر': '1 month',
    'جرّب التلبية': 'Test talbiyah', '🧰 المزيد': '🧰 More', 'الكل': 'All', 'رجوع': 'Back', '🕋 العمرة والحج': '🕋 Umrah & Hajj', '🔄 عدّاد الأشواط': '🔄 Rounds counter', '✅ صلواتي': '✅ My prayers', '✨ الأسماء الحسنى': '✨ Names of Allah', '🤲 الرقية': '🤲 Ruqyah', '💰 الزكاة': '💰 Zakat',
    'دليل العمرة والحج': 'Umrah & Hajj guide', 'عدّاد الأشواط': 'Rounds counter', 'متابعة الصلوات': 'Prayer tracker', 'أسماء الله الحسنى': 'Names of Allah', 'الرقية الشرعية': 'Ruqyah', 'حاسبة الزكاة': 'Zakat calculator',
    'العمرة': 'Umrah', 'أيام الحج': 'Hajj days', 'الطواف': 'Tawaf', 'السعي': "Sa'i", '↩ رجّع شوط': '↩ Undo round', 'ابدأ من الأول': 'Start over', '🔊 استماع': '🔊 Listen', '⏸ إيقاف': '⏸ Stop', 'تنبيه قبل كل صلاة': 'Alert before each prayer', 'إشعار «أقل من ٥ دقائق تفصل عن موعد صلاة …» للصلوات المفعّلة': 'A «less than 5 minutes until …» notification for enabled prayers', 'كل ٣ دقايق': 'Every 3 minutes', 'كل ٥ دقايق': 'Every 5 minutes', 'كل ١٠ دقايق': 'Every 10 minutes', 'كل ٢٠ دقيقة': 'Every 20 minutes',
    'بصوت تلبية الحج والعمرة زي تذكير الحوقلة والاستغفار، وما بتتقابلش معاهم': 'Hajj & Umrah talbiyah audio, like the hawqala and istighfar reminders, never at the same minute', 'حفظ التعديل': 'Save', 'من إضافتك': 'Added by you',
    'تقبّل الله منا ومنكم 🤲': 'May Allah accept from us and you 🤲', 'حذف هذا الدعاء؟': 'Delete this dua?',
    // المصحف
    'مصحف المدينة': 'Madina Mushaf', 'مصحف الشمرلي': 'Shamarly Mushaf', 'المصحف الشريف': 'The Holy Quran', 'السور': 'Surahs', 'الأجزاء': 'Juz',
    'العلامات': 'Bookmarks', 'المظهر': 'Theme', '→ التالية': '← Next', 'السابقة ←': 'Previous →', '📖 تفسير': '📖 Tafsir', 'علامة': 'Bookmark',
    '🎤 سمّع الصفحة بصوتك': '🎤 Recite this page from memory', '💡 كلمة': '💡 Hint', '👁 اكشف الآية': '👁 Show ayah', '↺ من الأول': '↺ Restart', 'صح': 'Correct', 'غلط': 'Mistake', 'كلمة ناقصة': 'Missed word', 'اضغط الميكروفون وابدأ التلاوة، والآية تظهر بعد ما تقولها': 'Tap the mic and recite; each ayah appears after you say it',
    '☰ الفهرس': '☰ Index', '⌂ الرئيسية': '⌂ Home', '📖 التفسير': '📖 Tafsir', '🔊 استماع': '🔊 Listen', 'بلا إنترنت': 'Offline',
    'اختر الجزء': 'Choose a juz', 'متابعة القراءة والعلامات المرجعية': 'Continue reading & bookmarks',
    'اختر علامة للانتقال إليها أو اضغط مطولاً لتسميتها أو مسحها': 'Tap a bookmark to open it, or long-press to rename or clear it',
    'الفواصل والعلامات الملونة الخمس': 'The five colored bookmarks', 'مظهر القراءة والوضع الليلي': 'Reading theme & night mode',
    'مظهر القراءة': 'Reading theme', 'ألوان مريحة للعين تنطبق على المصحفين': 'Eye-friendly colors for both Mushafs',
    'لا توجد علامات بعد. اضغط 🔖 أثناء القراءة لحفظ الصفحة.': 'No bookmarks yet. Tap 🔖 while reading to save the page.',
    'ابحث بكلمات من الآية…': 'Search words from a verse…', 'لا نتائج': 'No results', 'رقم الصفحة': 'Page number', 'رقم الصفحة (١ – ٦٠٤)': 'Page number (1 – 604)',
    'الورد اليومي': 'Daily wird', 'الحفظ والمراجعة': 'Memorization', 'قراءة التدبر': 'Reflection', 'قيام الليل': 'Night prayer', 'علامة مرجعية ٥': 'Bookmark 5',
    'فارغة، احفظ فيها صفحة من زر 🔖 أثناء القراءة': 'Empty. Save a page here with 🔖 while reading',
    'اسم العلامة': 'Bookmark name', 'حفظ الاسم': 'Save name', 'مسح العلامة': 'Clear bookmark', 'الاسم الأصلي': 'Default name',
    'اختر لون العلامة، أو اضغط مطولاً لتسميتها أو مسحها': 'Choose a bookmark color, or long-press to rename or clear it',
    'جارٍ التحميل…': 'Loading…', 'الآيات': 'Verses', 'لا توجد آيات في هذه الصفحة.': 'No verses on this page.', 'تعذّر تحميل التفسير.': 'Could not load the tafsir.',
    'التفسير الميسر، إعداد نخبة من العلماء، مجمع الملك فهد لطباعة المصحف الشريف.': 'Al-Tafsir al-Muyassar, King Fahd Complex for the Printing of the Holy Quran.',
    '🔊 استمع من هنا': '🔊 Listen from here', '📖 تفسيرها': '📖 Its tafsir', 'من آية': 'From verse', 'البسملة': 'Basmala', 'ابدأ التلاوة من آية': 'Start recitation from a verse',
    'تعذّر التشغيل، تأكد من الإنترنت': 'Could not play. Check your internet', '⬇ تنزيل': '⬇ Download', '✓ محفوظة': '✓ Saved', '✓ السورة محفوظة': '✓ Surah saved',
    '✓ محفوظة · ⬇ تنزيل': '✓ Saved · ⬇ Download', 'تنزيل التلاوة على الموبايل': 'Download recitation to the phone', 'مكان الحفظ:': 'Save to:',
    '📱 جوه التطبيق': '📱 Inside the app', '📂 فولدر على الموبايل': '📂 Phone folder', '📌 الآية الحالية': '📌 Current verse',
    'بتتحفظ جوه التطبيق بس، ومش بتظهر في الملفات، وبتتمسح لو مسحت التطبيق.': 'Saved inside the app only; not visible in Files and removed if you uninstall the app.',
    'حذف التلاوة المحفوظة دي من الهاتف؟': 'Delete this saved recitation from the phone?',
    'الحصري (مرتّل)': 'Al-Husary (murattal)', 'الحصري (مجوّد)': 'Al-Husary (mujawwad)', 'المنشاوي (مرتّل)': 'Al-Minshawi (murattal)', 'المنشاوي (مجوّد)': 'Al-Minshawi (mujawwad)',
    'عبد الباسط (مرتّل)': 'Abdul Basit (murattal)', 'عبد الباسط (مجوّد)': 'Abdul Basit (mujawwad)', 'مصطفى إسماعيل': 'Mustafa Ismail', 'محمود علي البنا': 'Mahmoud Ali Al-Banna',
    '📜 المظهر الأصلي (كريمي الشمرلي)': '📜 Original (Shamarly cream)', 'ألوان المصحف الأصلية': 'Original Mushaf colors',
    '☀️ ورقي دافئ (حماية للعين)': '☀️ Warm paper (eye care)', 'تقليل الأشعة الزرقاء للقراءة الطويلة': 'Less blue light for long reading',
    '🌿 أخضر هادئ': '🌿 Calm green', 'خلفية خضراء لطيفة ومريحة': 'Soft, relaxing green background',
    '💡 نهاري ساطع (عالي التباين)': '💡 Bright day (high contrast)', 'تباين عالٍ للإضاءة النهارية': 'High contrast for daylight',
    '🌙 وضع ليلي مريح (داكن)': '🌙 Comfortable night (dark)', 'خط كريمي على خلفية داكنة للظلام': 'Cream text on a dark background',
    '🖤 وضع ليلي أسود (AMOLED)': '🖤 Black night (AMOLED)', 'توفير أقصى للبطارية في الإضاءة المنخفضة': 'Maximum battery saving in low light',
    'مفعل حالياً ✓': 'Active ✓', 'الألوان على الشاشة فقط، وصفحات المصحف كما هي': 'Colors change on screen only; Mushaf pages stay untouched',
    'الألوان تتغير على الشاشة فقط، وصفحات المصحف نفسها محفوظة كما هي بدون أي تعديل.': 'Colors change on screen only; the Mushaf pages themselves are kept exactly as they are.',
    'نسخة الصفحات': 'Page edition', 'الأخف (نص فقط)': 'Lighter (text only)', 'بالإطار والزخارف': 'With frame & ornaments',
    'تحميل المصحف للقراءة بلا إنترنت': 'Download the Mushaf for offline reading', 'استكمال التحميل': 'Resume download', 'تحميل الآن': 'Download now',
    '✓ المصحف محفوظ في الهاتف': '✓ Mushaf saved on the phone', 'حذف من الهاتف': 'Delete from phone', 'التحميل متاح في تطبيق أندرويد فقط.': 'Download is available in the Android app only.',
    'حذف صفحات المصحف المحفوظة؟': 'Delete the saved Mushaf pages?', 'جارٍ تحميل الصفحة…': 'Loading page…',
    'المس الصفحة مرة لإظهار/إخفاء الأزرار، ومرتين للتكبير، واسحب يمينًا أو يسارًا للتقليب': 'Tap the page to show/hide buttons, double-tap to zoom, swipe to turn pages',
    'تعذّر تحميل الصفحة. تأكد من الاتصال بالإنترنت.': 'Could not load the page. Check your internet connection.', 'إعادة المحاولة': 'Retry', 'فتح في المتصفح': 'Open in browser',
    '✓ بدأ التحميل': '✓ Download started', 'جارٍ تحميل المصحف…': 'Loading the Mushaf…', '📖 متابعة القراءة': '📖 Continue reading',
    // المواقيت
    'مواقيت الصلاة والقبلة': 'Prayer times & Qibla', '📍 استخدم موقعي الحالي': '📍 Use my current location', 'أو اختر مدينتك': 'Or choose your city',
    'حدّد موقعك مرة واحدة لحساب المواقيت واتجاه القبلة. الحساب يتم على الهاتف بلا إنترنت.': 'Set your location once to calculate prayer times and the Qibla. Everything is calculated on the phone, offline.',
    'جارٍ تحديد الموقع…': 'Finding your location…', 'تعذّر تحديد الموقع. اسمح للتطبيق بالوصول للموقع، أو اختر مدينتك من القائمة.': 'Could not get your location. Allow location access, or choose your city from the list.',
    'مواقيت اليوم': "Today's times", 'المنبّه': 'Alarm', 'منبّه': 'Alarm', 'تشغيل منبّه الصلوات': 'Prayer alarms on',
    'يعمل المنبّه والهاتف مقفل لمدة شهرين من آخر فتح للتطبيق، ويتجدد تلقائيًا كلما فتحته.': 'Alarms work while the phone is locked for two months after you last open the app, and renew each time you open it.',
    'اتجاه القبلة': 'Qibla direction', 'ش': 'N', 'ج': 'S', 'ق': 'E', 'غ': 'W', '✓ أنت في اتجاه القبلة': '✓ You are facing the Qibla',
    'ضع الهاتف أفقيًا بعيدًا عن المعادن. إن لم يتحرك السهم فاعتمد على الزاوية المكتوبة أعلاه.': 'Hold the phone flat, away from metal. If the arrow does not move, use the angle written above.',
    'إعدادات الحساب': 'Calculation settings', 'طريقة الحساب': 'Calculation method', 'وقت العصر': 'Asr time', 'الجمهور': 'Standard (Shafi, Maliki, Hanbali)', 'الحنفي': 'Hanafi',
    'الهيئة المصرية العامة للمساحة': 'Egyptian General Authority of Survey', 'أم القرى (مكة المكرمة)': 'Umm al-Qura (Makkah)', 'رابطة العالم الإسلامي': 'Muslim World League',
    'جامعة العلوم الإسلامية بكراتشي': 'University of Islamic Sciences, Karachi', 'دبي': 'Dubai', 'الكويت': 'Kuwait', 'قطر': 'Qatar', 'لجنة رؤية الهلال': 'Moonsighting Committee',
    'أمريكا الشمالية (ISNA)': 'North America (ISNA)', 'تركيا': 'Turkey', 'الخليج (البحرين وعُمان)': 'Gulf (Bahrain & Oman)',
    'ماليزيا وإندونيسيا وسنغافورة': 'Malaysia, Indonesia & Singapore', 'طهران': 'Tehran', 'المملكة المغربية': 'Morocco',
    'أم القرى: العشاء بعد المغرب بساعة ونص، وفي رمضان بساعتين.': 'Umm al-Qura: Isha is 90 minutes after Maghrib, 120 in Ramadan.',
    'الموقع بيتحدث لوحده من الـGPS كل ما تفتح التطبيق.': 'Location updates automatically from GPS each time you open the app.',
    'موقعي الحالي': 'My current location',
    // الإعدادات
    'التذكير بالصلاة على النبي ﷺ': 'Salawat reminder ﷺ', 'تشغيل تذكير الأذكار': 'Dhikr reminders on', 'الاستغفار والحوقلة مع الصلاة على النبي ﷺ': 'Istighfar & hawqala with salawat ﷺ',
    'بالتتابع: صلاة على النبي ﷺ ← «أستغفر الله» ← «لا حول ولا قوة إلا بالله»، وكل ذكر يتكرر مرتين خلال دقيقتين. لو أطفأتها: الصلاة على النبي ﷺ فقط': 'In turn: salawat ﷺ → «Astaghfirullah» → «La hawla wa la quwwata illa billah». If off: salawat ﷺ only',
    'المدة بين كل تنبيه': 'Interval between reminders', 'كل ساعة': 'Every hour', 'من الساعة': 'From', 'إلى الساعة': 'To',
    'لو شغال فيديو أو موسيقى وقت التذكير': 'If a video or music is playing', 'الأذان دائمًا يوقف الفيديو مؤقتًا ويرجع بعده': 'The adhan always pauses the video and resumes after',
    'يوطّي صوت الفيديو بس': 'Just lower the video volume', 'يوقف الفيديو لحظة ويكمل': 'Pause the video briefly', 'إشعار بالذكر بدون صوت': 'Silent notification only',
    'تشغيل الصوت حتى في الوضع الصامت': 'Play sound even in silent mode', 'يُسمع على مستوى صوت المنبّه. أثناء المكالمات وتصوير الفيديو التنبيهات دائمًا صامتة': 'Plays at alarm volume. Alerts always stay silent during calls and video recording',
    'جرّب الصلاة': 'Test salawat', 'جرّب الاستغفار': 'Test istighfar', 'جرّب الحوقلة': 'Test hawqala', 'تنبيه أذكار الصباح والمساء': 'Morning & evening adhkar alerts',
    'تنبيه أذكار الصباح': 'Morning adhkar alert', 'وقت تنبيه الصباح': 'Morning alert time', 'تنبيه أذكار المساء': 'Evening adhkar alert',
    'جرّب نغمة الصباح': 'Test morning tone', 'جرّب نغمة المساء': 'Test evening tone', 'الأذان والتذكيرات': 'Adhan & reminders',
    'صوت الأذان عند كل صلاة': 'Adhan sound at each prayer', 'بصوت الشيخ نصر الدين طوبار، للصلوات المفعّلة في «المواقيت»': 'Voice of Sheikh Nasr El-Din Tobar, for prayers enabled in «Prayer times»',
    'منبّه قبل الفجر': 'Alarm before Fajr', 'بنغمة منبّه الهاتف ليوقظك قبل الأذان': "Uses the phone's alarm tone to wake you before the adhan", 'مقفول': 'Off',
    'تذكير صلاة الضحى': 'Duha prayer reminder', 'بعد الشروق بـ': 'After sunrise by', 'تذكير الجمعة': 'Friday reminder',
    'ليلة الجمعة بعد المغرب بنصف ساعة: الإكثار من الصلاة على النبي ﷺ. ويوم الجمعة ٩ صباحًا: سورة الكهف، وبعد العصر: ساعة الإجابة': 'Thursday night 30 min after Maghrib: abundant salawat ﷺ. Friday 9 AM: Surat Al-Kahf; after Asr: the hour of answered prayer',
    'تعديل التاريخ الهجري': 'Hijri date adjustment', 'بدون تعديل': 'No adjustment', '−٢ يومين': '−2 days', '−١ يوم': '−1 day', '+١ يوم': '+1 day', '+٢ يومين': '+2 days',
    'المناسبات الهجرية': 'Hijri occasions', 'عاشوراء، العشر الأوائل وعرفة، رمضان والعشر الأواخر، العيدين، وست من شوال': 'Ashura, first ten of Dhul-Hijjah & Arafah, Ramadan & last ten nights, both Eids, and six of Shawwal',
    'منبّه السحور في رمضان': 'Suhoor alarm in Ramadan', 'قبل أذان الفجر بـ٤٥ دقيقة': '45 minutes before Fajr', 'تذكير الصيام': 'Fasting reminder',
    'ليلة الاثنين والخميس والأيام البيض، الساعة ٩ مساءً': 'Night before Monday, Thursday and the White Days, at 9 PM',
    'جرّب الأذان': 'Test adhan', 'الوضع': 'Appearance', 'تلقائي حسب الهاتف': 'Follow phone', 'نهاري': 'Light', 'ليلي': 'Dark',
    'طي الذكر بعد إتمامه': 'Fold a dhikr when finished', 'يتقفل لسطر صغير وتنزل للذكر اللي بعده، والمسه يفتح تاني': 'It collapses to one line and moves to the next; tap to open it again',
    'حجم خط الأذكار': 'Adhkar font size', 'صغير': 'Small', 'عادي': 'Normal', 'كبير': 'Large', 'كبير جدًا': 'Extra large',
    'ضمان وصول التذكير والهاتف مقفل': 'Reliable reminders while locked', 'السماح بالإشعارات': 'Allow notifications', 'ليظهر التذكير ويُسمع صوته.': 'So reminders show and sound.',
    'المنبّهات والتذكيرات': 'Alarms & reminders', 'ليأتي التذكير في رأس الساعة تمامًا. فعّل المفتاح ثم ارجع.': 'So reminders arrive exactly on time. Turn the switch on, then come back.',
    'استثناء من توفير البطارية': 'Battery optimization exemption', 'حتى لا يوقف النظام التذكير في الخلفية. اختر «سماح».': 'So the system does not stop reminders in the background. Choose «Allow».',
    'خطوة إضافية حسب نوع هاتفك': 'Extra step for your phone brand', 'فتح إعدادات التشغيل التلقائي': 'Open auto-start settings', 'إعدادات صوت الإشعار': 'Notification sound settings',
    'داخل التطبيق': 'In the app', 'صوت عند إتمام الهدف': 'Sound when goal is reached', 'اهتزاز عند العدّ': 'Vibrate on count',
    'أذكار الودجت والفقاعة': 'Widget & bubble adhkar', 'اختر الأذكار التي تظهر على الشاشة الرئيسية وفي الفقاعة الجانبية:': 'Choose the adhkar shown on the home screen and in the floating bubble:',
    'فقاعة عائمة على جانب الشاشة': 'Floating bubble on screen edge', 'تظهر فوق كل التطبيقات. اسحبها لتحريكها، والمس مطوّلًا لتصغيرها.': 'Shows over all apps. Drag to move, long-press to shrink.',
    'تغيير الذكر': 'Change dhikr', 'كل دقيقة': 'Every minute', 'كل ربع ساعة': 'Every 15 minutes', 'كل ٣٠ ثانية': 'Every 30 seconds', 'كل ٥ دقائق': 'Every 5 minutes',
    'لإضافة الودجت للشاشة الرئيسية:': 'To add the widget to the home screen:', 'المس مطوّلًا مكانًا فارغًا في الشاشة الرئيسية.': 'Long-press an empty spot on the home screen.',
    'اختر «الأدوات» أو «Widgets».': 'Choose «Widgets».', 'ابحث عن «أذكار» واسحبه للشاشة.': 'Find «Adhkar» and drag it to the screen.',
    'المس الذكر في الودجت ليظهر الذكر التالي.': 'Tap the dhikr in the widget to show the next one.', 'مسح بيانات العدّاد': 'Clear counter data',
    '➕ أضف دعاء أو ذكر من عندك': '➕ Add your own dua or dhikr',
    '−2 يومين': '−2 days', '−1 يوم': '−1 day', '+1 يوم': '+1 day', '+2 يومين': '+2 days',
    'عام:': 'General:', 'الإعدادات ← التطبيقات ← أذكار ← البطارية ←': 'Settings → Apps → Adhkar → Battery →', 'غير مقيد / بلا قيود': 'Unrestricted',
    'إن وُجد خيار «التشغيل التلقائي» ففعّله.': 'If there is an «Auto-start» option, turn it on.', 'الصوت يُشغَّل على مستوى': 'Sound plays at the', 'صوت المنبّه': 'alarm volume',
    '؛ إن كان منخفضًا فارفعه. وفي الوضع الصامت أو «عدم الإزعاج» لا يُشغَّل إلا إذا فعّلت «تشغيل الصوت حتى في الوضع الصامت».': '; raise it if it is low. In silent or Do Not Disturb mode it plays only if «Play sound even in silent mode» is on.',
    'نص المصحف برواية حفص عن عاصم من إصدار مجمع الملك فهد لطباعة المصحف الشريف (الخط العثماني، ترقيم مصحف المدينة)، عبر مكتبة quran-text (CC BY 4.0).': 'Quran text (Hafs from Asim) by the King Fahd Complex for the Printing of the Holy Quran (Uthmani script, Madina numbering), via the quran-text library (CC BY 4.0).', 'اللغة': 'Language', 'Language': 'Language'
  };
  var PAT = [
    [/^أُنجز (\d+) من (\d+)$/, 'Done $1 of $2'],
    [/^📖 وِردك اليوم: (\d+) من (\d+) صفحة$/, "📖 Today's wird: $1 of $2 pages"],
    [/^الختمة في مصحف المدينة: قرأت (\d+) من (\d+) صفحة \((\d+)٪\)$/, 'Khatma (Madina Mushaf): $1 of $2 pages ($3%)'],
    [/^الختمة في مصحف الشمرلي: قرأت (\d+) من (\d+) صفحة \((\d+)٪\)$/, 'Khatma (Shamarly Mushaf): $1 of $2 pages ($3%)'],
    [/^إجمالي «(.+)»$/, 'Total «$1»'],
    [/^متابعة القراءة · ص (\d+)$/, 'Continue reading · p. $1'],
    [/^ص (\d+)$/, 'p. $1'],
    [/^مكية · (\d+) آية$/, 'Meccan · $1 verses'], [/^مدنية · (\d+) آية$/, 'Medinan · $1 verses'],
    [/^الصفحة (\d+) · الجزء (\d+)$/, 'Page $1 · Juz $2'],
    [/^(ليلة )?(\d+) رمضان$/, function (m, l, n) { return (l ? 'Night of ' : '') + n + ' Ramadan'; }], [/^🌙 (ليلة )?(\d+) رمضان$/, function (m, l, n) { return '🌙 ' + (l ? 'Night of ' : '') + n + ' Ramadan'; }], [/^(\d+) رمضان · (.+)$/, '$1 Ramadan · $2'],
    [/^رمضان عندنا أوله (.+)؟ عدّل$/, 'Ramadan starts $1 here? Adjust'], [/^يوم واحد$/, '1 day'], [/^يومين$/, '2 days'], [/^(\d+) (?:أيام|يوم)$/, '$1 days'], [/^باقي (?:(\d+) (?:أيام|يوم)|(يومين)|يوم واحد)$/, function (m, n, two) { var k = n || (two ? 2 : 1); return k + (k == 1 ? ' day left' : ' days left'); }],
    [/^صفحة واحدة$/, '1 page'], [/^صفحتين$/, '2 pages'], [/^(\d+) (?:صفحات|صفحة)$/, '$1 pages'],
    [/^يعني (.+?) في اليوم(?:، وباقي (.+)| من أول يوم رمضان)$/, function (m, a, b) { return tx(a) + ' a day' + (b ? ', ' + tx(b) + ' left' : ' from the first day of Ramadan'); }],
    [/^(\d+) من (\d+)$/, '$1 of $2'], [/^(\d+) من (\d+) صفحة \((\d+)٪\)$/, '$1 of $2 pages ($3%)'], [/^قرأت في التطبيق (.+)$/, function (m, a) { return 'Read in the app: ' + tx(a); }],
    [/^الإمساك (\d+:\d+)$/, 'Imsak $1'], [/^الفجر (\d+:\d+)$/, 'Fajr $1'], [/^المغرب (\d+:\d+)$/, 'Maghrib $1'], [/^قبل الفجر بـ(\d+) (?:دقيقة|دقائق)$/, '$1 minutes before Fajr'],
    [/^لسه ما اتأكدش \((\d+) فلكيًا\)$/, 'Not confirmed yet ($1 calculated)'], [/^فلكيًا: (.+)، والتأكيد بثبوت رؤية الهلال$/, 'Calculated: $1, subject to moon sighting'],
    [/^الجزء (\d+)$/, 'Juz $1'], [/^جزء (\d+)$/, 'Juz $1'],
    [/^(\d+)° من الشمال$/, '$1° from north'],
    [/^(\d+:\d+) ص$/, '$1 AM'], [/^(\d+:\d+) م$/, '$1 PM'],
    [/^(\d+) د$/, '$1 min'], [/^(\d+) دقيقة$/, '$1 min'], [/^(\d+) دقائق$/, '$1 min'],
    [/^كل (\d+) (دقيقة|دقائق)$/, 'Every $1 minutes'], [/^تنبيه كل (\d+) دقيقة$/, 'Reminder every $1 minutes'],
    [/^قبلها بـ(\d+) (دقائق|دقيقة)$/, '$1 minutes before'], [/^قبل أذان الفجر بـ(\d+) دقيقة$/, '$1 minutes before Fajr'],
    [/^قبل أذان المغرب بربع ساعة، اليوم: (.+)$/, function (m, t) { return '15 minutes before Maghrib, today: ' + tx(t); }],
    [/^الصلاة القادمة: (.+)$/, function (m, n) { return 'Next prayer: ' + (P[n] || n); }],
    [/^أذكار بعد صلاة (.+)$/, function (m, n) { return 'Adhkar after ' + (P[n] || n); }],
    [/^تلقائي حسب البلد(?: \((.+)\))?$/, function (m, n) { return 'Automatic by country' + (n ? ' (' + (D[n] || n) + ')' : ''); }],
    [/^أتممت (.+)$/, function (m, n) { return 'You completed ' + tx(n); }],
    [/^موقعي \(قرب (.+) · (\d+) كم\)$/, 'My location (near $1 · $2 km)'],
    [/^أدر الهاتف (يمينًا|يسارًا) (\d+)°$/, function (m, d, n) { return 'Turn the phone ' + (d === 'يمينًا' ? 'right' : 'left') + ' ' + n + '°'; }],
    [/^آخر تحديث للمحتوى: (.+) · بينزل لوحده لما يكون فيه نت$/, 'Content last updated: $1 · downloads by itself when online'],
    [/^🎉 نسخة جديدة من التطبيق متاحة \(نسخة (\d+)\)$/, '🎉 A new version is available ($1)'],
    [/^هتقفل لوحدها يوم (.+)$/, 'Turns off by itself on $1'],
    [/^🔕 صوت التطبيق مكتوم (\d+) دقايق$/, '🔕 App sound muted for $1 min'],
    [/^محسوب بتقويم أم القرى \(مكة\)\. لو رؤية الهلال عندك مختلفة عدّله يوم أو يومين\. اليوم: (.+)$/, 'Calculated with the Umm al-Qura calendar (Makkah). If the moon sighting differs where you are, adjust by a day or two. Today: $1'],
    [/^سورة (.+) · آية (\d+)$/, 'Surah $1 · verse $2'],
    [/^جارٍ التنزيل (\d+)\/(\d+)$/, 'Downloading $1/$2'],
    [/^⚠ تعذّر تنزيل (\d+)$/, '⚠ Failed: $1'],
    [/^📄 آيات الصفحة دي \((\d+) آية\)$/, '📄 Verses on this page ($1)'],
    [/^📖 سورة (.+) كاملة \((\d+) آية\)$/, '📖 Whole surah $1 ($2 verses)'],
    [/^📌 الآية الحالية \((\d+)\)$/, '📌 Current verse ($1)'],
    [/^(.+) · بعد التنزيل تشتغل من غير إنترنت$/, function (m, r) { return tx(r) + ' · plays offline after download'; }],
    [/^بتتحفظ في فولدر (Music\/Quran\/\S+)، تقدر تشغّلها من أي برنامج صوت، وتفضل موجودة لو مسحت التطبيق\.$/, 'Saved in $1; play it in any audio app, and it stays if you uninstall the app.']
  ];
  function tx(t) {
    if (!t) return t;
    var k0 = t.replace(/\s+/g, ' ').trim();
    if (D[k0] != null) return D[k0];
    // الأرقام الهندية → أرقام عادية في الإنجليزي
    var k = k0.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
    if (!/[؀-ۿ]/.test(k)) return k === k0 ? null : k;
    if (D[k] != null) return D[k];
    if (P[k]) return P[k];
    for (var i = 0; i < PAT.length; i++) {
      var r = PAT[i][0];
      if (r.test(k)) return k.replace(r, PAT[i][1]);
    }
    return null;
  }
  // عناصر لا تُترجم أبدًا: الأذكار، القرآن، الأدعية، أسماء السور والمدن
  var SKIP = '.t,.ayah,.q-page,.q-line,.qtxt,[data-k],.sh-img,.chips#chips,#cnt,.lbl,.tap,[data-pk],.sh-sheet .ay-t,[data-noi18n]';
  function walk(root) {
    if (!EN || !root) return;
    if (root.nodeType === 3) { one(root); return; }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) { if (n.nodeType === 1) return n.matches && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP; return NodeFilter.FILTER_ACCEPT; }
    });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(one);
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title],optgroup[label]') : [];
    Array.prototype.forEach.call(els, function (e) {
      if (e.closest(SKIP)) return;
      ['placeholder', 'aria-label', 'title', 'label'].forEach(function (a) { var v = e.getAttribute(a); if (v && /[؀-ۿ]/.test(v)) { var t = a === 'label' && COUNTRY_EN[v] ? COUNTRY_EN[v] : tx(v); if (t != null) e.setAttribute(a, t); } });
    });
  }
  function one(n) {
    var v = n.nodeValue;
    if (!v || !/[؀-ۿ]/.test(v)) return;
    var p = n.parentElement; if (p && p.closest && p.closest(SKIP)) return;
    var t = tx(v);
    if (t != null) { var lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0]; n.nodeValue = lead + t + tail; }
  }
  var COUNTRY_EN = { 'مصر': 'Egypt', 'السعودية': 'Saudi Arabia', 'الإمارات': 'UAE', 'قطر': 'Qatar', 'الكويت': 'Kuwait', 'البحرين': 'Bahrain', 'عُمان': 'Oman', 'اليمن': 'Yemen', 'العراق': 'Iraq', 'الأردن': 'Jordan', 'فلسطين': 'Palestine', 'لبنان': 'Lebanon', 'سوريا': 'Syria', 'السودان': 'Sudan', 'ليبيا': 'Libya', 'تونس': 'Tunisia', 'الجزائر': 'Algeria', 'المغرب': 'Morocco', 'موريتانيا': 'Mauritania', 'الصومال': 'Somalia', 'جيبوتي': 'Djibouti', 'تركيا': 'Turkey', 'باكستان': 'Pakistan', 'الهند': 'India', 'بنجلاديش': 'Bangladesh', 'إندونيسيا': 'Indonesia', 'ماليزيا': 'Malaysia', 'سنغافورة': 'Singapore', 'إيران': 'Iran', 'بريطانيا': 'UK', 'فرنسا': 'France', 'ألمانيا': 'Germany', 'هولندا': 'Netherlands', 'بلجيكا': 'Belgium', 'إيطاليا': 'Italy', 'إسبانيا': 'Spain', 'النمسا': 'Austria', 'السويد': 'Sweden', 'اليونان': 'Greece', 'روسيا': 'Russia', 'أمريكا': 'USA', 'كندا': 'Canada', 'أستراليا': 'Australia' };

  window.I18N = {
    en: EN,
    t: function (ar) { return EN ? (tx(ar) || ar) : ar; },
    digits: function (s) { return EN ? String(s) : String(s).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); },
    apply: walk
  };
  if (!EN) return;
  document.documentElement.setAttribute('lang', 'en');
  document.documentElement.setAttribute('dir', 'ltr');
  var css = document.createElement('style');
  css.textContent = '.t,.ayah,.meta,.q-page,.q-line,.lbl,#chips,.z,textarea,.sh-sheet [data-pk]{direction:rtl}.t,.meta{text-align:right}button,select,input,nav,.sub,.card{font-family:Tajawal,system-ui,sans-serif}';
  (document.head || document.documentElement).appendChild(css);
  var busy = false;
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      if (busy) return; busy = true;
      try { ms.forEach(function (m) { if (m.type === 'characterData') one(m.target); else Array.prototype.forEach.call(m.addedNodes, walk); }); } finally { busy = false; }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
