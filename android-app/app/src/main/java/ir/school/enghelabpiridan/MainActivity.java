package ir.school.enghelabpiridan;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.webkit.CookieManager;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.content.ContentValues;
import android.widget.Toast;
import java.io.OutputStream;
import java.io.File;
import java.io.FileOutputStream;
import android.util.Base64;

public class MainActivity extends Activity {
    private static final int FILE_CHOOSER_REQUEST = 2048;
    private static final String SITE_URL = "https://mohsen7n23-netizen.github.io/geometry-game/";
    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private boolean showingWelcome = true;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(13, 43, 72));
        getWindow().setNavigationBarColor(Color.rgb(13, 43, 72));
        buildWebView();
        if (savedInstanceState != null && savedInstanceState.getBoolean("web_open", false)) {
            showingWelcome = false;
            webView.restoreState(savedInstanceState);
            setContentView(webView);
        } else {
            showWelcome();
        }
    }

    private GradientDrawable rounded(int color, int radiusDp) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(radiusDp * getResources().getDisplayMetrics().density);
        return d;
    }

    private TextView label(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setTypeface(Typeface.create("sans-serif", bold ? Typeface.BOLD : Typeface.NORMAL));
        t.setIncludeFontPadding(true);
        return t;
    }

    private void showWelcome() {
        showingWelcome = true;
        FrameLayout root = new FrameLayout(this);
        GradientDrawable bg = new GradientDrawable(GradientDrawable.Orientation.TL_BR,
                new int[]{Color.rgb(12, 39, 68), Color.rgb(18, 79, 105), Color.rgb(22, 116, 119)});
        root.setBackground(bg);

        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setGravity(Gravity.CENTER);
        content.setPadding(dp(28), dp(24), dp(28), dp(56));

        ImageView logo = new ImageView(this);
        logo.setImageResource(ir.school.enghelabpiridan.R.drawable.ic_school_launcher);
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        LinearLayout.LayoutParams logoParams = new LinearLayout.LayoutParams(dp(142), dp(142));
        logoParams.gravity = Gravity.CENTER;
        logoParams.bottomMargin = dp(24);
        content.addView(logo, logoParams);

        TextView title = label("مدرسه هوشمند\nانقلاب پیری‌دن", 27, Color.WHITE, true);
        title.setLineSpacing(dp(5), 1.0f);
        content.addView(title, new LinearLayout.LayoutParams(-1, -2));

        TextView subtitle = label("یادگیری • آموزش • پیشرفت", 15, 0xFFE0F4F4, false);
        LinearLayout.LayoutParams subParams = new LinearLayout.LayoutParams(-1, -2);
        subParams.topMargin = dp(13);
        subParams.bottomMargin = dp(38);
        content.addView(subtitle, subParams);

        TextView enter = label("ورود به سامانه", 17, 0xFF103B56, true);
        enter.setBackground(rounded(0xFFFFFFFF, 18));
        enter.setElevation(dp(5));
        enter.setPadding(dp(28), dp(15), dp(28), dp(15));
        enter.setOnClickListener(v -> openWebsite());
        LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(-1, -2);
        buttonParams.leftMargin = dp(10);
        buttonParams.rightMargin = dp(10);
        content.addView(enter, buttonParams);

        FrameLayout.LayoutParams contentParams = new FrameLayout.LayoutParams(-1, -1);
        root.addView(content, contentParams);

        TextView creator = label("طراحی و توسعه: محسن آرامش", 10, 0xFFB9D5DD, false);
        FrameLayout.LayoutParams creatorParams = new FrameLayout.LayoutParams(-1, dp(38), Gravity.BOTTOM);
        creatorParams.bottomMargin = dp(5);
        root.addView(creator, creatorParams);

        setContentView(root);
    }

    private void buildWebView() {
        webView = new WebView(this);
        webView.setBackgroundColor(0xFFF5F8FC);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.addJavascriptInterface(new ReportFileBridge(), "AndroidReportBridge");
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setDatabaseEnabled(true);
        webView.getSettings().setLoadsImagesAutomatically(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(true);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if (host != null && (host.equals("mohsen7n23-netizen.github.io") || host.endsWith(".supabase.co"))) {
                    return false;
                }
                if ("https".equals(uri.getScheme()) && host != null) {
                    view.loadUrl(uri.toString());
                    return true;
                }
                return false;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    startActivityForResult(params.createIntent(), FILE_CHOOSER_REQUEST);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });
    }

    private class ReportFileBridge {
        @JavascriptInterface
        public boolean saveBase64File(String encoded, String fileName, String mimeType) {
            try {
                byte[] data = Base64.decode(encoded, Base64.DEFAULT);
                String safeName = fileName == null ? "school-report" : fileName.replaceAll("[^\\p{L}\\p{N}._-]", "_");
                if (safeName.isEmpty()) safeName = "school-report";
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, mimeType == null ? "application/octet-stream" : mimeType);
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/SchoolReports");
                    values.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) throw new IllegalStateException("MediaStore insert failed");
                    try {
                        try (OutputStream out = getContentResolver().openOutputStream(uri, "w")) {
                            if (out == null) throw new IllegalStateException("Output stream unavailable");
                            out.write(data);
                            out.flush();
                        }
                        ContentValues complete = new ContentValues();
                        complete.put(MediaStore.MediaColumns.IS_PENDING, 0);
                        if (getContentResolver().update(uri, complete, null, null) <= 0) {
                            throw new IllegalStateException("Could not finalize saved file");
                        }
                    } catch (Exception writeError) {
                        getContentResolver().delete(uri, null, null);
                        throw writeError;
                    }
                } else {
                    File dir = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "SchoolReports");
                    if (!dir.exists() && !dir.mkdirs()) return false;
                    try (FileOutputStream out = new FileOutputStream(new File(dir, fileName))) { out.write(data); }
                }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "کارنامه ذخیره شد", Toast.LENGTH_LONG).show()); return true;
            } catch (Exception e) { runOnUiThread(() -> Toast.makeText(MainActivity.this, "ذخیره فایل ناموفق بود", Toast.LENGTH_LONG).show()); return false; }
        }
    }
    private void openWebsite() {
        showingWelcome = false;
        setContentView(webView);
        if (webView.getUrl() == null) webView.loadUrl(SITE_URL);
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_CHOOSER_REQUEST && fileCallback != null) {
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (!showingWelcome && webView != null && webView.canGoBack()) {
            webView.goBack();
        } else if (!showingWelcome) {
            showWelcome();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null && !showingWelcome) {
            webView.saveState(outState);
            outState.putBoolean("web_open", true);
        }
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (fileCallback != null) fileCallback.onReceiveValue(null);
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
        }
        super.onDestroy();
    }
}
