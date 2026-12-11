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
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int FILE_CHOOSER_REQUEST = 2048;
    private static final int REPORT_SAVE_REQUEST = 2049;
    private byte[] pendingReportBytes;
    private String pendingReportMime;
    private String pendingReportName;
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
                if ("https".equals(uri.getScheme()) && "mohsen7n23-netizen.github.io".equals(host)) {
                    return false;
                }
                if ("https".equals(uri.getScheme()) && host != null) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                    return true;
                }
                return true;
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
                if (encoded == null || encoded.length() > 24 * 1024 * 1024) return false;
                byte[] data = Base64.decode(encoded, Base64.DEFAULT);
                String safeName = (fileName == null || fileName.trim().isEmpty()) ? "school-report" : fileName;
                pendingReportBytes = data;
                pendingReportName = safeName;
                pendingReportMime = (mimeType == null) ? "application/octet-stream" : mimeType;
                runOnUiThread(() -> {
                    try {
                        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType(pendingReportMime);
                        intent.putExtra(Intent.EXTRA_TITLE, pendingReportName);
                        startActivityForResult(intent, REPORT_SAVE_REQUEST);
                    } catch (Exception e) {
                        pendingReportBytes = null;
                        notifyReportSave(false, "باز کردن پنجره انتخاب محل ذخیره ممکن نشد.");
                    }
                });
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }

    private void notifyReportSave(boolean success, String message) {
        if (webView != null) {
            String script = "if(window.onAndroidReportSaveResult)window.onAndroidReportSaveResult("
                    + success + "," + JSONObject.quote(message) + ")";
            runOnUiThread(() -> webView.evaluateJavascript(script, null));
        }
        runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_LONG).show());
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
        if (requestCode == REPORT_SAVE_REQUEST) {
            boolean saved = false;
            String message = "ذخیره کارنامه لغو شد.";
            try {
                if (resultCode == RESULT_OK && data != null && data.getData() != null && pendingReportBytes != null) {
                    try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "w")) {
                        if (out == null) throw new IllegalStateException("Output stream unavailable");
                        out.write(pendingReportBytes);
                        out.flush();
                    }
                    saved = true;
                    message = "کارنامه در محل انتخاب‌شده ذخیره شد.";
                }
            } catch (Exception e) {
                message = "ذخیره فایل انجام نشد؛ لطفاً محل دیگری انتخاب کنید.";
            } finally {
                pendingReportBytes = null;
                pendingReportName = null;
                pendingReportMime = null;
            }
            notifyReportSave(saved, message);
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
