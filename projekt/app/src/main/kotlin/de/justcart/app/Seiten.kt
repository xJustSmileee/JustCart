package de.justcart.app

import android.content.Context
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.InputStream

/** Gibt der Oberfläche ihre eigenen Dateien. Alles andere aus dem Internet ist für sie gesperrt. */
object Seiten {
    const val HOST = "appassets.androidplatform.net" // von Google dafür reserviert, führt nie ins Internet
    const val START = "https://$HOST/index.html"

    private fun antwort(typ: String, status: Int, grund: String, ein: InputStream) =
        WebResourceResponse(typ, "utf-8", status, grund, mapOf("Cache-Control" to "no-store"), ein)

    fun liefern(c: Context, r: WebResourceRequest, html: String?): WebResourceResponse? {
        val u = r.url
        if (u.scheme == "blob" || u.scheme == "data") return null
        val leer = ByteArrayInputStream(ByteArray(0))
        if (u.scheme != "https" || u.host != HOST) return antwort("text/plain", 403, "Gesperrt", leer)
        val pfad = (u.path ?: "").trimStart('/')
        if (pfad == "index.html" && html != null) return antwort("text/html", 200, "OK", ByteArrayInputStream(html.toByteArray()))
        return try {
            val typ = when (pfad.substringAfterLast('.')) { "html" -> "text/html"; "js" -> "text/javascript"; else -> "text/plain" }
            antwort(typ, 200, "OK", c.assets.open(pfad))
        } catch (e: Exception) { antwort("text/plain", 404, "Fehlt", leer) }
    }
}
