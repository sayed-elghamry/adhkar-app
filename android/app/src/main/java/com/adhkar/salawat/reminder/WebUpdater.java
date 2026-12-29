package com.adhkar.salawat.reminder;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Iterator;

/**
 * تحديث محتوى التطبيق (الواجهة والأذكار والصفحات) لوحده من الإنترنت من غير تثبيت.
 * ينزّل الملفات اللي اتغيّرت فقط، يتأكد من بصمة كل ملف، ويفتح بيها المرة الجاية.
 * لو النسخة المنزّلة ما اشتغلتش يرجع للنسخة المدمجة في التطبيق.
 */
public final class WebUpdater {
    static String[] bases = {
        "https://sayed-elghamry.github.io/adhkar-app/",
        "https://raw.githubusercontent.com/sayed-elghamry/adhkar-app/gh-pages/",
    };
    static final int MAX_TRIES = 2;
    private static final int JOB = 7301;
    private static final String ACTIVE = "active", STAGED = "staged", BAD = "bad", TRIES = "tries";
    private static final Object LOCK = new Object();    // حالة النسخ (سريع، تستخدمه الواجهة)
    private static final Object NET = new Object();     // التنزيل (بطيء، في الخلفية فقط)

    private WebUpdater() {}

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("webupd", Context.MODE_PRIVATE); }
    private static File root(Context c) { return new File(c.getFilesDir(), "webupd"); }
    static File dir(Context c, long v) { return new File(root(c), String.valueOf(v)); }

    /** بيانات النسخة المدمجة، أو null في بناء محلي من غير web.json (التحديث معطّل ساعتها). */
    static JSONObject builtin(Context c) {
        try (InputStream in = c.getAssets().open("public/web.json")) { return new JSONObject(new String(readAll(in), StandardCharsets.UTF_8)); }
        catch (IOException | JSONException e) { return null; }
    }

    private static JSONObject manifest(Context c, long v) {
        try (InputStream in = new FileInputStream(new File(dir(c, v), "web.json"))) { return new JSONObject(new String(readAll(in), StandardCharsets.UTF_8)); }
        catch (IOException | JSONException e) { return null; }
    }

    /** نسخة منزّلة صالحة: أحدث من المدمجة، ومعمولة لنفس الجزء الأصلي. */
    private static boolean usable(Context c, long v, JSONObject b) {
        if (v == 0 || b == null || v <= b.optLong("v")) return false;
        JSONObject m = manifest(c, v);
        return m != null && m.optString("native").equals(b.optString("native")) && new File(dir(c, v), "index.html").exists();
    }

    /** يُستدعى قبل فتح الواجهة: يرجّع مجلد النسخة المنزّلة، أو null للنسخة المدمجة. */
    public static String pathForStart(Context c) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(c);
            JSONObject b = builtin(c);
            long active = p.getLong(ACTIVE, 0), staged = p.getLong(STAGED, 0);
            int tries = p.getInt(TRIES, 0);
            SharedPreferences.Editor e = p.edit();
            if (active != 0 && tries >= MAX_TRIES) { e.putLong(BAD, active); active = 0; tries = 0; }
            if (usable(c, staged, b) && staged > active) { active = staged; tries = 0; }
            if (!usable(c, active, b)) active = 0;
            e.putLong(ACTIVE, active).putLong(STAGED, 0).putInt(TRIES, active == 0 ? 0 : tries + 1).commit();
            return active == 0 ? null : dir(c, active).getAbsolutePath();
        }
    }

    /** الواجهة اشتغلت سليمة. */
    public static void confirm(Context c) { prefs(c).edit().putInt(TRIES, 0).apply(); }

    static boolean confirmed(Context c) { return prefs(c).getInt(TRIES, 0) == 0; }

    /** النسخة المنزّلة ما اشتغلتش: ارجع للمدمجة وما تستخدمهاش تاني. */
    public static void reject(Context c) {
        synchronized (LOCK) {
            SharedPreferences p = prefs(c);
            p.edit().putLong(BAD, p.getLong(ACTIVE, 0)).putLong(ACTIVE, 0).putInt(TRIES, 0).commit();
        }
    }

    /** وقت آخر محتوى شغال الآن (ثواني)، أو 0. */
    public static long current(Context c) {
        long a = prefs(c).getLong(ACTIVE, 0);
        if (a != 0) return a;
        JSONObject b = builtin(c);
        return b == null ? 0 : b.optLong("v");
    }

    /** يتحقق وينزّل. النتيجة: off / latest / ready (جاهزة للفتح) / native (محتاجة نسخة تطبيق جديدة). */
    public static String check(Context c) throws IOException, JSONException {
        synchronized (NET) {
            JSONObject b = builtin(c);
            if (b == null) return "off";
            IOException last = null;
            for (String base : bases) {
                try { return checkFrom(c, b, base); } catch (IOException e) { last = e; }
            }
            throw last == null ? new IOException("no source") : last;
        }
    }

    private static String checkFrom(Context c, JSONObject b, String base) throws IOException, JSONException {
        byte[] raw = get(base + "web.json?t=" + System.currentTimeMillis() / 60_000L);
        JSONObject m = new JSONObject(new String(raw, StandardCharsets.UTF_8));
        SharedPreferences p = prefs(c);
        long v = m.getLong("v"), active = p.getLong(ACTIVE, 0), staged = p.getLong(STAGED, 0);
        if (v <= b.optLong("v")) return "latest";
        if (!m.getString("native").equals(b.optString("native"))) return "native";
        if (v == p.getLong(BAD, 0) || v <= active) return "latest";
        if (v <= staged && usable(c, staged, b)) return "ready";

        // من غير لمس النسخة الشغالة: كل حاجة في مجلد مؤقت، وما يتسمّاش باسمه النهائي إلا بعد ما يكتمل
        File tmp = new File(root(c), "tmp");
        delete(tmp);
        JSONObject files = m.getJSONObject("files");
        JSONObject have = active == 0 ? b : manifest(c, active);
        JSONObject haveFiles = have == null ? new JSONObject() : have.optJSONObject("files");
        if (haveFiles == null) haveFiles = new JSONObject();
        for (Iterator<String> it = files.keys(); it.hasNext(); ) {
            String name = it.next(), sha = files.getString(name);
            File out = new File(tmp, name);
            if (!out.getCanonicalPath().startsWith(tmp.getCanonicalPath() + File.separator)) throw new IOException("bad path");
            out.getParentFile().mkdirs();
            if (sha.equals(haveFiles.optString(name)) && copy(c, active, name, out, sha)) continue;
            byte[] data = get(base + Uri.encode(name, "/") + "?v=" + v);
            if (!sha.equals(hex(sha256().digest(data)))) throw new IOException("hash " + name);
            try (OutputStream o = new FileOutputStream(out)) { o.write(data); }
        }
        if (!new File(tmp, "index.html").exists()) throw new IOException("no index");
        try (OutputStream o = new FileOutputStream(new File(tmp, "web.json"))) { o.write(raw); }
        File d = dir(c, v);
        synchronized (LOCK) {
            active = p.getLong(ACTIVE, 0); // ممكن اتغيّرت أثناء التنزيل
            if (v == active) { delete(tmp); return "latest"; }
            delete(d);
            if (!tmp.renameTo(d)) throw new IOException("rename");
            p.edit().putLong(STAGED, v).commit();
            File[] old = root(c).listFiles();
            if (old != null) for (File f : old)
                if (!f.getName().equals(String.valueOf(v)) && !f.getName().equals(String.valueOf(active))) delete(f);
        }
        return "ready";
    }

    /** ينسخ ملف ما اتغيّرش من النسخة الحالية، ويتأكد من بصمته. */
    private static boolean copy(Context c, long active, String name, File out, String sha) {
        MessageDigest md = sha256();
        try (InputStream in = active == 0 ? c.getAssets().open("public/" + name) : new FileInputStream(new File(dir(c, active), name));
             OutputStream o = new FileOutputStream(out)) {
            byte[] buf = new byte[65536];
            for (int n; (n = in.read(buf)) > 0; ) { o.write(buf, 0, n); md.update(buf, 0, n); }
        } catch (IOException e) { return false; }
        return sha.equals(hex(md.digest()));
    }

    private static byte[] get(String url) throws IOException {
        HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
        try {
            con.setConnectTimeout(15000);
            con.setReadTimeout(30000);
            con.setUseCaches(false);
            con.setRequestProperty("User-Agent", "AdhkarApp/1.0 (Android)");
            if (con.getResponseCode() != 200) throw new IOException("http " + con.getResponseCode());
            try (InputStream in = con.getInputStream()) { return readAll(in); }
        } finally { con.disconnect(); }
    }

    private static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        for (int n; (n = in.read(buf)) > 0; ) o.write(buf, 0, n);
        return o.toByteArray();
    }

    private static String hex(byte[] b) {
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }

    private static void delete(File f) {
        File[] k = f.listFiles();
        if (k != null) for (File x : k) delete(x);
        f.delete();
    }

    private static MessageDigest sha256() {
        try { return MessageDigest.getInstance("SHA-256"); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }

    /** كل ١٢ ساعة تقريبًا لما يكون فيه نت، حتى لو التطبيق مقفول. */
    public static void schedule(Context c) {
        try {
            JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
            if (js == null) return;
            for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == JOB) return;
            js.schedule(new JobInfo.Builder(JOB, new ComponentName(c, Job.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(12 * 3600_000L)
                .setPersisted(true)
                .build());
        } catch (RuntimeException ignored) {}
    }

    public static class Job extends JobService {
        @Override public boolean onStartJob(JobParameters params) {
            new Thread(() -> {
                try { check(getApplicationContext()); } catch (Exception ignored) {}
                jobFinished(params, false);
            }, "web-update").start();
            return true;
        }
        @Override public boolean onStopJob(JobParameters params) { return false; }
    }
}
