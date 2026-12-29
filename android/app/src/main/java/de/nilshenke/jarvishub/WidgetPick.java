package de.nilshenke.jarvishub;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.ListView;
import android.widget.TextView;

import org.json.JSONArray;

/** "Which device?" – shown when a widget for one device is placed or changed. */
public class WidgetPick extends Activity {
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        setTitle("Welches Gerät?");
        int widget = getIntent().getIntExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID);
        Intent result = new Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, widget);
        setResult(RESULT_CANCELED, result);
        if (widget == AppWidgetManager.INVALID_APPWIDGET_ID) { finish(); return; }
        JSONArray l = Widgets.devices(this);
        if (l.length() == 0) {
            TextView t = new TextView(this);
            int p = Math.round(getResources().getDisplayMetrics().density * 24);
            t.setPadding(p, p / 2, p, p);
            t.setTextSize(16);
            t.setText("Noch kein Gerät. Öffne Nexus → Steuerung → Geräte wecken und füge eins hinzu.");
            t.setOnClickListener(v -> { startActivity(new Intent(this, MainActivity.class).putExtra("wake", true)); finish(); });
            setContentView(t);
            return;
        }
        String[] names = new String[l.length()];
        for (int i = 0; i < names.length; i++) names[i] = l.optJSONObject(i).optString("name");
        ListView v = new ListView(this);
        v.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, names));
        v.setOnItemClickListener((a, b, i, id) -> { Widgets.choose(this, widget, l.optJSONObject(i).optString("id")); setResult(RESULT_OK, result); finish(); });
        setContentView(v);
    }
}
