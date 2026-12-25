package com.adhkar.salawat.reminder;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.adhkar.salawat.MainActivity;
import com.adhkar.salawat.R;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * منبّه الصلوات: الواجهة تحسب مواقيت ~٦٠ يومًا (مكتبة adhan) وترسلها هنا،
 * وهنا نجدول أقرب موعد فقط، وعند وصوله نُظهر الإشعار ونجدول التالي.
 */
public final class PrayerScheduler {
    static final String PREFS = "prayer_alarms";
    static final String ACTION = "com.adhkar.salawat.action.PRAYER";
    static final String CHANNEL = "prayer_times_v1";
    private static final int REQ = 7101;
    private static final int NOTIF = 7102;

    private PrayerScheduler() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** times: [{t: epochMillis, name: "الفجر"}...] */
    public static void save(Context c, boolean enabled, JSONArray times) {
        prefs(c).edit().putBoolean("enabled", enabled).putString("times", times == null ? "[]" : times.toString()).apply();
        reschedule(c);
    }

    public static boolean enabled(Context c) { return prefs(c).getBoolean("enabled", false); }

    private static JSONObject nextEntry(Context c, long after) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("times", "[]"));
            JSONObject best = null;
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                long t = o.getLong("t");
                if (t > after && (best == null || t < best.getLong("t"))) best = o;
            }
            return best;
        } catch (Exception e) { return null; }
    }

    public static int remaining(Context c) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("times", "[]"));
            long now = System.currentTimeMillis();
            int n = 0;
            for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).getLong("t") > now) n++;
            return n;
        } catch (Exception e) { return 0; }
    }

    private static PendingIntent pi(Context c) {
        Intent i = new Intent(c, Receiver.class).setAction(ACTION);
        return PendingIntent.getBroadcast(c, REQ, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static long reschedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return 0;
        PendingIntent p = pi(c);
        am.cancel(p);
        if (!enabled(c)) return 0;
        JSONObject n = nextEntry(c, System.currentTimeMillis() + 2000);
        if (n == null) return 0;
        try {
            long t = n.getLong("t");
            prefs(c).edit().putString("pending", n.toString()).apply();
            if (ReminderScheduler.canScheduleExact(c)) {
                // منبّه من نوع «ساعة منبّه»: أعلى أولوية، لا يؤجله توفير البطارية ولا أنظمة مثل ColorOS
                PendingIntent show = PendingIntent.getActivity(c, 7104, new Intent(c, MainActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra(MainActivity.EXTRA_OPEN, "times"),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, show), p); }
                catch (Exception e) { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
            }
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
            return t;
        } catch (Exception e) { return 0; }
    }

    static void ensureChannel(Context c) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "مواقيت الصلاة", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("تنبيه عند دخول وقت كل صلاة");
        ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
            new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
        ch.enableVibration(true);
        ch.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(ch);
    }

    static final String TALBIYAH = "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ";
    static void showTalbiyah(Context c, boolean force) {
        // تختفي مع موعد التلبية التالي، وبحد أقصى ساعة
        long until = System.currentTimeMillis() + Math.min(60, ReminderScheduler.prefs(c).getInt("tlbStep", 60)) * 60_000L;
        PlaybackService.start(c, ReminderScheduler.K_TALBIYAH, 7204, "لبيك اللهم لبيك 🕋", TALBIYAH, "", until, force);
    }

    static void showAdhkar(Context c, boolean morning, long until, boolean force) {
        PlaybackService.start(c, morning ? ReminderScheduler.K_MORNING : ReminderScheduler.K_EVENING, morning ? 7201 : 7202,
            morning ? "أذكار الصباح ☀" : "أذكار المساء ☾",
            morning ? "أصبحنا وأصبح الملك لله، المس هنا لقراءة أذكار الصباح" : "أمسينا وأمسى الملك لله، المس هنا لقراءة أذكار المساء",
            morning ? "morning" : "evening", until, force);
    }

    static final String CH_GENERAL = "general_reminders_v1";

    /** تذكير عام (الضحى، الجمعة، الصيام) بصوت الإشعار الافتراضي. */
    static void showNote(Context c, int id, String title, String text, String open, long until) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(CH_GENERAL) == null) {
                NotificationChannel ch = new NotificationChannel(CH_GENERAL, "تذكيرات الضحى والجمعة والصيام", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                ch.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
                nm.createNotificationChannel(ch);
            }
        }
        Intent oi = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (open != null && !open.isEmpty()) oi.putExtra(MainActivity.EXTRA_OPEN, open);
        PendingIntent content = PendingIntent.getActivity(c, 7500 + (id & 0xff), oi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_GENERAL)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(content);
        if (SoundPlayer.recording(c)) b.setSilent(true);
        Expiry.apply(c, b, id, until);
        try { NotificationManagerCompat.from(c).notify(id, b.build()); } catch (SecurityException ignored) {}
    }

    /** منبّه قبل الفجر: بنغمة المنبّه في الهاتف (قناة المواقيت). */
    static void showWake(Context c, String title, String text, long until) {
        ensureChannel(c);
        PendingIntent content = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(content);
        if (SoundPlayer.recording(c)) b.setSilent(true);
        Expiry.apply(c, b, 7103, until);
        try { NotificationManagerCompat.from(c).notify(7103, b.build()); } catch (SecurityException ignored) {}
    }

    /** silent: المستخدم مختار الصلاة دي «صامت» → إشعار بس من غير صوت الأذان */
    static void show(Context c, String name, String text0, String voice, boolean silent, long until) {
        final String text = text0 == null || text0.isEmpty() ? "حيّ على الصلاة، حيّ على الفلاح" : text0;
        if (!silent && prefs(c).getBoolean("adhan", true)) {
            AdhanVoices.setNext(c, voice);
            PlaybackService.start(c, ReminderScheduler.K_ADHAN, NOTIF, "حان الآن موعد صلاة " + name, text, "", until, false);
            return;
        }
        ensureChannel(c);
        PendingIntent content = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle("حان الآن موعد صلاة " + name)
            .setContentText(text)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(content);
        // «صامت» للصلاة دي: الإشعار من غير نغمة
        if (silent || SoundPlayer.recording(c)) b.setSilent(true);
        Expiry.apply(c, b, NOTIF, until);
        try { NotificationManagerCompat.from(c).notify(NOTIF, b.build()); } catch (SecurityException ignored) {}
    }

    static void showLate(Context c, String name, long t, long until) {
        ensureChannel(c);
        java.util.Calendar k = java.util.Calendar.getInstance(); k.setTimeInMillis(t);
        int h = k.get(java.util.Calendar.HOUR); if (h == 0) h = 12;
        String at = h + ":" + String.format(java.util.Locale.US, "%02d", k.get(java.util.Calendar.MINUTE));
        PendingIntent content = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle("دخل وقت صلاة " + name + " (" + at + ")")
            .setContentText("تأخر التنبيه بسبب توفير البطارية في الهاتف")
            .setSilent(true)
            .setAutoCancel(true)
            .setContentIntent(content);
        Expiry.apply(c, b, NOTIF, until);
        try { NotificationManagerCompat.from(c).notify(NOTIF, b.build()); } catch (SecurityException ignored) {}
    }

    public static class Receiver extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent intent) {
            if (!ACTION.equals(intent.getAction())) return;
            try {
                Expiry.sweep(c);
                JSONObject p = new JSONObject(prefs(c).getString("pending", "{}"));
                long now = System.currentTimeMillis(), due = p.optLong("t", 0), late = now - due;
                // x: وقت انتهاء الإشعار تحسبه الواجهة مع المواقيت (غير موجود في مواعيد حفظتها نسخة أقدم)
                long until = p.optLong("x", due + Expiry.FALLBACK);
                reschedule(c);
                String kind = p.optString("kind", ""), name = p.optString("name", ""), text = p.optString("text", "");
                if (!enabled(c) || until <= now) return;   // التنبيه اتأخر لحد ما وقته خرج
                if (late >= 20 * 60_000L) {
                    // تأخر النظام في التنبيه: إشعار بدون صوت بدل ما يضيع
                    if (late < 3 * 3600_000L && kind.isEmpty()) showLate(c, name, due, until);
                } else if ("morning".equals(kind) || "evening".equals(kind)) {
                    showAdhkar(c, "morning".equals(kind), until, false);
                } else if ("talbiyah".equals(kind)) {
                    showTalbiyah(c, false);
                } else if ("prefajr".equals(kind)) {
                    showWake(c, name, text, until);
                } else if ("note".equals(kind)) {
                    showNote(c, 7500 + p.optInt("id", 0), name, text, p.optString("open", ""), until);
                } else {
                    show(c, name, text, p.optString("voice", ""), p.optBoolean("silent", false), until);
                }
            } catch (Exception ignored) {
                reschedule(c);
            }
        }
    }
}
