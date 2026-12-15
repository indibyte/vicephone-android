package com.vicephone.app;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.net.Uri;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

/**
 * Vice Phone - a self-contained, offline "in-game phone" companion.
 * The entire UI lives in assets/www and runs inside a hardened local WebView.
 * There is no network access and no data is read from the device.
 */
public class MainActivity extends Activity {

    private WebView web;
    private SharedPreferences prefs;
    private static final int REQ_IMPORT_FILE = 4242;
    private static final int MAX_IMPORT_BYTES = 1024 * 1024;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences("vicephone", MODE_PRIVATE);

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);

        // Never leave the local app: block any external navigation.
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return true;
            }
        });

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        setContentView(web);
        hideSystemBars();
        registerBackCallback();
        web.loadUrl("file:///android_asset/www/index.html");
    }

    private void toast(String msg) {
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show();
    }

    /** Result of the SAF import-file picker: read the picked JSON (capped) and hand it to JS. */
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_IMPORT_FILE || resultCode != RESULT_OK
                || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        try {
            InputStream in = getContentResolver().openInputStream(uri);
            if (in == null) { toast("Could not open import file"); return; }
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n, total = 0;
            boolean tooBig = false;
            while ((n = in.read(buf)) != -1) {
                total += n;
                if (total > MAX_IMPORT_BYTES) { tooBig = true; break; }
                bos.write(buf, 0, n);
            }
            in.close();
            if (tooBig) { toast("Import file too large (max 1 MB)"); return; }
            String text = new String(bos.toByteArray(), "UTF-8");
            if (web != null) {
                web.evaluateJavascript(
                        "window.VP&&VP.onImportFile&&VP.onImportFile("
                                + JSONObject.quote(text) + ")", null);
            }
        } catch (Exception e) {
            toast("Could not read import file");
        }
    }

    /**
     * Android 13+ (targetSdk 34) routes Back through OnBackInvokedCallback and
     * ignores onBackPressed(), which made Back exit the app from inside any
     * app screen. Registering the callback (with enableOnBackInvokedCallback
     * in the manifest) restores JS-owned navigation on new versions;
     * onBackPressed() below remains the fallback for older Android.
     */
    private void registerBackCallback() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return;
        try {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_OVERLAY,
                    new OnBackInvokedCallback() {
                        @Override
                        public void onBackInvoked() {
                            dispatchBackToJs();
                        }
                    });
        } catch (Exception e) {
            android.util.Log.w("ViceBack", "registerOnBackInvokedCallback failed", e);
        }
    }

    private void dispatchBackToJs() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript(
                "(window.handleBack && window.handleBack()) ? 'true' : 'false'",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        // WebView returns JS strings JSON-encoded, i.e. "\"true\"".
                        // Comparing with equals("true") always failed -> Back
                        // always finished the activity. Use contains().
                        android.util.Log.d("ViceBack", "handleBack -> " + value);
                        if (value == null || !value.contains("true")) {
                            finish();
                        }
                    }
                });
    }

    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @Override
    public void onBackPressed() {
        // Legacy path (Android < 13, or when predictive back is disabled):
        // let the JS app own Back; finish only at the Vice Phone home screen.
        dispatchBackToJs();
    }

    /** Small, explicit bridge. Only persistence, haptics, share and toasts. */
    private class Bridge {
        @JavascriptInterface
        public void saveState(String json) {
            prefs.edit().putString("state", json).apply();
        }

        @JavascriptInterface
        public String loadState() {
            return prefs.getString("state", null);
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                Vibrator v = (Vibrator) getSystemService(VIBRATOR_SERVICE);
                if (v == null) return;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    v.vibrate(VibrationEffect.createOneShot(ms,
                            VibrationEffect.DEFAULT_AMPLITUDE));
                } else {
                    v.vibrate(ms);
                }
            } catch (Exception ignored) {
            }
        }

        @JavascriptInterface
        public void toast(final String msg) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "Share"));
                }
            });
        }

        /** Open the system file picker for a Vice Phone import JSON (SAF: no permission needed). */
        @JavascriptInterface
        public void pickImportFile() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                        i.addCategory(Intent.CATEGORY_OPENABLE);
                        i.setType("*/*");
                        i.putExtra(Intent.EXTRA_MIME_TYPES,
                                new String[]{"application/json", "text/plain"});
                        startActivityForResult(i, REQ_IMPORT_FILE);
                    } catch (Exception e) {
                        toast("No file picker available");
                    }
                }
            });
        }

        @JavascriptInterface
        public String platform() {
            return "android";
        }

        @JavascriptInterface
        public void exit() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    finish();
                }
            });
        }
    }
}
