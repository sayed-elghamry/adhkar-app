package com.adhkar.salawat.reminder;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.adhkar.salawat.MainActivity;
import java.util.Calendar;

/**
 * التلبية «لبيك اللهم لبيك»: تذكير مستقل بالدقائق (مثلًا كل ٣ د في رحلة العمرة)،
 * بين ساعتين، لمدة محددة، ولا يتقابل مع دقائق تذكير الصلاة على النبي والاستغفار والحوقلة.
 */
public final class TalbiyahScheduler {
    static final String ACTION = "com.adhkar.salawat.action.TALBIYAH";
    private static final int REQ = 7301;
    private TalbiyahScheduler() {}

    static SharedPreferences prefs(Context c) { return ReminderScheduler.prefs(c); }

    public static void save(Context c, boolean on, int step, int from, int to, long until) {
        prefs(c).edit().putBoolean("tlbOn", on).putInt("tlbStep", Math.max(3, Math.min(360, step)))
            .putInt("tlbFrom", Math.max(0, Math.min(23, from))).putInt("tlbTo", Math.max(0, Math.min(23, to)))
            .putLong("tlbUntil", until).apply();
        reschedule(c);
    }

    static boolean on(Context c) {
        long u = prefs(c).getLong("tlbUntil", 0L);
        return prefs(c).getBoolean("tlbOn", false) && (u == 0L || u > System.currentTimeMillis());
    }

    /** دقيقة فيها تذكير من الأذكار الأخرى (هي والدقيقة اللي بعدها). */
    static boolean busy(Context c, int h, int dm) {
        if (!ReminderScheduler.isEnabled(c)) return false;
        int from = ReminderScheduler.fromHour(c), to = ReminderScheduler.toHour(c);
        if (!ReminderScheduler.inWindow(h, from, to)) return false;
        int st = ReminderScheduler.clampStep(ReminderScheduler.step(c));
        int r = dm % st;
        return r < 2 || r == st - 1;   // نسيب دقيقة قبلها وبعدها فاضية
    }

    static long computeNext(Context c, long now) {
        int step = prefs(c).getInt("tlbStep", 60), from = prefs(c).getInt("tlbFrom", 8), to = prefs(c).getInt("tlbTo", 22);
        long until = prefs(c).getLong("tlbUntil", 0L);
        Calendar m = Calendar.getInstance();
        m.setTimeInMillis(now + 30_000L);
        m.set(Calendar.SECOND, 0); m.set(Calendar.MILLISECOND, 0); m.add(Calendar.MINUTE, 1);
        boolean pending = false;
        for (int i = 0; i < 49 * 60; i++) {
            int h = m.get(Calendar.HOUR_OF_DAY), dm = h * 60 + m.get(Calendar.MINUTE);
            long t = m.getTimeInMillis();
            if (until != 0L && t >= until) return 0L;
            boolean inWin = from <= to ? (h >= from && h <= to) : (h >= from || h <= to);
            if (inWin) {
                int off = ((dm - from * 60) % step + step) % step;
                if (off == 0) pending = true;   // موعد التلبية
                // لو الدقيقة دي فيها ذكر تاني نأخرها لأول دقيقة فاضية
                if (pending && !busy(c, h, dm)) return t;
            } else pending = false;
            m.add(Calendar.MINUTE, 1);
        }
        return 0L;
    }

    private static PendingIntent pi(Context c) {
        return PendingIntent.getBroadcast(c, REQ, new Intent(c, Receiver.class).setAction(ACTION),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static long reschedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return 0L;
        PendingIntent p = pi(c);
        am.cancel(p);
        if (!on(c)) { prefs(c).edit().putLong("tlbNext", 0L).apply(); return 0L; }
        long at = computeNext(c, System.currentTimeMillis());
        prefs(c).edit().putLong("tlbNext", at).apply();
        if (at == 0L) return 0L;
        int step = prefs(c).getInt("tlbStep", 60);
        if (ReminderScheduler.canScheduleExact(c)) {
            if (step < 10) {
                // كل دقايق قليلة: منبّه «ساعة» لأن النظام يأخّر المنبّهات العادية المتقاربة
                PendingIntent show = PendingIntent.getActivity(c, 7302, new Intent(c, MainActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP),
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                try { am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), p); }
                catch (Exception e) { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p); }
            } else am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        } else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
        return at;
    }

    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            if (!ACTION.equals(i.getAction())) return;
            long due = prefs(c).getLong("tlbNext", 0L);
            boolean ok = on(c) && due != 0L && System.currentTimeMillis() - due < 2 * 60_000L;
            Expiry.sweep(c);
            reschedule(c);
            if (ok) PrayerScheduler.showTalbiyah(c, false);
        }
    }
}
