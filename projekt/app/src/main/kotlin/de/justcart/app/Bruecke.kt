package de.justcart.app

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobScheduler
import android.content.ComponentName
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import android.webkit.JavascriptInterface
import android.webkit.WebView
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

/** Alles, was die Oberfläche vom Handy braucht. `app` fehlt, wenn nur der Preisalarm im Hintergrund läuft. */
class Bruecke(private val c: Context, private val web: WebView, private val app: MainActivity?, private val ende: () -> Unit = {}) {
    private val haupt = Handler(Looper.getMainLooper())
    private val pool = Executors.newFixedThreadPool(6)
    private val antworten = ConcurrentHashMap<String, String>()
    @Volatile private var zu = false

    fun schliessen() { zu = true; pool.shutdownNow() }

    private fun datei(n: String): File? = if (Regex("[a-z_]{1,20}").matches(n)) File(c.filesDir, "$n.json") else null

    @JavascriptInterface fun lies(n: String): String = try { val f = datei(n); if (f != null && f.exists()) f.readText() else "" } catch (e: Exception) { "" }

    @JavascriptInterface fun schreib(n: String, t: String): Boolean {
        val f = datei(n) ?: return false
        return try {
            synchronized(SPERRE) {
                val neu = File(c.filesDir, "$n.neu")
                FileOutputStream(neu).use { it.write(t.toByteArray()); it.fd.sync() }
                if (n == "daten" && f.exists()) f.copyTo(File(c.filesDir, "daten_alt.json"), true)
                neu.renameTo(f)
            }
        } catch (e: Exception) { false }
    }

    private fun erlaubt(u: URL) = u.protocol == "https" && LAEDEN.any { u.host == it || u.host.endsWith(".$it") }

    /** Lädt eine Preisseite. Danach ruft die Oberfläche den Text mit abholen() ab. */
    @JavascriptInterface fun holen(id: String, adresse: String) {
        if (zu || !Regex("[a-z0-9]{1,12}").matches(id)) return
        pool.execute {
            var status = 0
            try {
                val u = URL(adresse)
                if (erlaubt(u)) {
                    val v = u.openConnection() as HttpURLConnection
                    v.connectTimeout = 15000
                    v.readTimeout = 30000
                    v.setRequestProperty("User-Agent", "JustCart/1.0 (Android)")
                    v.setRequestProperty("Accept-Language", "de-DE,de")
                    try {
                        status = v.responseCode
                        if (status == 200 && erlaubt(v.url)) {
                            antworten[id] = lesen(v)
                        } else if (status == 200) status = 0
                    } finally { v.disconnect() }
                }
            } catch (e: Exception) { status = 0 }
            haupt.post { if (!zu) web.evaluateJavascript("jcAntwort('$id',$status)", null) }
        }
    }

    /** Speicher für geteilte Kassenbons. Nur diese eine Adresse, nur die zwei Funktionen aus server/supabase.sql. Antwort wie bei holen(). */
    @JavascriptInterface fun server(id: String, funktion: String, schluessel: String, json: String) {
        if (zu || !Regex("[a-z0-9]{1,12}").matches(id)) return
        pool.execute {
            var status = 0
            try {
                if (funktion in SERVER_FUNKTIONEN && Regex("[A-Za-z0-9_.-]{1,300}").matches(schluessel) && json.length < 30000) {
                    val v = URL(SERVER + funktion).openConnection() as HttpURLConnection
                    v.connectTimeout = 15000
                    v.readTimeout = 30000
                    v.instanceFollowRedirects = false
                    v.requestMethod = "POST"
                    v.doOutput = true
                    v.setRequestProperty("apikey", schluessel)
                    v.setRequestProperty("Content-Type", "application/json")
                    v.setRequestProperty("User-Agent", "JustCart/1.0 (Android)")
                    try {
                        v.outputStream.use { it.write(json.toByteArray()) }
                        status = v.responseCode
                        if (status == 200) antworten[id] = lesen(v)
                    } finally { v.disconnect() }
                }
            } catch (e: Exception) { status = 0 }
            haupt.post { if (!zu) web.evaluateJavascript("jcAntwort('$id',$status)", null) }
        }
    }

