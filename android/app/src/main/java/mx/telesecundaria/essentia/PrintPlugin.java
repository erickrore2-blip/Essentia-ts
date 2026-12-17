package mx.telesecundaria.essentia;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Imprime una página HTML con el menú de impresión de Android (impresoras o "Guardar como PDF"). */
@CapacitorPlugin(name = "Printer")
public class PrintPlugin extends Plugin {
    private WebView printView; // se guarda para que no se libere antes de imprimir

    @PluginMethod
    public void print(PluginCall call) {
        final String html = call.getString("html", "");
        final String name = call.getString("name", "Essentia-Ts");
        getActivity().runOnUiThread(() -> {
            try {
                WebView view = new WebView(getContext());
                view.getSettings().setJavaScriptEnabled(false);
                view.setWebViewClient(new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView v, String url) {
                        PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                        PrintDocumentAdapter adapter = v.createPrintDocumentAdapter(name);
                        PrintAttributes attrs = new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.NA_LETTER)
                            .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                            .build();
                        pm.print(name, adapter, attrs);
                        call.resolve();
                    }
                });
                view.loadDataWithBaseURL("https://localhost/", html, "text/html", "UTF-8", null);
                printView = view;
            } catch (Exception e) {
                call.reject("No se pudo abrir la impresión: " + e.getMessage());
            }
        });
    }
}
