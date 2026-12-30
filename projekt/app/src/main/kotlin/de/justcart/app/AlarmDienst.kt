package de.justcart.app

import android.annotation.SuppressLint
import android.app.job.JobParameters
import android.app.job.JobService
import android.os.Handler
import android.os.Looper
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient

/** Startet die Oberfläche unsichtbar im Alarm-Modus. So gelten dort immer dieselben Regeln wie in der App. */
class AlarmDienst : JobService() {
    private var web: WebView? = null
    private var bruecke: Bruecke? = null
    private val uhr = Handler(Looper.getMainLooper())

    @SuppressLint("SetJavaScriptEnabled")
    override fun onStartJob(p: JobParameters): Boolean {
        val w = WebView(applicationContext)
        val html = Update.gespeichert(this)
        web = w
        w.settings.javaScriptEnabled = true
        w.settings.domStorageEnabled = true
        val b = Bruecke(applicationContext, w, null) { ende(p) }
        bruecke = b
        w.addJavascriptInterface(b, "JustCartNative")
        w.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest) = Seiten.liefern(applicationContext, r, html)
        }
        w.loadUrl(Seiten.START + "?alarm")
        uhr.postDelayed({ ende(p) }, 240000)
        return true
    }

    private fun aufraeumen() {
        uhr.removeCallbacksAndMessages(null)
        bruecke?.schliessen(); bruecke = null
        web?.destroy(); web = null
    }

    private fun ende(p: JobParameters) { if (web != null) { aufraeumen(); jobFinished(p, false) } }

    override fun onStopJob(p: JobParameters): Boolean { aufraeumen(); return true }
}
