package com.adhkar.salawat.reminder;

import android.content.Context;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/**
 * أصوات المؤذنين: كل مؤذن يتحمّل مرة واحدة (أول ما المستخدم يختاره) ويتحفظ جوه التطبيق،
 * وبعد كده الأذان يشتغل منه من غير إنترنت. الملف يتحفظ كما هو بدون أي تعديل.
 */
public final class AdhanVoices {
    private static volatile Thread worker;
    private static volatile boolean cancel;
    private static volatile String nowId = "", lastError = "";
    private static volatile long got, size;

    private AdhanVoices() {}

    static String safe(String s) { return s == null ? "" : s.replaceAll("[^A-Za-z0-9_]", ""); }

    static File dir(Context c) { File d = new File(c.getFilesDir(), "adhan"); if (!d.exists()) d.mkdirs(); return d; }

    public static File file(Context c, String id) { return new File(dir(c), safe(id) + ".mp3"); }

    public static boolean has(Context c, String id) { File f = file(c, id); return safe(id).length() > 0 && f.exists() && f.length() > 20_000; }

    public static List<String> ids(Context c) {
        List<String> out = new ArrayList<>();
        String[] n = dir(c).list();
        if (n != null) for (String s : n) if (s.matches("[A-Za-z0-9_]+\\.mp3")) {
            String id = s.substring(0, s.length() - 4);
            if (has(c, id)) out.add(id);
        }
        return out;
    }

    public static boolean running() { return worker != null && worker.isAlive(); }
    public static String current() { return nowId; }
    public static long got() { return got; }
    public static long size() { return size; }
    public static String error() { return lastError; }

    /** يحمّل مؤذن واحد (لو فيه تحميل شغال يرجع false). */
    public static synchronized boolean start(Context ctx, String id0, String url) {
        if (running()) return false;
        final Context c = ctx.getApplicationContext();
        final String id = safe(id0);
        if (id.isEmpty() || url == null || !url.startsWith("https://")) { lastError = "bad"; return false; }
        cancel = false; nowId = id; got = 0; size = 0; lastError = "";
        worker = new Thread(() -> {
            boolean ok = false;
            for (int a = 0; a < 3 && !ok && !cancel; a++) {
                ok = fetch(url, file(c, id));
                if (!ok && !cancel) try { Thread.sleep(2000L * (a + 1)); } catch (InterruptedException ignored) {}
            }
            if (!ok && !cancel && lastError.isEmpty()) lastError = "net";
            nowId = "";
        }, "adhan-download");
        worker.start();
        return true;
    }

    public static void stop() { cancel = true; }

    public static void delete(Context c, String id) { file(c, id).delete(); }

    /** أذان من ملف على موبايل المستخدم (بيتحفظ كما هو) */
    public static boolean importFile(Context c, String id, byte[] data) {
        if (safe(id).isEmpty() || data == null || data.length < 20_000) return false;
        File out = file(c, id), tmp = new File(out.getParentFile(), out.getName() + ".part");
        try (FileOutputStream fo = new FileOutputStream(tmp)) { fo.write(data); }
        catch (Exception e) { tmp.delete(); return false; }
        if (out.exists()) out.delete();
        return tmp.renameTo(out);
    }

    private static boolean fetch(String url0, File out) {
        File tmp = new File(out.getParentFile(), out.getName() + ".part");
        HttpURLConnection con = null;
        try {
            String url = url0;
            // archive.org يحوّل لسيرفر تاني؛ نتابع التحويل يدويًا (حتى لو تغيّر البروتوكول أو الدومين)
            for (int hop = 0; hop < 6; hop++) {
                con = (HttpURLConnection) new URL(url).openConnection();
                con.setInstanceFollowRedirects(false);
                con.setConnectTimeout(20000);
                con.setReadTimeout(40000);
                con.setRequestProperty("User-Agent", "AdhkarApp/1.0 (Android)");
                int code = con.getResponseCode();
                if (code >= 300 && code < 400) {
                    String loc = con.getHeaderField("Location");
                    con.disconnect(); con = null;
                    if (loc == null) return false;
                    url = new URL(new URL(url), loc).toString();
                    continue;
                }
                if (code != 200) { lastError = "http" + code; return false; }
                break;
            }
            if (con == null) return false;
            size = Math.max(0, con.getContentLength());
            got = 0;
            try (InputStream in = con.getInputStream(); FileOutputStream fo = new FileOutputStream(tmp)) {
                byte[] buf = new byte[32768];
                int r;
                while ((r = in.read(buf)) > 0) {
                    if (cancel) { tmp.delete(); return false; }
                    fo.write(buf, 0, r);
                    got += r;
                }
            }
            if (tmp.length() < 20_000 || (size > 0 && tmp.length() != size)) { tmp.delete(); return false; }
            if (out.exists()) out.delete();
            return tmp.renameTo(out);
        } catch (Exception e) {
            tmp.delete();
            return false;
        } finally {
            if (con != null) con.disconnect();
        }
    }

    /* ---------- المؤذن اللي هيشتغل دلوقتي ---------- */

    /** يحدد ملف الأذان التالي (فاضي = الصوت المدمج في التطبيق). */
    static void setNext(Context c, String id) {
        PrayerScheduler.prefs(c).edit().putString("voiceNow", safe(id)).apply();
    }

    /** مسار ملف المؤذن المختار لو موجود، وإلا null فيشتغل الأذان المدمج. */
    static String nextPath(Context c) {
        String id = PrayerScheduler.prefs(c).getString("voiceNow", "");
        if (id == null || id.isEmpty() || !has(c, id)) return null;
        return file(c, id).getAbsolutePath();
    }
}