    private fun lesen(v: HttpURLConnection): String {
        val aus = ByteArrayOutputStream()
        v.inputStream.use { ein ->
            val b = ByteArray(32768)
            while (true) {
                val n = ein.read(b)
                if (n < 0) break
                aus.write(b, 0, n)
                if (aus.size() > MAX) throw IllegalStateException("zu gross")
            }
        }
        return aus.toString("UTF-8")
    }

    @JavascriptInterface fun abholen(id: String): String = antworten.remove(id) ?: ""

    @JavascriptInterface fun teilen(t: String) {
        haupt.post { app?.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)) }
    }

    @JavascriptInterface fun farbe(f: String, hell: Boolean) { if (Regex("#[0-9a-fA-F]{6}").matches(f)) haupt.post { app?.farbe(f, hell) } }
    @JavascriptInterface fun wach(an: Boolean) { haupt.post { app?.wach(an) } }
    @JavascriptInterface fun fotoWeg() { haupt.post { app?.fotoWeg() } }
    @JavascriptInterface fun updateSuchen() { app?.updateSuchen(true) }
    @JavascriptInterface fun erlaubnis() { haupt.post { app?.meldungenErlauben() } }
    @JavascriptInterface fun fertig() { haupt.post { ende() } }

    /** Preisalarm: etwa einmal am Tag, nur mit Internet, bleibt nach einem Neustart erhalten */
    @JavascriptInterface fun alarm(an: Boolean) {
        val s = c.getSystemService(JobScheduler::class.java)
        if (!an) { s.cancel(JOB); return }
        if (s.getPendingJob(JOB) != null) return
        s.schedule(JobInfo.Builder(JOB, ComponentName(c, AlarmDienst::class.java)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPeriodic(20 * 3600000L).setPersisted(true).build())
    }

    @JavascriptInterface fun melde(nr: Int, titel: String, text: String): Boolean {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
        val m = c.getSystemService(NotificationManager::class.java)
        m.createNotificationChannel(NotificationChannel("angebote", "Preisalarm", NotificationManager.IMPORTANCE_DEFAULT))
        val auf = PendingIntent.getActivity(c, 0, Intent(c, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        m.notify(nr, android.app.Notification.Builder(c, "angebote").setSmallIcon(R.drawable.ic_meldung).setContentTitle(titel).setContentText(text)
            .setStyle(android.app.Notification.BigTextStyle().bigText(text)).setContentIntent(auf).setAutoCancel(true).build())
        return true
    }

    @JavascriptInterface fun sichern(name: String, text: String): Boolean = try {
        val w = ContentValues().apply {
            put(MediaStore.MediaColumns.DISPLAY_NAME, name)
            put(MediaStore.MediaColumns.MIME_TYPE, "application/json")
            put(MediaStore.MediaColumns.RELATIVE_PATH, "Documents/JustCart")
        }
        val uri = c.contentResolver.insert(MediaStore.Files.getContentUri("external"), w)!!
        c.contentResolver.openOutputStream(uri)!!.use { it.write(text.toByteArray()) }
        true
    } catch (e: Exception) { false }

    companion object {
        const val JOB = 7
        private const val MAX = 15000000
        private val SPERRE = Any()
        // Auch Läden, die noch nicht ausgelesen werden: So reicht später ein Update ohne neue APK
        private const val SERVER = "https://qfthudqxzqwcbtqjuawr.supabase.co/rest/v1/rpc/"
        private val SERVER_FUNKTIONEN = setOf("bon_teilen", "bons_lesen")
        private val LAEDEN = listOf("penny.de", "aldi-nord.de", "aldi-sued.de", "kaufland.de", "lidl.de", "leaflets.schwarz", "edeka.de", "marktkauf.de",
            "netto-online.de", "netto.de", "rewe.de", "norma-online.de", "globus.de", "dm.de", "rossmann.de", "openfoodfacts.org", "xjustsmileee.github.io")
    }
}
