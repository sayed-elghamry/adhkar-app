package com.adhkar.salawat.reminder;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import java.util.Map;

/**
 * كل إشعار له وقت انتهاء (أذكار الصباح للظهر، الأذان للصلاة التالية...) ويختفي لوحده بعده.
 * الأساس setTimeoutAfter من النظام، ومعاه سجل بالمواعيد نراجعه مع كل منبّه وعند فتح التطبيق،
 * لأن المهلة لا تعمل قبل أندرويد ٨ ولا على إشعار الخدمة الأمامية.
 */
public final class Expiry {
    static final long FALLBACK = 3 * 3600_000L;
    private static final String PREFS = "notif_expiry";
    private static final String ACTION = "com.adhkar.salawat.action.EXPIRE";
    private static final int REQ = 7601;

    private Expiry() {}

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    /** يسجّل موعد انتهاء الإشعار من غير ما يحط مهلة عليه (لإشعار الصوت الشغّال). */
    static void record(Context c, int id, long until) {
        prefs(c).edit().putLong(String.valueOf(id), until).apply();
        schedule(c);
    }

    static void apply(Context c, NotificationCompat.Builder b, int id, long until) {
        b.setTimeoutAfter(Math.max(1000L, until - System.currentTimeMillis()));
        record(c, id, until);
    }

    /** يشيل أي إشعار خرج وقته، ويجدول المراجعة التالية. */
    static void sweep(Context c) {
        long now = System.currentTimeMillis();
        SharedPreferences.Editor e = prefs(c).edit();
        for (Map.Entry<String, ?> x : prefs(c).getAll().entrySet()) {
            if ((Long) x.getValue() > now) continue;
            NotificationManagerCompat.from(c).cancel(Integer.parseInt(x.getKey()));
            e.remove(x.getKey());
        }
        e.apply();
        schedule(c);
    }

    private static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long next = Long.MAX_VALUE;
        for (Object v : prefs(c).getAll().values()) next = Math.min(next, (Long) v);
        PendingIntent p = PendingIntent.getBroadcast(c, REQ, new Intent(c, Receiver.class).setAction(ACTION),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (next == Long.MAX_VALUE) { am.cancel(p); return; }
        // من غير إيقاظ الهاتف: الإشعار مش باين والشاشة مقفولة، فلا داعي لاستهلاك البطارية
        am.setWindow(AlarmManager.RTC, next, 10 * 60_000L, p);
    }

    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            if (ACTION.equals(i.getAction())) sweep(c);
        }
    }
}
