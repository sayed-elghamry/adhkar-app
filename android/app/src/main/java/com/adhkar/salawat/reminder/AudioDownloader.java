package com.adhkar.salawat.reminder;

import android.content.Context;
import android.media.MediaScannerConnection;
import android.os.Build;
import android.os.Environment;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

/** تنزيل تلاوة القراء (ملف لكل آية من everyayah.com) عند طلب المستخدم فقط، كما هي بدون تعديل. */
public final class AudioDownloader {
    private static volatile Thread worker;
    private static volatile boolean cancel;
    private static volatile int total, done, failed;
    private static volatile String folderNow = "";

    private AudioDownloader() {}

    static String safe(String s) { return s == null ? "" : s.replaceAll("[^A-Za-z0-9_]", ""); }

    /** فولدر ظاهر على الموبايل (Music/Quran) متاح من أندرويد 11 بدون أي صلاحيات */
    public static boolean pubOk() { return Build.VERSION.SDK_INT >= 30; }

    public static File dir(Context c, String folder) { return dir(c, folder, false); }

    public static File dir(Context c, String folder, boolean pub) {
        File d = pub && pubOk()
            ? new File(new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MUSIC), "Quran"), safe(folder))
            : new File(new File(c.getFilesDir(), "recite"), safe(folder));
        if (!pub && !d.exists()) d.mkdirs();
        return d;
    }

    public static List<String> files(Context c, String folder) { return files(c, folder, false); }

    public static List<String> files(Context c, String folder, boolean pub) {
        List<String> out = new ArrayList<>();
        if (pub && !pubOk()) return out;
        String[] n;
        try { n = dir(c, folder, pub).list(); } catch (Exception e) { n = null; }
        if (n != null) for (String s : n) if (s.matches("\\d{6}\\.mp3")) out.add(s);
        return out;
    }

    public static boolean running() { return worker != null && worker.isAlive(); }
    public static int total() { return total; }
    public static int done() { return done; }
    public static int failed() { return failed; }
    public static String folder() { return folderNow; }

    public static synchronized void start(Context ctx, String folder, List<String> names, boolean pub) {
        if (running()) return;
        final Context c = ctx.getApplicationContext();
        final String f = safe(folder);
        cancel = false; total = names.size(); done = 0; failed = 0; folderNow = f;
        worker = new Thread(() -> {
            int fails = 0;
            try { dir(c, f, pub).mkdirs(); } catch (Exception ignored) {}
            for (String n : names) {
                if (cancel) break;
                String nm = n.replaceAll("[^0-9]", "");
                if (nm.length() != 6) { done++; continue; }
                File out = new File(dir(c, f, pub), nm + ".mp3");
                boolean ok = out.exists() && out.length() > 1000;
                for (int a = 0; a < 3 && !ok && !cancel; a++) {
                    ok = fetch("https://everyayah.com/data/" + f + "/" + nm + ".mp3", out);
                    if (!ok) try { Thread.sleep(1500L * (a + 1)); } catch (InterruptedException ignored) {}
                }
                if (ok && pub && pubOk()) try { MediaScannerConnection.scanFile(c, new String[]{out.getAbsolutePath()}, new String[]{"audio/mpeg"}, null); } catch (Exception ignored) {}
                if (!ok && !cancel) failed++;
                if (!ok && ++fails > 10) { failed += Math.max(0, total - done - 1); break; }
                done++;
            }
        }, "recite-download");
        worker.start();
    }

    public static void stop() { cancel = true; }

    public static void delete(Context c, String folder, List<String> names, boolean pub) {
        if (pub && !pubOk()) return;
        File d = dir(c, folder, pub);
        if (names == null || names.isEmpty()) {
            File[] fs = d.listFiles();
            if (fs != null) for (File x : fs) x.delete();
            return;
        }
        List<String> gone = new ArrayList<>();
        for (String n : names) { File x = new File(d, n.replaceAll("[^0-9]", "") + ".mp3"); if (x.delete()) gone.add(x.getAbsolutePath()); }
        if (pub && !gone.isEmpty()) try { MediaScannerConnection.scanFile(c, gone.toArray(new String[0]), null, null); } catch (Exception ignored) {}
    }

    private static boolean fetch(String url, File out) {
        HttpURLConnection con = null;
        // اسم مؤقت بامتداد mp3 لأن فولدر Music في أندرويد 11+ يرفض أي امتداد غير صوتي
        File tmp = new File(out.getParentFile(), "tmp" + out.getName());
        try {
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setInstanceFollowRedirects(true);
            con.setConnectTimeout(20000);
            con.setReadTimeout(40000);
            if (con.getResponseCode() != 200) return false;
            try (InputStream in = con.getInputStream(); FileOutputStream fo = new FileOutputStream(tmp)) {
                byte[] buf = new byte[32768];
                int r;
                while ((r = in.read(buf)) > 0) {
                    if (cancel) return false;
                    fo.write(buf, 0, r);
                }
            }
            if (tmp.length() < 1000) { tmp.delete(); return false; }
            if (out.exists()) out.delete();
            return tmp.renameTo(out);
        } catch (Exception e) {
            tmp.delete();
            return false;
        } finally {
            if (con != null) con.disconnect();
        }
    }
}
