package io.github.giacomo84github.pineroloaffitti;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private static final int IMPORT = 1, LOCATE = 2;
    private WebView web;
    private FileExport files;
    private ValueCallback<Uri[]> filePicker;
    private GeolocationPermissions.Callback location;
    private String locationOrigin;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        // Se WebView è disattivata, il telefono deve poter mostrare le istruzioni
        // per riattivarla anche senza caricare l'interfaccia web.
        if (WebView.getCurrentWebViewPackage() == null) {
            webUnavailable();
            return;
        }
        try {
            web = new WebView(this);
        } catch (RuntimeException unavailable) {
            webUnavailable();
            return;
        }
        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setGeolocationEnabled(true);
        settings.setUserAgentString(settings.getUserAgentString() + " PineroloAffitti/1.0");
        web.setWebViewClient(new LocalPage(this));
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> result,
                                                       FileChooserParams params) {
                if (filePicker != null) filePicker.onReceiveValue(null);
                filePicker = result;
                Intent choose = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(choose, IMPORT);
                } catch (ActivityNotFoundException e) {
                    deliverImport(null);
                    message("Selettore di file non disponibile.");
                }
                return true;
            }

            @Override public void onGeolocationPermissionsShowPrompt(String origin,
                    GeolocationPermissions.Callback callback) {
                if (!LocalPage.ORIGIN.equals(origin) && !(LocalPage.ORIGIN + "/").equals(origin)) {
                    callback.invoke(origin, false, false);
                    return;
                }
                finishLocation(false);
                location = callback;
                locationOrigin = origin;
                if (hasLocation()) finishLocation(true);
                else requestPermissions(new String[] { Manifest.permission.ACCESS_COARSE_LOCATION,
                        Manifest.permission.ACCESS_FINE_LOCATION }, LOCATE);
            }

            @Override public void onGeolocationPermissionsHidePrompt() { finishLocation(false); }
        });
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        web.loadUrl(LocalPage.HOME);
    }

    void connectFiles() {
        if (web != null && files == null) files = new FileExport(this, web);
    }

    void message(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    void open(Intent intent) {
        try {
            startActivity(intent);
        } catch (ActivityNotFoundException | SecurityException e) {
            message("Non trovo un’app adatta per aprire il collegamento o il file.");
        }
    }

    private boolean hasLocation() {
        return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                == PackageManager.PERMISSION_GRANTED;
    }

    private void finishLocation(boolean allowed) {
        if (location != null) {
            location.invoke(locationOrigin, allowed, false);
            location = null;
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        super.onRequestPermissionsResult(code, names, results);
        if (code == LOCATE) finishLocation(hasLocation());
    }

    private void deliverImport(Uri uri) {
        if (filePicker == null) return;
        filePicker.onReceiveValue(uri == null ? null : new Uri[] { uri });
        filePicker = null;
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (request == IMPORT) deliverImport(uri);
        if (request == FileExport.CREATE && files != null) files.destination(uri);
    }

    private void goBack() {
        if (web == null) {
            finish();
            return;
        }
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');"
                + "if(!d)return false;d.close();return true;})()", closed -> {
            if (web == null || "true".equals(closed)) return;
            if (web.canGoBack()) web.goBack();
            else moveTaskToBack(true);
        });
    }

    @Override public void onBackPressed() { goBack(); }

    private void releaseWeb() {
        if (files != null) {
            files.close();
            files = null;
        }
        if (web != null) {
            ((ViewGroup)web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
    }

    void webUnavailable() {
        filePicker = null;
        location = null;
        releaseWeb();
        if (isFinishing() || isDestroyed()) return;
        new AlertDialog.Builder(this)
                .setTitle("Pinerolo Affitti")
                .setMessage("Android non riesce a mostrare l’app. Riprova. Se il problema continua, "
                        + "aggiorna Android System WebView e Chrome. Non disinstallare Pinerolo Affitti "
                        + "per conservare le pratiche salvate.")
                .setPositiveButton("Riprova", (dialog, which) -> recreate())
                .setNegativeButton("Chiudi", (dialog, which) -> finish())
                .setOnCancelListener(dialog -> finish())
                .show();
    }

    @Override protected void onDestroy() {
        deliverImport(null);
        finishLocation(false);
        releaseWeb();
        super.onDestroy();
    }
}
