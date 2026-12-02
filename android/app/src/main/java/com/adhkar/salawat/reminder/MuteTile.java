package com.adhkar.salawat.reminder;

import android.graphics.drawable.Icon;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;
import androidx.annotation.RequiresApi;
import com.adhkar.salawat.R;

/** زرار في لوحة الإعدادات السريعة (اللي بتنزل من فوق): «صامت ٥ د» */
@RequiresApi(api = Build.VERSION_CODES.N)
public class MuteTile extends TileService {
    @Override public void onStartListening() { update(); }

    @Override public void onClick() {
        if (Mute.on(this)) Mute.stop(this); else Mute.start(this, 0);
        update();
    }

    private void update() {
        Tile t = getQsTile(); if (t == null) return;
        boolean on = Mute.on(this);
        t.setState(on ? Tile.STATE_ACTIVE : Tile.STATE_INACTIVE);
        t.setLabel(on ? "أذكار: مكتوم" : "أذكار: صامت " + Mute.minutes(this) + " د");
        t.setIcon(Icon.createWithResource(this, R.drawable.ic_stat_reminder));
        t.updateTile();
    }
}
