package com.adhkar.salawat.reminder;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.adhkar.salawat.MainActivity;
import com.adhkar.salawat.R;

import java.util.function.Supplier;

/**
 * يشغّل الأصوات الطويلة (الأذان، نغمتا الصباح والمساء) كخدمة أمامية حتى لا يقطعها النظام،
 * مع زر «إيقاف» في الإشعار. عند الانتهاء يبقى الإشعار ظاهرًا.
 */
public class PlaybackService extends Service {
    static final String ACTION_PLAY = "com.adhkar.salawat.action.PLAY";
    static final String ACTION_STOP = "com.adhkar.salawat.action.STOP_PLAY";

    private int notifId = 7401;
    /** الإشعار اللي يفضل بعد ما الصوت يخلص (من غير زر الإيقاف). */
    private Supplier<Notification> last;
    private int gen;          // رقم التشغيل الحالي: نهاية صوت قديم ما تقفلش الجديد
    private long startedAt;
    private final Handler h = new Handler(Looper.getMainLooper());

    /** يبدأ التشغيل؛ إن منع النظام الخدمة الأمامية يُظهر الإشعار ويشغّل الصوت مباشرة. */
    public static void start(Context c, int kind, int notifId, String title, String text, String open, long until, boolean force) {
        Intent i = new Intent(c, PlaybackService.class).setAction(ACTION_PLAY)
            .putExtra("kind", kind).putExtra("id", notifId).putExtra("title", title)
            .putExtra("text", text).putExtra("open", open).putExtra("until", until).putExtra("force", force);
        try {
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception e) {
            try { NotificationManagerCompat.from(c).notify(notifId, make(c, kind, notifId, title, text, open, until, force, kind == ReminderScheduler.K_ADHAN)); } catch (SecurityException ignored) {}
            SoundPlayer.play(c, kind, force, AdhanActivity::closeAll);
        }
    }

    private static Notification make(Context c, int kind, int id, String title, String text, String open, long until, boolean force, boolean playing) {
        boolean rec = !force && SoundPlayer.recording(c);
        NotificationCompat.Builder b = kind == ReminderScheduler.K_ADHAN ? buildAdhan(c, title, text, playing, rec) : build(c, title, text, open, playing);
        if (rec) b.setSilent(true);
        // المهلة على الإشعار النهائي فقط: انتهاؤها على إشعار فيه زر الإيقاف كان هيوقف أي صوت شغال
        if (playing) Expiry.record(c, id, until);
        else { b.setOnlyAlertOnce(true); Expiry.apply(c, b, id, until); }
        return b.build();
    }

