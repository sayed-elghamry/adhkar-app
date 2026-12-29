package com.adhkar.salawat.reminder;

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "Reminder",
    permissions = { @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications") }
)
public class ReminderPlugin extends Plugin {

    @Override
    public void load() {
        Expiry.sweep(getContext());
        ReminderScheduler.ensureChannel(getContext());
        ReminderScheduler.reschedule(getContext());
        WebUpdater.schedule(getContext());
        watchWeb();
    }

    private final android.os.Handler webHandler = new android.os.Handler(android.os.Looper.getMainLooper());

    /** لو المحتوى المنزّل ما فتحش خلال ٢٠ ثانية والتطبيق قدام المستخدم: ارجع للنسخة المدمجة فورًا. */
    private void watchWeb() {
        webHandler.removeCallbacksAndMessages(null);
        if (WebUpdater.confirmed(getContext())) return;
        webHandler.postDelayed(() -> {
            if (WebUpdater.confirmed(getContext()) || !getActivity().hasWindowFocus()) return;
            WebUpdater.reject(getContext());
            getBridge().setServerAssetPath("public");
        }, 20_000L);
    }

    @Override
    protected void handleOnDestroy() { webHandler.removeCallbacksAndMessages(null); }

    /** الواجهة تنادي عليها بعد ما تفتح سليمة. */
    @PluginMethod
    public void webReady(PluginCall call) {
        WebUpdater.confirm(getContext());
        call.resolve();
    }

    @PluginMethod
    public void webCheck(PluginCall call) {
        new Thread(() -> {
            try {
                JSObject r = new JSObject();
                r.put("state", WebUpdater.check(getContext()));
                call.resolve(r);
            } catch (Exception e) { call.reject("net"); }
        }, "web-check").start();
    }

    /** يفتح المحتوى الجديد اللي نزل. */
    @PluginMethod
    public void webApply(PluginCall call) {
        String path = WebUpdater.pathForStart(getContext());
        call.resolve();
        if (path == null) return;
        getActivity().runOnUiThread(() -> {
            getBridge().getWebView().clearCache(true);
            getBridge().setServerBasePath(path);
            watchWeb();
        });
    }

