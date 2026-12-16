package io.github.giacomo84github.pineroloaffitti;

import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import android.webkit.WebView;
import java.io.IOException;
import java.io.OutputStream;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Unico canale verso l'app, consegnato al documento principale dell'origine
 * locale. Il codice web non può scegliere percorsi né leggere file del telefono.
 */
final class FileExport {
    static final int CREATE = 3;
    private static final int LIMIT = 12 * 1024 * 1024;
    private final MainActivity owner;
    private final WebMessagePort port;
    private String name;
    private byte[] content;
    private int used;
    private boolean closed;

    FileExport(MainActivity owner, WebView web) {
        this.owner = owner;
        WebMessagePort[] pipe = web.createWebMessageChannel();
        port = pipe[0];
        port.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
            @Override public void onMessage(WebMessagePort from, WebMessage message) {
                if (!closed) receive(message.getData());
            }
        });
        web.postWebMessage(new WebMessage("pinerolo:files", new WebMessagePort[] { pipe[1] }),
                Uri.parse(LocalPage.ORIGIN));
    }

    private void receive(String data) {
        try {
            if (data == null || data.length() > 131072 || "cancel".equals(data)) {
                reset("error");
                return;
            }
            if (content == null) {
                JSONObject header = new JSONObject(data);
                name = header.getString("name");
                int size = header.getInt("size");
                if (!name.matches("[a-zA-Z0-9_][a-zA-Z0-9_+.-]{0,215}\\.(pdf|xlsx|ics|json|geojson|txt|xml|md|tsv|png|jpg)")
                        || size <= 0 || size > LIMIT) {
                    reset("error");
                    return;
                }
                content = new byte[size];
                return;
            }
            byte[] chunk = Base64.decode(data, Base64.NO_WRAP);
            if (chunk.length == 0 || chunk.length > content.length - used) {
                reset("error");
                return;
            }
            System.arraycopy(chunk, 0, content, used, chunk.length);
            used += chunk.length;
            if (used == content.length) {
                Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(mime(name))
                        .putExtra(Intent.EXTRA_TITLE, name);
                owner.startActivityForResult(save, CREATE);
            }
        } catch (IllegalArgumentException | JSONException | ActivityNotFoundException | SecurityException e) {
            reset("error");
        }
    }

    private static String mime(String filename) {
        String ext = filename.substring(filename.lastIndexOf('.') + 1);
        switch (ext) {
            case "xlsx": return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "ics": return "text/calendar";
            case "json": return "application/json";
            case "geojson": return "application/geo+json";
            case "tsv": return "text/tab-separated-values";
            case "md": return "text/markdown";
            default:
                String result = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                return result == null ? "application/octet-stream" : result;
        }
    }

    void destination(Uri uri) {
        if (uri == null || content == null || used != content.length) {
            reset("cancel");
            return;
        }
        byte[] file = content;
        String type = mime(name);
        new Thread(() -> {
            try (OutputStream out = owner.getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException();
                out.write(file);
            } catch (IOException | RuntimeException e) {
                owner.runOnUiThread(() -> reset("error"));
                return;
            }
            owner.runOnUiThread(() -> {
                if (closed) return;
                reset("ok");
                if ("application/json".equals(type) || "application/geo+json".equals(type)) {
                    owner.message("File salvato.");
                    return;
                }
                new AlertDialog.Builder(owner)
                    .setMessage("File salvato. Vuoi aprirlo?")
                    .setNegativeButton("Chiudi", null)
                    .setPositiveButton("Apri", (dialog, which) -> owner.open(new Intent(Intent.ACTION_VIEW)
                            .setDataAndType(uri, type).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)))
                    .show();
            });
        }, "salva-documento").start();
    }

    private void reset(String status) {
        content = null;
        used = 0;
        if (!closed) port.postMessage(new WebMessage(status));
    }

    void close() {
        closed = true;
        content = null;
        port.close();
    }
}
