package com.megaartaiking.openmusebypassed;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.Menu;
import android.view.MenuItem;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.Toast;

import androidx.webkit.ProxyConfig;
import androidx.webkit.ProxyController;
import androidx.webkit.WebViewFeature;

import java.util.concurrent.Executor;

/**
 * Open Muse Bypassed — unofficial Android app for Muse AI with built-in
 * proxy configuration for flexible connectivity (region/network bypass
 * via your own proxy). Not affiliated with Meta.
 */
public class MainActivity extends Activity {
    private static final String HOME = "https://muse.ai";
    private WebView web;
    private SharedPreferences prefs;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        prefs = getSharedPreferences("openmuse", MODE_PRIVATE);
        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " OpenMuseBypassed/1.0");
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());

        applyProxy(() -> web.loadUrl(HOME));
    }

    private void applyProxy(Runnable done) {
        String host = prefs.getString("proxy_host", "");
        String port = prefs.getString("proxy_port", "");
        boolean enabled = prefs.getBoolean("proxy_enabled", false);
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) { done.run(); return; }
        Executor direct = Runnable::run;
        if (enabled && !host.isEmpty() && !port.isEmpty()) {
            String scheme = prefs.getString("proxy_type", "http");
            ProxyConfig config = new ProxyConfig.Builder()
                    .addProxyRule(scheme + "://" + host + ":" + port)
                    .addDirect()
                    .build();
            ProxyController.getInstance().setProxyOverride(config, direct, done);
        } else {
            ProxyController.getInstance().clearProxyOverride(direct, done);
        }
    }

    @Override public boolean onCreateOptionsMenu(Menu menu) {
        menu.add(0, 1, 0, "Proxy Settings");
        menu.add(0, 2, 0, "Reload");
        menu.add(0, 3, 0, "Home");
        menu.add(0, 4, 0, "Clear Cache & Cookies");
        return true;
    }

    @Override public boolean onOptionsItemSelected(MenuItem item) {
        switch (item.getItemId()) {
            case 1: showProxyDialog(); return true;
            case 2: web.reload(); return true;
            case 3: web.loadUrl(HOME); return true;
            case 4:
                web.clearCache(true);
                CookieManager.getInstance().removeAllCookies(null);
                Toast.makeText(this, "Cache & cookies cleared", Toast.LENGTH_SHORT).show();
                web.loadUrl(HOME);
                return true;
        }
        return super.onOptionsItemSelected(item);
    }

    private void showProxyDialog() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (16 * getResources().getDisplayMetrics().density);
        layout.setPadding(pad, pad, pad, 0);
        EditText type = field(layout, "Type: http or socks5", prefs.getString("proxy_type", "http"));
        EditText host = field(layout, "Proxy host (empty = off)", prefs.getString("proxy_host", ""));
        EditText port = field(layout, "Proxy port", prefs.getString("proxy_port", ""));
        new AlertDialog.Builder(this)
                .setTitle("Proxy Settings (Bypass)")
                .setMessage("Route Muse AI through your own proxy for flexible connectivity. Leave host empty to disable.")
                .setView(layout)
                .setPositiveButton("Save & Reconnect", (d, w) -> {
                    String h = host.getText().toString().trim();
                    prefs.edit()
                            .putString("proxy_type", type.getText().toString().trim().toLowerCase())
                            .putString("proxy_host", h)
                            .putString("proxy_port", port.getText().toString().trim())
                            .putBoolean("proxy_enabled", !h.isEmpty())
                            .apply();
                    applyProxy(() -> { web.loadUrl(HOME); Toast.makeText(this, "Proxy saved", Toast.LENGTH_SHORT).show(); });
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    private EditText field(LinearLayout parent, String hint, String value) {
        EditText e = new EditText(this);
        e.setHint(hint);
        e.setText(value);
        parent.addView(e);
        return e;
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
