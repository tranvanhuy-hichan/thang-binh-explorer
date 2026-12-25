package vn.thangbinh.quetoi;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int BRAND_COLOR = Color.parseColor("#0a2a1f");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // WebView cũ được chừa lề cho thanh hệ thống, phần lề đó phải cùng màu với đầu trang.
        getWindow().getDecorView().setBackgroundColor(BRAND_COLOR);
        openDownloadsOutsideApp();
        handleBackButton();
    }

    /** WebView không tự tải tệp (ví dụ lịch lễ hội .ics) nên chuyển cho trình duyệt của máy. */
    private void openDownloadsOutsideApp() {
        getBridge().getWebView().setDownloadListener((url, userAgent, disposition, mimeType, length) -> {
            Uri uri = Uri.parse(url);
            boolean isWebLink = "https".equals(uri.getScheme()) || "http".equals(uri.getScheme());
            if (!isWebLink) {
                return;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (ActivityNotFoundException error) {
                android.util.Log.w("ThangBinh", "Không có ứng dụng mở tệp", error);
            }
        });
    }

    /** Nút quay lại: về trang trước; đang ở trang đầu thì đưa ứng dụng xuống nền. */
    private void handleBackButton() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge().getWebView();
                if (webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                moveTaskToBack(true);
            }
        });
    }
}
