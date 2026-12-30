package de.justcart.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout

class MainActivity : Activity() {
    private lateinit var web: WebView
    private lateinit var rahmen: FrameLayout
    private lateinit var bruecke: Bruecke
    @Volatile private var bereit = false
    @Volatile private var updateWartet = false
    @Volatile private var html: String? = null // geladenes Update, sonst gilt die eingebaute Version
    private var auswahl: ValueCallback<Array<Uri>>? = null
    private var kamera: PermissionRequest? = null
    private var foto: Uri? = null

    private fun prefs() = getSharedPreferences("app", Context.MODE_PRIVATE)
    private fun darf(r: String) = checkSelfPermission(r) == PackageManager.PERMISSION_GRANTED

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(false)
        fotoWeg() // falls beim letzten Mal eins liegen blieb
        rahmen = FrameLayout(this)
        rahmen.setBackgroundColor(getColor(R.color.grund))
        web = WebView(this)
        web.setBackgroundColor(Color.TRANSPARENT)
        web.overScrollMode = View.OVER_SCROLL_NEVER
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        bruecke = Bruecke(applicationContext, web, this)
        web.addJavascriptInterface(bruecke, "JustCartNative")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest) = true
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest) = Seiten.liefern(applicationContext, r, html)
            override fun onPageFinished(v: WebView, url: String) {
                bereit = true
                // Startet ein Update nicht richtig, geht es mit der eingebauten Version weiter.
                if (html != null) v.evaluateJavascript("typeof justcartBack") {
                    if (it != "\"function\"" && html != null) { Update.verwerfen(this@MainActivity); seiteLaden() }
                }
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(r: PermissionRequest) {
                if (r.origin.host != Seiten.HOST || !r.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) { r.deny(); return }
                if (darf(Manifest.permission.CAMERA)) r.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                else { kamera = r; requestPermissions(arrayOf(Manifest.permission.CAMERA), 2) }
            }
            override fun onPermissionRequestCanceled(r: PermissionRequest) { if (kamera == r) kamera = null }
            override fun onShowFileChooser(v: WebView, antwort: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                auswahl?.onReceiveValue(null)
                auswahl = antwort
                if (p.isCaptureEnabled) {
                    if (darf(Manifest.permission.CAMERA)) fotoMachen() else requestPermissions(arrayOf(Manifest.permission.CAMERA), 4)
                    return true
                }
                val art = if (p.acceptTypes.any { it.startsWith("image") }) "image/*" else "*/*"
                return try {
                    @Suppress("DEPRECATION")
                    startActivityForResult(Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(art), 1)
                    true
                } catch (e: Exception) { auswahl = null; false }
            }
        }
        rahmen.addView(web)
        setContentView(rahmen)
        rahmen.setOnApplyWindowInsetsListener { v, i ->
            if (Build.VERSION.SDK_INT >= 30) {
                val s = i.getInsets(WindowInsets.Type.systemBars() or WindowInsets.Type.ime() or WindowInsets.Type.displayCutout())
                v.setPadding(s.left, s.top, s.right, s.bottom)
                WindowInsets.CONSUMED
            } else {
                @Suppress("DEPRECATION")
                v.setPadding(i.systemWindowInsetLeft, i.systemWindowInsetTop, i.systemWindowInsetRight, i.systemWindowInsetBottom)
                @Suppress("DEPRECATION")
                i.consumeSystemWindowInsets()
            }
        }
        seiteLaden()
    }

    private fun seiteLaden() {
        bereit = false
        updateWartet = false
        html = Update.gespeichert(this)
        web.loadUrl(Seiten.START)
    }

    fun updateSuchen(vonHand: Boolean) {
        Thread {
            val s = Update.suchen(applicationContext, vonHand)
            if (s == "neu") updateWartet = true
            runOnUiThread {
                if (isDestroyed || !vonHand) return@runOnUiThread
                if (updateWartet) seiteLaden()
                else if (bereit) web.evaluateJavascript("justcartUpdate('$s')", null)
            }
        }.start()
    }

    private fun fotoMachen() {
        try {
            fotoWeg()
            val w = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, "JustCart-Bon-${System.currentTimeMillis()}.jpg")
                put(MediaStore.MediaColumns.MIME_TYPE, "image/jpeg")
                put(MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/JustCart")
            }
            val u = contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, w)!!
            foto = u
            prefs().edit().putString("foto", u.toString()).apply()
            @Suppress("DEPRECATION")
            startActivityForResult(Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u)
                .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION), 3)
        } catch (e: Exception) { fotoWeg(); auswahl?.onReceiveValue(null); auswahl = null }
    }

    /** Das Bon-Foto wird nur kurz gebraucht und danach gelöscht. */
    fun fotoWeg() {
        val u = prefs().getString("foto", null) ?: return
        try { contentResolver.delete(Uri.parse(u), null, null) } catch (e: Exception) { }
        prefs().edit().remove("foto").apply()
        foto = null
    }

    fun meldungenErlauben() {
        if (Build.VERSION.SDK_INT >= 33 && !darf(Manifest.permission.POST_NOTIFICATIONS)) requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 5)
    }

    fun wach(an: Boolean) {
        if (an) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    fun farbe(f: String, hell: Boolean) {
        rahmen.setBackgroundColor(Color.parseColor(f))
        if (Build.VERSION.SDK_INT >= 30) {
            val m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            window.insetsController?.setSystemBarsAppearance(if (hell) m else 0, m)
        }
    }

    override fun onRequestPermissionsResult(code: Int, rechte: Array<out String>, r: IntArray) {
        val ja = r.isNotEmpty() && r[0] == PackageManager.PERMISSION_GRANTED
        if (code == 2) { val k = kamera; kamera = null; if (ja) k?.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else k?.deny() }
        if (code == 4) { if (ja) fotoMachen() else { auswahl?.onReceiveValue(null); auswahl = null } }
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        updateSuchen(false)
    }

    /** Ein geladenes Update wird erst übernommen, wenn die App im Hintergrund und kein Fenster offen ist. */
    override fun onStop() {
        super.onStop()
        if (updateWartet && bereit) web.evaluateJavascript("justcartFrei()") { if (it == "true" && updateWartet) seiteLaden() }
    }

    override fun onDestroy() {
        bruecke.schliessen()
        rahmen.removeAllViews()
        web.destroy()
        super.onDestroy()
    }

    @Deprecated("Einfacher Weg ohne Zusatzbibliothek")
    override fun onBackPressed() {
        web.evaluateJavascript("justcartBack()") { if (it != "true") moveTaskToBack(true) }
    }

    @Deprecated("Einfacher Weg ohne Zusatzbibliothek")
    override fun onActivityResult(code: Int, ergebnis: Int, daten: Intent?) {
        if (code != 1 && code != 3) return
        val u = if (ergebnis != RESULT_OK) null else if (code == 3) foto ?: prefs().getString("foto", null)?.let { Uri.parse(it) } else daten?.data
        if (code == 3 && u == null) fotoWeg()
        auswahl?.onReceiveValue(if (u != null) arrayOf(u) else null)
        auswahl = null
    }
}
