package com.clave.vault

import com.clave.autofill.CredentialRules
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.util.UUID

// Version 1 vaults use the original "profile", "profiles", and "profileColors" JSON keys.
data class Credential(
    val id: String = UUID.randomUUID().toString(),
    val title: String = "",
    val username: String = "",
    val password: String = "",
    val website: String = "",
    val category: String = "Personal",
    val appPackage: String = "",
    val appSignature: String = "",
    val status: String = "saved",
    val previousPassword: String? = null,
    val updatedAt: String = Instant.now().toString(),
    val accent: AccountAccent? = null, // Legacy metadata only; account colors always follow their category.
) {
    fun toJson() = JSONObject().put("id", id).put("title", title).put("username", username)
        .put("password", password).put("website", website).put("profile", category)
        .put("appPackage", appPackage).put("appSignature", appSignature).put("status", status)
        .put("previousPassword", previousPassword).put("updatedAt", updatedAt).put("accent", accent?.name)

    companion object {
        fun fromJson(json: JSONObject) = Credential(
            id = json.getString("id"), title = json.getString("title"),
            username = json.getString("username"), password = json.getString("password"),
            website = json.optString("website"), category = json.getString("profile"),
            appPackage = json.optString("appPackage"), appSignature = json.optString("appSignature"),
            status = json.optString("status", "saved"),
            previousPassword = if (json.has("previousPassword") && !json.isNull("previousPassword")) json.getString("previousPassword") else null,
            updatedAt = json.optString("updatedAt"),
            accent = AccountAccent.fromStored(json.optString("accent")),
        )
    }
}

/** Immutable UI snapshot. Failed writes never mutate the open session or displayed entries. */
data class VaultDocument(val revision: Long, val categories: List<String>, val credentials: List<Credential>,
                         val categoryColors: Map<String, AccountAccent> = emptyMap()) {
    fun toJson() = JSONObject().put("version", 1).put("revision", revision)
        .put("profiles", JSONArray(categories)).put("credentials", JSONArray(credentials.map { it.toJson() }))
        .put("profileColors", JSONObject(categoryColors.mapValues { it.value.name }))

    fun categoryColor(name: String) = categoryColors[name] ?: AccountAccent.forCategory(name)
    fun accountColor(entry: Credential) = categoryColor(entry.category)
    fun setCategoryColor(name: String, color: AccountAccent): VaultDocument {
        require(name in categories) { "La categoría ya no existe." }
        return copy(categoryColors = categoryColors + (name to color))
    }

    fun upsert(entry: Credential): VaultDocument {
        require(entry.title.length <= 100) { "El nombre puede tener hasta 100 caracteres." }
        require(entry.username.isNotBlank() && entry.username.length <= 250) { "Introduce un usuario válido (máximo 250 caracteres)." }
        require(entry.password.isNotEmpty() && entry.password.length <= 1024) { "Introduce una contraseña (máximo 1024 caracteres)." }
        require(entry.category in categories) { "Elige una categoría existente." }
        require(entry.website.isBlank() || CredentialRules.origin(entry.website) != null) { "Usa una dirección HTTPS válida sin usuario ni puerto especial." }
        // A display label is required on disk, but users need not invent one.
        val displayTitle = entry.title.trim().ifEmpty {
            (CredentialRules.origin(entry.website)?.removePrefix("https://")
                ?: entry.appPackage.takeIf { it.isNotBlank() } ?: entry.username.trim()).take(100)
        }
        val old = credentials.firstOrNull { it.id == entry.id }
        // Editing a pending password must not silently discard the recoverable previous value.
        val updated = entry.copy(title = displayTitle, updatedAt = Instant.now().toString(),
            previousPassword = if (entry.status == "pending") old?.previousPassword ?: entry.previousPassword else null)
        return copy(credentials = if (old == null) credentials + updated else credentials.map { if (it.id == updated.id) updated else it })
    }

    fun delete(id: String) = copy(credentials = credentials.filterNot { it.id == id })

    fun confirm(id: String) = copy(credentials = credentials.map {
        if (it.id == id) it.copy(status = "saved", previousPassword = null) else it
    })

    fun restore(id: String): VaultDocument {
        val entry = credentials.first { it.id == id }
        require(entry.previousPassword != null) { "No hay una contraseña anterior guardada." }
        return upsert(entry.copy(password = entry.previousPassword, previousPassword = null, status = "saved"))
    }

    fun addCategory(input: String): VaultDocument {
        val name = input.trim()
        require(name.isNotEmpty() && name.length <= 30) { "La categoría debe tener entre 1 y 30 caracteres." }
        require(categories.size < 100) { "Máximo 100 categorías." }
        require(categories.none { it.equals(name, true) }) { "Esa categoría ya existe." }
        return copy(categories = categories + name)
    }

    fun renameCategory(old: String, input: String): VaultDocument {
        val name = input.trim()
        require(old in categories)
        require(name.isNotEmpty() && name.length <= 30) { "La categoría debe tener entre 1 y 30 caracteres." }
        require(categories.none { it != old && it.equals(name, true) }) { "Esa categoría ya existe." }
        return copy(categories = categories.map { if (it == old) name else it },
            categoryColors = (categoryColors - old) + (name to categoryColor(old)),
            credentials = credentials.map { if (it.category == old) it.copy(category = name) else it })
    }

    fun deleteCategory(name: String): VaultDocument {
        require(categories.size > 1) { "Conserva al menos una categoría." }
        require(credentials.none { it.category == name }) { "Mueve o elimina las cuentas de esta categoría primero." }
        return copy(categories = categories.filterNot { it == name }, categoryColors = categoryColors - name)
    }

    companion object {
        fun fromJson(json: JSONObject): VaultDocument {
            require(json.getInt("version") == 1)
            val categories = json.getJSONArray("profiles")
            val entries = json.getJSONArray("credentials")
            val colors = json.optJSONObject("profileColors")
            val names = (0 until categories.length()).map { categories.getString(it) }
            return VaultDocument(json.getLong("revision"),
                names, (0 until entries.length()).map { Credential.fromJson(entries.getJSONObject(it)) },
                names.mapNotNull { name -> AccountAccent.fromStored(colors?.optString(name))?.let { name to it } }.toMap())
        }
    }
}
