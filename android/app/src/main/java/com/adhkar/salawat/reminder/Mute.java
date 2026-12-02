package com.adhkar.salawat.reminder;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.service.quicksettings.TileService;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.adhkar.salawat.R;

/** «صامت مؤقت»: يكتم كل أصوات التطبيق (الأذان والتذكير) لعدد دقائق ثم يرجع لوحده. */
public class Mute extends BroadcastReceiver {
    static final String ACTION_ON = "com.adhkar.salawat.action.MUTE_ON";
    static final String ACTION_OFF = "com.adhkar.salawat.action.MUTE_OFF";
    static final int NOTIF = 7460;

    public static long until(Context c) { return ReminderScheduler.prefs(c).getLong("muteUntil", 0L); }
    public static boolean on(Context c) { return System.currentTimeMillis() < until(c); }
    public static int minutes(Context c) { return Math.max(1, Math.min(30, ReminderScheduler.prefs(c).getInt("muteMin", 5))); }

    public static void start(Context c, int min) {
        if (min <= 0) min = minutes(c);
        long u = System.currentTimeMillis() + min * 60_000L;
        ReminderScheduler.prefs(c).edit().putLong("muteUntil", u).putInt("muteMin", min).apply();
        SoundPlayer.stop();
        AdhanActivity.closeAll();
        try {
            PendingIntent off = PendingIntent.getBroadcast(c, 7461, new Intent(c, Mute.class).setAction(ACTION_OFF),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, ReminderScheduler.CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_reminder)
                .setContentTitle("🔕 صوت التطبيق مكتوم " + min + " دقايق")
                .setContentText("الأذان والتذكير هيرجعوا لوحدهم بعد المدة دي")
                .setSilent(true).setOngoing(true).setOnlyAlertOnce(true)
                .setUsesChronometer(true).setWhen(u)
                .setTimeoutAfter(min * 60_000L)
                .addAction(0, "رجّع الصوت دلوقتي", off);
            if (Build.VERSION.SDK_INT >= 24) b.setChronometerCountDown(true);
            NotificationManagerCompat.from(c).notify(NOTIF, b.build());
        } catch (SecurityException ignored) {}
        refreshTile(c);
    }

    public static void stop(Context c) {
        ReminderScheduler.prefs(c).edit().putLong("muteUntil", 0L).apply();
        NotificationManagerCompat.from(c).cancel(NOTIF);
        refreshTile(c);
    }

    static void refreshTile(Context c) {
        if (Build.VERSION.SDK_INT >= 24) try { TileService.requestListeningState(c, new ComponentName(c, MuteTile.class)); } catch (Exception ignored) {}
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (ACTION_OFF.equals(i.getAction())) stop(c);
        else if (ACTION_ON.equals(i.getAction())) start(c, i.getIntExtra("min", 0));
    }
}
