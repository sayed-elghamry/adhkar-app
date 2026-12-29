package com.adhkar.salawat.reminder;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * تنزيل نسخة التطبيق الجديدة وتثبيتها من جوه التطبيق (الـAPK المباشر فقط، مش نسخة جوجل بلاي).
 * أندرويد نفسه بيرفض أي ملف مش موقّع بنفس مفتاح التطبيق.
 */
public final class ApkUpdater {
    private static volatile String state = "idle"; // idle / down / install / error
    private static volatile int pct;

    private ApkUpdater() {}

    static String state() { return state; }
    static int pct() { return pct; }

    static synchronized void start(Context ctx, String tag) {
        if ("down".equals(state)) return;
        if (!tag.matches("build-\\d+")) { state = "error"; return; }
        final Context c = ctx.getApplicationContext();
        state = "down"; pct = 0;
        new Thread(() -> {
            try { run(c, "https://github.com/sayed-elghamry/adhkar-app/releases/download/" + tag + "/adhkar.apk"); }
            catch (Exception e) { state = "error"; }
        }, "apk-update").start();
    }

    private static void run(Context c, String url) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo old : pi.getMySessions()) {
            try { pi.abandonSession(old.getSessionId()); } catch (RuntimeException ignored) {}
        }
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(c.getPackageName());
        // أندرويد ١٢ فأحدث: من غير سؤال لما النظام يسمح، وإلا بيظهر سؤال التثبيت العادي
        if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
            try {
                con.setConnectTimeout(15000);
                con.setReadTimeout(30000);
                con.setRequestProperty("User-Agent", "AdhkarApp/1.0 (Android)");
                if (con.getResponseCode() != 200) throw new IOException("http " + con.getResponseCode());
                long total = con.getContentLength(), got = 0;
                try (InputStream in = con.getInputStream(); OutputStream out = s.openWrite("app", 0, total)) {
                    byte[] buf = new byte[65536];
                    for (int n; (n = in.read(buf)) > 0; ) {
                        out.write(buf, 0, n);
                        got += n;
                        if (total > 0) pct = (int) (got * 100 / total);
                    }
                    s.fsync(out);
                }
                if (total > 0 && got != total) throw new IOException("short");
            } finally { con.disconnect(); }
            int f = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            state = "install";
            s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Receiver.class), f).getIntentSender());
        } catch (IOException | RuntimeException e) {
            try { pi.abandonSession(id); } catch (RuntimeException ignored) {}
            throw e;
        }
    }

    public static class Receiver extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT);
                try { c.startActivity(ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
                catch (RuntimeException e) { state = "error"; }
            } else if (st == PackageInstaller.STATUS_FAILURE_ABORTED) state = "idle"; // المستخدم لغى
            else if (st != PackageInstaller.STATUS_SUCCESS) state = "error";
        }
    }
}