    private static NotificationCompat.Builder build(Context c, String title, String text, String open, boolean playing) {
        ReminderScheduler.ensureChannel(c);
        Intent oi = new Intent(c, MainActivity.class)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (open != null && !open.isEmpty()) oi.putExtra(MainActivity.EXTRA_OPEN, open);
        PendingIntent content = PendingIntent.getActivity(c, 7402 + (open == null ? 0 : open.hashCode() & 0xff), oi,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, ReminderScheduler.CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle(title)
            .setContentText(text)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(content);
        if (playing) {
            PendingIntent stop = PendingIntent.getService(c, 7403,
                new Intent(c, PlaybackService.class).setAction(ACTION_STOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(0, "إيقاف الصوت", stop).setDeleteIntent(stop);
        }
        return b;
    }

    /** إشعار الأذان: صورة مسجد، وشاشة كاملة تظهر حتى والهاتف مقفول، وزر جرس لإيقاف الصوت. */
    private static NotificationCompat.Builder buildAdhan(Context c, String title, String text, boolean playing, boolean recording) {
        ReminderScheduler.ensureChannel(c);
        android.graphics.Bitmap pic = null;
        try {
            android.graphics.drawable.Drawable d = androidx.core.content.ContextCompat.getDrawable(c, R.drawable.mosque);
            if (d != null) {
                pic = android.graphics.Bitmap.createBitmap(720, 440, android.graphics.Bitmap.Config.ARGB_8888);
                android.graphics.Canvas cv = new android.graphics.Canvas(pic);
                d.setBounds(0, 0, 720, 440); d.draw(cv);
            }
        } catch (Exception ignored) {}
        Intent ai = new Intent(c, AdhanActivity.class).putExtra("title", title)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent screen = PendingIntent.getActivity(c, 7404, ai, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, ReminderScheduler.CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_reminder)
            .setContentTitle("🕌 " + title)
            .setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setAutoCancel(true)
            .setContentIntent(screen);
        if (pic != null) b.setLargeIcon(pic).setStyle(new NotificationCompat.BigPictureStyle().bigPicture(pic).bigLargeIcon((android.graphics.Bitmap) null).setSummaryText(text));
        if (playing) {
            // شاشة الأذان الكاملة ما تطلعش فوق الكاميرا وقت التصوير
            if (!Mute.on(c) && !recording) b.setFullScreenIntent(screen, true);
            PendingIntent stop = PendingIntent.getService(c, 7403,
                new Intent(c, PlaybackService.class).setAction(ACTION_STOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(0, "🔕 إيقاف صوت الأذان", stop).setDeleteIntent(stop);
        }
        return b;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || ACTION_STOP.equals(intent.getAction())) {
            SoundPlayer.stop();
            finish(gen);
            return START_NOT_STICKY;
        }
        final int kind = intent.getIntExtra("kind", ReminderScheduler.K_SALAWAT), id = intent.getIntExtra("id", 7401);
        final String title = intent.getStringExtra("title"), text = intent.getStringExtra("text"), open = intent.getStringExtra("open");
        final long until = intent.getLongExtra("until", System.currentTimeMillis() + Expiry.FALLBACK);
        final boolean force = intent.getBooleanExtra("force", false);
        // الأذان شغال: ما نلمسوش، ونعرض التذكير التاني كإشعار صامت بس
        if (kind != ReminderScheduler.K_ADHAN && SoundPlayer.adhanPlaying()) {
            int id2 = id == notifId ? id + 50 : id;
            try { NotificationManagerCompat.from(this).notify(id2, make(this, kind, id2, title, text, open, until, force, false)); } catch (SecurityException ignored) {}
            return START_NOT_STICKY;
        }
        if (id != notifId) settle();   // صوت تاني لسه شغال: إشعاره يفضل ظاهر
        final int g = ++gen;
        notifId = id;
        startedAt = SystemClock.elapsedRealtime();
        last = () -> make(this, kind, id, title, text, open, until, force, false);
        Notification n = make(this, kind, id, title, text, open, until, force, true);
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(id, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(id, n);
        } catch (Exception e) {
            try { NotificationManagerCompat.from(this).notify(id, last.get()); } catch (SecurityException ignored) {}
        }
        SoundPlayer.play(this, kind, force, () -> finish(g));
        return START_NOT_STICKY;
    }

    /** يفصل الإشعار عن الخدمة ويبدّله بنسخة بدون زر الإيقاف. */
    private void settle() {
        if (last == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_DETACH); else stopForeground(false);
            NotificationManagerCompat.from(this).notify(notifId, last.get());
        } catch (Exception ignored) {}
        last = null;
    }

    private void finish(int g) {
        if (g != gen) return;
        // النظام يعرض إشعار الخدمة بعد لحظة؛ لو الصوت ما اشتغلش أصلاً (وضع صامت) وبدّلناه فورًا،
        // إشعار الخدمة ييجي بعده ويفضل معلّق بزر «إيقاف الصوت»
        long wait = 1500 - (SystemClock.elapsedRealtime() - startedAt);
        if (last != null && wait > 0) { h.postDelayed(() -> finish(g), wait); return; }
        gen++;
        AdhanActivity.closeAll();
        settle();
        stopSelf();
    }

    @Override
    public void onDestroy() { SoundPlayer.stop(); super.onDestroy(); }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
