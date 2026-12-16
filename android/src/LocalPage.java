package io.github.giacomo84github.pineroloaffitti;

import android.content.Intent;
import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/** Origine HTTPS virtuale, servita solo dai file inclusi nell'APK. */
final class LocalPage extends WebViewClient {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    static final String HOME = ORIGIN + "/index.html";
    private final MainActivity owner;
    private final AssetManager assets;
    private final Map<String, String> headers = new HashMap<>();

    LocalPage(MainActivity owner) {
        this.owner = owner;
        assets = owner.getAssets();
        headers.put("X-Content-Type-Options", "nosniff");
        headers.put("Cache-Control", "no-store");
        headers.put("Referrer-Policy", "no-referrer");
        headers.put("Content-Security-Policy",
                "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
                "img-src 'self' data: blob: https://tile.openstreetmap.org; font-src 'self'; " +
                "connect-src 'self' https://raw.githubusercontent.com https://photon.komoot.io; manifest-src 'self'; " +
                "base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'");
    }

    private static String mime(String path) {
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".webmanifest")) return "application/manifest+json";
        return "application/json";
    }

    private static WebResourceResponse unavailable() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                null, new ByteArrayInputStream(new byte[0]));
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        if (!"https".equals(uri.getScheme()) || !"GET".equals(request.getMethod()))
            return unavailable();
        if (!"appassets.androidplatform.net".equals(uri.getEncodedAuthority())) {
            // Destinazioni facoltative per documenti, ricerca indirizzo e strade.
            if (!request.isForMainFrame() && ("raw.githubusercontent.com".equals(uri.getEncodedAuthority())
                    || ("photon.komoot.io".equals(uri.getEncodedAuthority()) && "/api/".equals(uri.getPath()))
                    || "tile.openstreetmap.org".equals(uri.getEncodedAuthority()))) return null;
            return unavailable();
        }
        String path = uri.getPath();
        if (path == null || !path.matches("/(assets/)?[a-zA-Z0-9_-]+(\\.[a-zA-Z0-9_-]+)+"))
            return unavailable();
        if (request.isForMainFrame() && !"/index.html".equals(path)) return unavailable();
        try {
            String type = mime(path);
            String charset = type.startsWith("text/") || type.contains("json") ? "UTF-8" : null;
            return new WebResourceResponse(type, charset, 200, "OK", headers,
                    assets.open("www" + path, AssetManager.ACCESS_STREAMING));
        } catch (IOException e) {
            return unavailable();
        }
    }

    @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        if (!request.isForMainFrame()) return true;
        Uri uri = request.getUrl();
        if (HOME.equals(uri.buildUpon().fragment(null).build().toString())) return false;
        if ("appassets.androidplatform.net".equals(uri.getHost())) return true;
        String scheme = uri.getScheme();
        if ("https".equals(scheme)) owner.open(new Intent(Intent.ACTION_VIEW, uri));
        if ("mailto".equals(scheme)) owner.open(new Intent(Intent.ACTION_SENDTO, uri));
        if ("tel".equals(scheme)) owner.open(new Intent(Intent.ACTION_DIAL, uri));
        return true;
    }

    @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail details) {
        owner.webUnavailable();
        return true;
    }

    @Override public void onPageFinished(WebView view, String url) {
        if (HOME.equals(url) || url.startsWith(HOME + "#")) owner.connectFiles();
    }
}