    /** ينزّل نسخة التطبيق الجديدة ويثبّتها (نسخة الـAPK المباشرة فقط). */
    @PluginMethod
    public void apkInstall(PluginCall call) {
        Context c = getContext();
        if (isPlay(c)) { call.reject("play"); return; }
        if (Build.VERSION.SDK_INT >= 26 && !c.getPackageManager().canRequestPackageInstalls()) {
            boolean ok = start(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName())));
            if (!ok) { call.reject("perm"); return; }
            JSObject r = new JSObject();
            r.put("state", "perm");
            call.resolve(r);
            return;
        }
        ApkUpdater.start(c, call.getString("tag", ""));
        apkStatus(call);
    }

    @PluginMethod
    public void apkStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("state", ApkUpdater.state());
        r.put("pct", ApkUpdater.pct());
        call.resolve(r);
    }

    @PluginMethod
    public void configure(PluginCall call) {
        Context c = getContext();
        boolean enabled = call.getBoolean("enabled", ReminderScheduler.isEnabled(c));
        int from = call.getInt("from", ReminderScheduler.fromHour(c));
        int to = call.getInt("to", ReminderScheduler.toHour(c));
        ReminderScheduler.saveSettings(c, enabled, from, to);
        if (call.hasOption("playInSilent")) ReminderScheduler.setPlayInSilent(c, call.getBoolean("playInSilent", false));
        if (call.hasOption("halfHour")) ReminderScheduler.setHalfHour(c, call.getBoolean("halfHour", true));
        if (call.hasOption("step")) ReminderScheduler.setStep(c, call.getInt("step", 20));
        if (call.hasOption("media")) ReminderScheduler.setMediaMode(c, call.getInt("media", 0));
        ReminderScheduler.reschedule(c);
        call.resolve(status());
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        ReminderScheduler.reschedule(getContext()); // يعيد الحساب (مثلًا بعد منح إذن المنبّهات)
        call.resolve(status());
    }

    @PluginMethod
    public void test(PluginCall call) {
        int k = call.getInt("kind", 0);
        if (k == ReminderScheduler.K_ADHAN) {
            AdhanVoices.setNext(getContext(), call.getString("voice", ""));
            PlaybackService.start(getContext(), k, 7102, "تجربة الأذان", call.getString("who", "بصوت الشيخ نصر الدين طوبار"), "", System.currentTimeMillis() + 10 * 60_000L, true);
        }
        else if (k == ReminderScheduler.K_TALBIYAH)
            PrayerScheduler.showTalbiyah(getContext(), true);
        else if (k == ReminderScheduler.K_MORNING || k == ReminderScheduler.K_EVENING)
            PrayerScheduler.showAdhkar(getContext(), k == ReminderScheduler.K_MORNING, System.currentTimeMillis() + 10 * 60_000L, true);
        else ReminderScheduler.showNow(getContext(), k, true, null);
        call.resolve(status());
    }

    @PluginMethod
    public void requestNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "notifPermCallback");
        } else if (!NotificationManagerCompat.from(getContext()).areNotificationsEnabled()) {
            openNotificationSettingsInternal();
            call.resolve(status());
        } else {
            call.resolve(status());
        }
    }

    @PermissionCallback
    private void notifPermCallback(PluginCall call) {
        if (getPermissionState("notifications") != PermissionState.GRANTED) {
            // رُفض الطلب نهائيًا: افتح صفحة إشعارات التطبيق
            openNotificationSettingsInternal();
        }
        call.resolve(status());
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                Uri.parse("package:" + getContext().getPackageName()));
            if (!start(i)) start(appDetails());
        }
        call.resolve(status());
    }

    @PluginMethod
    public void requestIgnoreBattery(PluginCall call) {
        if (isPlay(getContext())) {
            // سياسة جوجل بلاي: بدل الطلب المباشر نفتح قائمة توفير البطارية ليختار المستخدم بنفسه
            if (!start(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))) start(appDetails());
            call.resolve(status());
            return;
        }
        Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
            Uri.parse("package:" + getContext().getPackageName()));
        if (!start(i) && !start(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))) {
            start(appDetails());
        }
        call.resolve(status());
    }

    @PluginMethod
    public void openNotificationSettings(PluginCall call) {
        openNotificationSettingsInternal();
        call.resolve(status());
    }

    @PluginMethod
    public void openAppSettings(PluginCall call) {
        start(appDetails());
        call.resolve(status());
    }

    /** يفتح شاشة "التشغيل التلقائي" أو إدارة البطارية الخاصة بالشركة المصنّعة إن وُجدت. */
    @PluginMethod
    public void openAutostart(PluginCall call) {
        String[][] candidates = {
            {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
            {"com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
            {"com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"},
            {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
            {"com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
            {"com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"},
            {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
            {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
            {"com.samsung.android.lool", "com.samsung.android.sm.battery.ui.BatteryActivity"},
            {"com.samsung.android.sm", "com.samsung.android.sm.ui.battery.BatteryActivity"},
            {"com.asus.mobilemanager", "com.asus.mobilemanager.autostart.AutoStartActivity"},
            {"com.letv.android.letvsafe", "com.letv.android.letvsafe.AutobootManageActivity"},
            {"com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"}
        };
        boolean opened = false;
        for (String[] cn : candidates) {
            Intent i = new Intent().setComponent(new ComponentName(cn[0], cn[1]));
            if (start(i)) { opened = true; break; }
        }
        if (!opened) start(appDetails());
        JSObject r = status();
        r.put("autostartScreenFound", opened);
        call.resolve(r);
    }

    @PluginMethod
    public void setPrayerAlarms(PluginCall call) {
        boolean enabled = call.getBoolean("enabled", false);
        org.json.JSONArray times = call.getArray("times", new com.getcapacitor.JSArray());
        if (call.hasOption("adhan")) PrayerScheduler.prefs(getContext()).edit().putBoolean("adhan", call.getBoolean("adhan", true)).apply();
        PrayerWidget.refreshAll(getContext());
        PrayerScheduler.save(getContext(), enabled, times);
        JSObject r = new JSObject();
        r.put("remaining", PrayerScheduler.remaining(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void adhanState(PluginCall call) {
        android.content.SharedPreferences p = PrayerScheduler.prefs(getContext());
        JSObject r = new JSObject();
        r.put("adhan", p.getBoolean("adhan", true));
        r.put("changed", p.getBoolean("adhanChanged", false));
        p.edit().putBoolean("adhanChanged", false).apply();
        call.resolve(r);
    }

    @PluginMethod
    public void setWidgetTimes(PluginCall call) {
        PrayerWidget.save(getContext(), call.getString("place", ""), call.getArray("days", new com.getcapacitor.JSArray()));
        call.resolve();
    }

    @PluginMethod
    public void setAdhkarDisplay(PluginCall call) {
        Context c = getContext();
        org.json.JSONArray items = call.getArray("items", new com.getcapacitor.JSArray());
        boolean bubble = call.getBoolean("bubble", false);
        int interval = call.getInt("interval", 60);
        AdhkarStore.save(c, items, bubble, interval);
        AdhkarWidget.refreshAll(c, false);
        BubbleService.apply(c);
        JSObject r = new JSObject();
        r.put("canDrawOverlays", BubbleService.canDraw(c));
        r.put("play", isPlay(c));
        call.resolve(r);
    }

    @PluginMethod
    public void keepAwake(PluginCall call) {
        final boolean on = call.getBoolean("on", false);
        if (getActivity() != null) getActivity().runOnUiThread(() -> {
            if (on) getActivity().getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
        call.resolve();
    }

    @PluginMethod
    public void consumeOpen(PluginCall call) {
        android.content.SharedPreferences sp = getContext().getSharedPreferences("nav", Context.MODE_PRIVATE);
        String s = sp.getString("open", "");
        sp.edit().remove("open").apply();
        JSObject r = new JSObject();
        r.put("section", s);
        call.resolve(r);
    }

    @PluginMethod
    public void openOverlaySettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 23) {
            Intent i = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getContext().getPackageName()));
            if (!start(i)) start(appDetails());
        }
        call.resolve();
    }

    @PluginMethod
    public void setReadWidget(PluginCall call) {
        ReadWidget.save(getContext(), call.getString("title", ""), call.getString("sub", ""));
        call.resolve();
    }

    // ---- تلاوة القراء ----
    private static java.util.List<String> strList(com.getcapacitor.JSArray a) {
        java.util.List<String> out = new java.util.ArrayList<>();
        if (a != null) for (int i = 0; i < a.length(); i++) { String v = a.optString(i, null); if (v != null) out.add(v); }
        return out;
    }

    @PluginMethod
    public void setTalbiyah(PluginCall call) {
        TalbiyahScheduler.save(getContext(), Boolean.TRUE.equals(call.getBoolean("on", false)), call.getInt("step", 60),
            call.getInt("from", 8), call.getInt("to", 22), call.getLong("until", 0L));
        JSObject r = new JSObject();
        r.put("next", ReminderScheduler.prefs(getContext()).getLong("tlbNext", 0L));
        call.resolve(r);
    }

    @PluginMethod
    public void muteStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("until", Mute.until(getContext()));
        r.put("on", Mute.on(getContext()));
        r.put("min", Mute.minutes(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void muteStart(PluginCall call) { Mute.start(getContext(), call.getInt("min", 5)); muteStatus(call); }

    @PluginMethod
    public void muteStop(PluginCall call) { Mute.stop(getContext()); muteStatus(call); }

    @PluginMethod
    public void adhanVoices(PluginCall call) {
        JSObject r = new JSObject();
        r.put("have", new com.getcapacitor.JSArray(AdhanVoices.ids(getContext())));
        r.put("running", AdhanVoices.running());
        r.put("id", AdhanVoices.current());
        r.put("got", AdhanVoices.got());
        r.put("size", AdhanVoices.size());
        r.put("error", AdhanVoices.error());
        call.resolve(r);
    }

    @PluginMethod
    public void adhanVoiceDownload(PluginCall call) {
        AdhanVoices.start(getContext(), call.getString("id", ""), call.getString("url", ""));
        adhanVoices(call);
    }

    @PluginMethod
    public void adhanVoiceImport(PluginCall call) {
        try {
            byte[] b = android.util.Base64.decode(call.getString("data", ""), android.util.Base64.DEFAULT);
            AdhanVoices.importFile(getContext(), call.getString("id", ""), b);
        } catch (Exception ignored) {}
        adhanVoices(call);
    }

    @PluginMethod
    public void adhanVoiceStop(PluginCall call) { AdhanVoices.stop(); adhanVoices(call); }

    @PluginMethod
    public void adhanVoiceDelete(PluginCall call) { AdhanVoices.delete(getContext(), call.getString("id", "")); adhanVoices(call); }

    @PluginMethod
    public void audioStatus(PluginCall call) {
        String f = call.getString("folder", "");
        JSObject r = new JSObject();
        r.put("dir", AudioDownloader.dir(getContext(), f, false).getAbsolutePath());
        r.put("files", new com.getcapacitor.JSArray(AudioDownloader.files(getContext(), f, false)));
        r.put("pubOk", AudioDownloader.pubOk());
        if (AudioDownloader.pubOk()) {
            r.put("pdir", AudioDownloader.dir(getContext(), f, true).getAbsolutePath());
            r.put("pfiles", new com.getcapacitor.JSArray(AudioDownloader.files(getContext(), f, true)));
        }
        r.put("running", AudioDownloader.running());
        r.put("folder", AudioDownloader.folder());
        r.put("done", AudioDownloader.done());
        r.put("total", AudioDownloader.total());
        r.put("failed", AudioDownloader.failed());
        call.resolve(r);
    }

    @PluginMethod
    public void audioDownload(PluginCall call) {
        AudioDownloader.start(getContext(), call.getString("folder", ""), strList(call.getArray("names", new com.getcapacitor.JSArray())), Boolean.TRUE.equals(call.getBoolean("pub", false)));
        audioStatus(call);
    }

    @PluginMethod
    public void audioStop(PluginCall call) { AudioDownloader.stop(); audioStatus(call); }

    @PluginMethod
    public void audioDelete(PluginCall call) {
        AudioDownloader.delete(getContext(), call.getString("folder", ""), strList(call.getArray("names", new com.getcapacitor.JSArray())), Boolean.TRUE.equals(call.getBoolean("pub", false)));
        audioStatus(call);
    }

    @PluginMethod
    public void shamarlyStatus(PluginCall call) {
        if (call.hasOption("src")) ShamarlyDownloader.setSrc(call.getString("src"));
        JSObject r = new JSObject();
        r.put("done", ShamarlyDownloader.countDone(getContext()));
        r.put("total", ShamarlyDownloader.LEAVES);
        r.put("running", ShamarlyDownloader.running());
        r.put("error", ShamarlyDownloader.lastError());
        r.put("dir", ShamarlyDownloader.dir(getContext()).getAbsolutePath());
        r.put("files", new com.getcapacitor.JSArray(ShamarlyDownloader.files(getContext())));
        call.resolve(r);
    }

    /** آخر نسخة من صفحة Releases مباشرة (من غير GitHub API اللي ليها حد طلبات بيخلص بسرعة على شبكات الموبايل). */
    @PluginMethod
    public void latestRelease(PluginCall call) {
        new Thread(() -> {
            java.net.HttpURLConnection con = null;
            try {
                con = (java.net.HttpURLConnection) new java.net.URL("https://github.com/sayed-elghamry/adhkar-app/releases/latest").openConnection();
                con.setInstanceFollowRedirects(false);
                con.setConnectTimeout(15000);
                con.setReadTimeout(15000);
                con.setRequestMethod("HEAD");
                con.setRequestProperty("User-Agent", "AdhkarApp/1.0 (Android)");
                con.getResponseCode();
                String loc = con.getHeaderField("Location");
                java.util.regex.Matcher m = loc == null ? null : java.util.regex.Pattern.compile("/tag/([A-Za-z_-]*?(\\d+))$").matcher(loc);
                if (m == null || !m.find()) { call.reject("no tag"); return; }
                JSObject r = new JSObject();
                r.put("tag", m.group(1));
                r.put("n", Integer.parseInt(m.group(2)));
                call.resolve(r);
            } catch (Exception e) {
                call.reject("net");
            } finally {
                if (con != null) con.disconnect();
            }
        }, "latest-release").start();
    }

    @PluginMethod
    public void shamarlyDownload(PluginCall call) {
        if (call.hasOption("src")) ShamarlyDownloader.setSrc(call.getString("src"));
        ShamarlyDownloader.start(getContext());
        shamarlyStatus(call);
    }

    @PluginMethod
    public void shamarlyCache(PluginCall call) {
        if (call.hasOption("src")) ShamarlyDownloader.setSrc(call.getString("src"));
        ShamarlyDownloader.cacheOne(getContext(), call.getInt("leaf", -1));
        call.resolve();
    }

    @PluginMethod
    public void shamarlyStop(PluginCall call) {
        if (call.hasOption("src")) ShamarlyDownloader.setSrc(call.getString("src"));
        ShamarlyDownloader.stop();
        shamarlyStatus(call);
    }

    @PluginMethod
    public void shamarlyDelete(PluginCall call) {
        if (call.hasOption("src")) ShamarlyDownloader.setSrc(call.getString("src"));
        ShamarlyDownloader.deleteAll(getContext());
        shamarlyStatus(call);
    }

    @PluginMethod
    public void openUrl(PluginCall call) {
        String url = call.getString("url", "");
        if (url.startsWith("https://")) start(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        call.resolve();
    }

    @PluginMethod
    public void shareText(PluginCall call) {
        Intent send = new Intent(Intent.ACTION_SEND)
            .setType("text/plain")
            .putExtra(Intent.EXTRA_SUBJECT, call.getString("title", ""))
            .putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
        Intent chooser = Intent.createChooser(send, call.getString("title", ""));
        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        start(chooser);
        call.resolve();
    }

    /** يشارك صورة PNG (إمساكية رمضان) لأي تطبيق مثل واتساب. */
    @PluginMethod
    public void shareImage(PluginCall call) {
        try {
            byte[] png = android.util.Base64.decode(call.getString("data", ""), android.util.Base64.DEFAULT);
            java.io.File dir = new java.io.File(getContext().getCacheDir(), "share");
            dir.mkdirs();
            java.io.File f = new java.io.File(dir, "imsakiya.png");
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(f)) { o.write(png); }
            Uri uri = androidx.core.content.FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent send = new Intent(Intent.ACTION_SEND)
                .setType("image/png")
                .putExtra(Intent.EXTRA_STREAM, uri)
                .putExtra(Intent.EXTRA_TEXT, call.getString("text", ""))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(android.content.ClipData.newRawUri("", uri));
            Intent chooser = Intent.createChooser(send, call.getString("title", ""));
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if (start(chooser)) call.resolve(); else call.reject("no app");
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    private void openNotificationSettingsInternal() {
        Intent i;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
        } else {
            i = appDetails();
        }
        if (!start(i)) start(appDetails());
    }

    private Intent appDetails() {
        return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            Uri.parse("package:" + getContext().getPackageName()));
    }

    private boolean start(Intent i) {
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            return false;
        }
    }

    private JSObject status() {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("enabled", ReminderScheduler.isEnabled(c));
        r.put("from", ReminderScheduler.fromHour(c));
        r.put("to", ReminderScheduler.toHour(c));
        r.put("nextAt", ReminderScheduler.nextAt(c));
        r.put("playInSilent", ReminderScheduler.playInSilent(c));
        r.put("halfHour", ReminderScheduler.halfHour(c));
        r.put("nextKind", ReminderScheduler.nextAt(c) == 0L ? 0 : ReminderScheduler.kindAt(c, ReminderScheduler.nextAt(c)));
        r.put("notifications", NotificationManagerCompat.from(c).areNotificationsEnabled());
        r.put("exactAlarms", ReminderScheduler.canScheduleExact(c));
        PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
        r.put("ignoringBattery", pm != null && pm.isIgnoringBatteryOptimizations(c.getPackageName()));
        r.put("manufacturer", Build.MANUFACTURER == null ? "" : Build.MANUFACTURER.toLowerCase());
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("canDrawOverlays", BubbleService.canDraw(c));
        r.put("play", isPlay(c));
        r.put("webV", WebUpdater.current(c));
        try {
            android.content.pm.PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            r.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
            r.put("versionName", pi.versionName);
        } catch (Exception ignored) {}
        return r;
    }

    static boolean isPlay(Context c) {
        try { return c.getResources().getBoolean(com.adhkar.salawat.R.bool.play_build); }
        catch (Exception e) { return false; }
    }
}
