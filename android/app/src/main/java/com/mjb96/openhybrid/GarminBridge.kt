package com.mjb96.openhybrid

import android.app.Activity
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.garmin.android.connectiq.ConnectIQ
import com.garmin.android.connectiq.IQApp
import com.garmin.android.connectiq.IQDevice
import com.garmin.android.connectiq.exception.InvalidStateException
import com.garmin.android.connectiq.exception.ServiceUnavailableException
import org.json.JSONArray
import org.json.JSONObject

/**
 * Android companion transport for OpenHybrid's Garmin Connect IQ watch app.
 *
 * This bridge uses the official Garmin Connect IQ Companion App SDK and owns no
 * workout data: the WebView's durable `appState.garmin` outbox/receipt ledger is
 * authoritative, and this class only discovers/links the watch, forwards
 * validated protocol-v2 envelopes and surfaces status/events.
 *
 * Security boundaries:
 *   - every method checks the WebView is still on the exact trusted app origin;
 *   - callback ids go through BridgeSafe.callbackId and callback/event scripts
 *     through BridgeSafe.callbackScript/eventScript escaping;
 *   - outbound JSON and inbound watch dictionaries are bounded by GarminSafe;
 *   - the only app id, message types and device selectors accepted are ours;
 *   - status/events never include workout payloads in errors or logs.
 */
class GarminBridge(
    private val activity: Activity,
    private val webView: WebView,
) {
    private data class DeviceEntry(
        val device: IQDevice,
        var status: IQDevice.IQDeviceStatus,
        var partNumber: String?,
        var appInstalled: Boolean?,
    )

    private data class PendingConnect(val callbackId: String, val requestedDevice: Long?)

    private val mainHandler = Handler(Looper.getMainLooper())
    private val knownDevices = LinkedHashMap<Long, DeviceEntry>()
    private val pendingConnects = ArrayList<PendingConnect>()

    private var connectIQ: ConnectIQ? = null
    private var sdkState: String = "not_initialized"
    private var garminConnect: String = "unknown"
    private var lastError: String? = null
    private var selectedDeviceId: Long? = null
    private var released = false

    private val sdkListener = object : ConnectIQ.ConnectIQListener {
        override fun onSdkReady() {
            mainHandler.post { handleSdkReady() }
        }

        override fun onInitializeError(errStatus: ConnectIQ.IQSdkErrorStatus?) {
            mainHandler.post { handleInitializeError(errStatus) }
        }

        override fun onSdkShutDown() {
            mainHandler.post {
                if (released) return@post
                sdkState = "not_initialized"
                emitStatusEvent()
            }
        }
    }

    private val deviceListener = ConnectIQ.IQDeviceEventListener { device, status ->
        mainHandler.post { handleDeviceStatus(device, status) }
    }

    private val appEventListener = ConnectIQ.IQApplicationEventListener { device, app, message, status ->
        mainHandler.post { handleIncomingMessage(device, app, message, status) }
    }

    // ── JavaScript bridge (narrow, fixed method set) ─────────────────────────

    @JavascriptInterface
    fun status(callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            resolve(id, statusObject().toString())
        }
    }

    @JavascriptInterface
    fun connect(deviceId: String?, callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            val requestedText = deviceId?.trim().orEmpty()
            val requested: Long?
            if (requestedText.isEmpty()) {
                requested = null
            } else {
                val canonical = GarminSafe.canonicalDeviceId(requestedText)
                if (canonical == null) {
                    resolve(id, errorJson("invalid-device"))
                    return@post
                }
                requested = canonical.toLong()
            }
            if (requested != null) selectedDeviceId = requested
            if (sdkState == "ready" && connectIQ != null) {
                performConnect(id, requested)
            } else {
                pendingConnects.add(PendingConnect(id, requested))
                startSdkInitialize()
            }
        }
    }

    @JavascriptInterface
    fun disconnect(callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            tearDownSdk(resolvePending = true)
            emitStatusEvent()
            resolve(id, JSONObject().put("ok", true).toString())
        }
    }

    @JavascriptInterface
    fun refresh(callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            val sdk = connectIQ
            if (sdkState != "ready" || sdk == null) {
                resolve(id, errorJson("not-ready"))
                return@post
            }
            if (!reloadDevices(sdk)) {
                emitStatusEvent()
                resolve(id, errorJson(failureReason()))
                return@post
            }
            registerEvents(sdk)
            queryAppInfo(sdk)
            emitStatusEvent()
            emitDevicesEvent()
            resolve(id, JSONObject().apply {
                put("ok", true)
                put("devices", devicesArray())
            }.toString())
        }
    }

    @JavascriptInterface
    fun selectDevice(deviceId: String?, callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            val canonical = GarminSafe.canonicalDeviceId(deviceId)
            if (canonical == null) {
                resolve(id, errorJson("invalid-device"))
                return@post
            }
            selectedDeviceId = canonical.toLong()
            val sdk = connectIQ
            if (sdkState == "ready" && sdk != null) {
                registerEvents(sdk)
                queryAppInfo(sdk)
                emitStatusEvent()
                emitDevicesEvent()
            }
            resolve(id, JSONObject().put("ok", true).toString())
        }
    }

    @JavascriptInterface
    fun openApp(callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            val sdk = connectIQ
            if (sdkState != "ready" || sdk == null) {
                resolve(id, errorJson("not-ready"))
                return@post
            }
            val entry = selectedEntry()
            if (entry == null) {
                resolve(id, errorJson("no-device"))
                return@post
            }
            if (entry.status != IQDevice.IQDeviceStatus.CONNECTED) {
                resolve(id, errorJson("device-not-connected"))
                return@post
            }
            if (entry.appInstalled == false) {
                resolve(id, errorJson("app-not-installed"))
                return@post
            }
            try {
                sdk.openApplication(entry.device, IQApp(GarminSafe.APP_ID)) { _, _, status ->
                    mainHandler.post {
                        if (released || status == null) {
                            resolve(id, errorJson("open-failed"))
                            return@post
                        }
                        val ok = status == ConnectIQ.IQOpenApplicationStatus.PROMPT_SHOWN_ON_DEVICE ||
                            status == ConnectIQ.IQOpenApplicationStatus.APP_IS_ALREADY_RUNNING
                        val error = when (status) {
                            ConnectIQ.IQOpenApplicationStatus.APP_IS_NOT_INSTALLED -> "app-not-installed"
                            ConnectIQ.IQOpenApplicationStatus.PROMPT_NOT_SHOWN_ON_DEVICE -> "prompt-not-shown"
                            ConnectIQ.IQOpenApplicationStatus.UNKNOWN_FAILURE -> "open-failed"
                            else -> if (ok) null else "open-failed"
                        }
                        resolve(id, JSONObject().apply {
                            put("ok", ok)
                            put("status", status.name)
                            if (error != null) put("error", error)
                        }.toString())
                    }
                }
            } catch (_: InvalidStateException) {
                resolve(id, errorJson("invalid-state"))
            } catch (_: ServiceUnavailableException) {
                resolve(id, errorJson("service-unavailable"))
            } catch (_: Exception) {
                resolve(id, errorJson("open-failed"))
            }
        }
    }

    @JavascriptInterface
    fun send(payloadJson: String?, callbackId: String?) {
        val id = BridgeSafe.callbackId(callbackId) ?: return
        mainHandler.post {
            if (!checkOrigin(id)) return@post
            val checked = GarminSafe.prepareOutbound(payloadJson)
            val prepared = checked.prepared
            if (!checked.ok || prepared == null) {
                resolve(id, errorJson("invalid-payload"))
                return@post
            }
            val sdk = connectIQ
            if (sdkState != "ready" || sdk == null) {
                resolve(id, errorJson("not-ready"))
                return@post
            }
            val entry = selectedEntry()
            if (entry == null) {
                resolve(id, errorJson("no-device"))
                return@post
            }
            if (entry.status != IQDevice.IQDeviceStatus.CONNECTED) {
                resolve(id, errorJson("device-not-connected"))
                return@post
            }
            if (entry.appInstalled == false) {
                resolve(id, errorJson("app-not-installed"))
                return@post
            }
            try {
                sdk.sendMessage(entry.device, IQApp(GarminSafe.APP_ID), prepared.wire) { _, _, status ->
                    mainHandler.post {
                        val ok = status == ConnectIQ.IQMessageStatus.SUCCESS
                        val statusName = status?.name ?: "UNKNOWN"
                        resolve(id, JSONObject().apply {
                            put("ok", ok)
                            put("status", statusName)
                            if (!ok) put("error", statusName)
                        }.toString())
                    }
                }
            } catch (_: InvalidStateException) {
                resolve(id, errorJson("invalid-state"))
            } catch (_: ServiceUnavailableException) {
                resolve(id, errorJson("service-unavailable"))
            } catch (_: Exception) {
                resolve(id, errorJson("send-failed"))
            }
        }
    }

    /** Called by MainActivity when the Activity is being destroyed. */
    fun release() {
        released = true
        mainHandler.post {
            tearDownSdk(resolvePending = false)
        }
    }

    // ── SDK lifecycle ─────────────────────────────────────────────────────────

    private fun startSdkInitialize() {
        if (sdkState == "ready" || sdkState == "initializing") return
        sdkState = "initializing"
        garminConnect = "unknown"
        lastError = null
        emitStatusEvent()
        try {
            val sdk = ConnectIQ.getInstance(activity, ConnectIQ.IQConnectType.WIRELESS)
            connectIQ = sdk
            sdk.initialize(activity, true, sdkListener)
        } catch (_: Exception) {
            handleInitializeError(ConnectIQ.IQSdkErrorStatus.SERVICE_ERROR)
        }
    }

    private fun handleSdkReady() {
        if (released) return
        sdkState = "ready"
        garminConnect = "installed"
        lastError = null
        val queued = pendingConnects.toList()
        pendingConnects.clear()
        emitStatusEvent()
        for (pending in queued) performConnect(pending.callbackId, pending.requestedDevice)
    }

    private fun handleInitializeError(status: ConnectIQ.IQSdkErrorStatus?) {
        if (released) return
        val mapped = when (status) {
            ConnectIQ.IQSdkErrorStatus.GCM_NOT_INSTALLED -> "not_installed"
            ConnectIQ.IQSdkErrorStatus.GCM_UPGRADE_NEEDED -> "upgrade_needed"
            ConnectIQ.IQSdkErrorStatus.SERVICE_ERROR -> "service_error"
            else -> "service_error"
        }
        sdkState = "not_initialized"
        garminConnect = mapped
        lastError = null
        val queued = pendingConnects.toList()
        pendingConnects.clear()
        emitStatusEvent()
        for (pending in queued) resolve(pending.callbackId, errorJson(mapped))
    }

    private fun performConnect(callbackId: String, requestedDevice: Long?) {
        if (released) return
        val sdk = connectIQ
        if (sdkState != "ready" || sdk == null) {
            resolve(callbackId, errorJson("not-ready"))
            return
        }
        if (requestedDevice != null) selectedDeviceId = requestedDevice
        lastError = null
        if (!reloadDevices(sdk)) {
            emitStatusEvent()
            resolve(callbackId, errorJson(failureReason()))
            return
        }
        registerEvents(sdk)
        queryAppInfo(sdk)
        emitStatusEvent()
        emitDevicesEvent()
        resolve(callbackId, JSONObject().put("ok", true).toString())
    }

    private fun tearDownSdk(resolvePending: Boolean) {
        val sdk = connectIQ
        if (sdk != null) {
            try {
                sdk.unregisterAllForEvents()
            } catch (_: Exception) {
                // already disconnected/invalid state
            }
            try {
                sdk.shutdown(activity)
            } catch (_: Exception) {
                // already shut down or never initialized
            }
        }
        connectIQ = null
        sdkState = "not_initialized"
        garminConnect = "unknown"
        selectedDeviceId = null
        knownDevices.clear()
        if (resolvePending) {
            val queued = pendingConnects.toList()
            pendingConnects.clear()
            for (pending in queued) resolve(pending.callbackId, errorJson("disconnected"))
        } else {
            pendingConnects.clear()
        }
    }

    private fun reloadDevices(sdk: ConnectIQ): Boolean {
        return try {
            val devices = sdk.knownDevices ?: emptyList()
            val next = LinkedHashMap<Long, DeviceEntry>()
            for (device in devices) {
                val id = device.deviceIdentifier
                val status = try {
                    sdk.getDeviceStatus(device) ?: IQDevice.IQDeviceStatus.UNKNOWN
                } catch (_: Exception) {
                    device.status ?: IQDevice.IQDeviceStatus.UNKNOWN
                }
                val part = try {
                    sdk.getDevicePartNumber(device)
                } catch (_: Exception) {
                    null
                }
                next[id] = DeviceEntry(device, status, part, null)
            }
            knownDevices.clear()
            knownDevices.putAll(next)
            garminConnect = "installed"
            lastError = null
            true
        } catch (_: ServiceUnavailableException) {
            garminConnect = "service_error"
            lastError = null
            false
        } catch (_: InvalidStateException) {
            sdkState = "not_initialized"
            lastError = "invalid-state"
            false
        } catch (_: Exception) {
            lastError = "device-load-failed"
            false
        }
    }

    private fun registerEvents(sdk: ConnectIQ) {
        try {
            sdk.unregisterAllForEvents()
        } catch (_: Exception) {
            // not registered yet
        }
        for (entry in knownDevices.values) {
            try {
                sdk.registerForDeviceEvents(entry.device, deviceListener)
            } catch (_: Exception) {
                // status will be re-read on refresh
            }
        }
        val selected = selectedEntry() ?: return
        try {
            sdk.registerForAppEvents(selected.device, IQApp(GarminSafe.APP_ID), appEventListener)
        } catch (_: Exception) {
            // app-missing / service errors surface through status and send/open
        }
    }

    private fun queryAppInfo(sdk: ConnectIQ) {
        for (entry in knownDevices.values.toList()) {
            val deviceId = entry.device.deviceIdentifier
            try {
                sdk.getApplicationInfo(GarminSafe.APP_ID, entry.device, object : ConnectIQ.IQApplicationInfoListener {
                    override fun onApplicationInfoReceived(app: IQApp?) {
                        val installed = app?.status == IQApp.IQAppStatus.INSTALLED
                        mainHandler.post {
                            if (released) return@post
                            val current = knownDevices[deviceId] ?: return@post
                            current.appInstalled = installed
                            emitStatusEvent()
                            emitDevicesEvent()
                        }
                    }

                    override fun onApplicationNotInstalled(applicationId: String?) {
                        if (applicationId != GarminSafe.APP_ID) return
                        mainHandler.post {
                            if (released) return@post
                            val current = knownDevices[deviceId] ?: return@post
                            current.appInstalled = false
                            emitStatusEvent()
                            emitDevicesEvent()
                        }
                    }
                })
            } catch (_: Exception) {
                // Leave unknown; status says "Check after connecting" and send
                // will surface a concrete error from the SDK.
            }
        }
    }

    private fun handleDeviceStatus(device: IQDevice?, status: IQDevice.IQDeviceStatus?) {
        if (released || device == null || status == null) return
        val entry = knownDevices[device.deviceIdentifier] ?: return
        entry.status = status
        if (status == IQDevice.IQDeviceStatus.CONNECTED) {
            connectIQ?.let { queryAppInfo(it) }
        }
        emitStatusEvent()
        emitDevicesEvent()
    }

    private fun handleIncomingMessage(
        device: IQDevice?,
        app: IQApp?,
        message: List<Any?>?,
        status: ConnectIQ.IQMessageStatus?,
    ) {
        if (released) return
        if (app?.applicationId != GarminSafe.APP_ID) return
        val selected = selectedDeviceId
        if (device == null || selected == null || device.deviceIdentifier != selected) return
        if (status != ConnectIQ.IQMessageStatus.SUCCESS) {
            emitErrorEvent("watch-message-failed")
            return
        }
        val encoded = GarminSafe.encodeIncoming(message)
        if (encoded == null) {
            emitErrorEvent("invalid-watch-message")
            return
        }
        // encoded is strict JSON from our own bounded encoder.
        emitEventJson("{\"type\":\"message\",\"payload\":$encoded}")
    }

    private fun selectedEntry(): DeviceEntry? {
        val id = selectedDeviceId ?: return null
        return knownDevices[id]
    }

    private fun failureReason(): String = when (garminConnect) {
        "not_installed" -> "not_installed"
        "upgrade_needed" -> "upgrade_needed"
        "service_error" -> "service-unavailable"
        else -> lastError ?: "connect-failed"
    }

    // ── Status/event serialisation + safe WebView delivery ────────────────────

    private fun checkOrigin(callbackId: String): Boolean {
        if (released) return false
        if (TrustedOrigin.isTrusted(webView.url)) return true
        // Never execute anything in an untrusted page. The callback simply
        // times out/cleans up on the JS side.
        return false
    }

    private fun resolve(callbackId: String, payload: String) {
        if (released) return
        mainHandler.post {
            if (!TrustedOrigin.isTrusted(webView.url)) return@post
            val script = BridgeSafe.callbackScript(REGISTRY, callbackId, payload) ?: return@post
            webView.evaluateJavascript(script, null)
        }
    }

    private fun statusObject(): JSONObject {
        val selected = selectedEntry()
        return JSONObject().apply {
            put("ok", true)
            put("sdkState", sdkState)
            put("garminConnect", garminConnect)
            put("devices", devicesArray())
            putNullable("selectedDeviceId", selectedDeviceId?.toString())
            put("appInstalled", selected?.appInstalled ?: JSONObject.NULL)
            put("lastError", lastError ?: JSONObject.NULL)
        }
    }

    private fun devicesArray(): JSONArray {
        val array = JSONArray()
        for (entry in knownDevices.values) {
            array.put(JSONObject().apply {
                put("id", entry.device.deviceIdentifier.toString())
                put("name", cleanDeviceName(entry.device.friendlyName))
                put("status", entry.status.name)
                put("appInstalled", entry.appInstalled ?: JSONObject.NULL)
                putNullable("partNumber", entry.partNumber)
            })
        }
        return array
    }

    private fun cleanDeviceName(raw: String?): String {
        val cleaned = (raw ?: "").filter { it.code >= 0x20 && it.code != 0x7F }.trim().take(80)
        return cleaned.ifEmpty { "Garmin watch" }
    }

    private fun JSONObject.putNullable(key: String, value: String?) {
        put(key, value ?: JSONObject.NULL)
    }

    private fun emitStatusEvent() {
        if (released) return
        val event = JSONObject().apply {
            put("type", "status")
            put("status", statusObject())
        }
        emitEventJson(event.toString())
    }

    private fun emitDevicesEvent() {
        if (released) return
        val event = JSONObject().apply {
            put("type", "devices")
            put("devices", devicesArray())
        }
        emitEventJson(event.toString())
    }

    private fun emitErrorEvent(code: String) {
        if (released) return
        val event = JSONObject().apply {
            put("type", "error")
            put("message", code)
        }
        emitEventJson(event.toString())
    }

    private fun emitEventJson(json: String) {
        mainHandler.post {
            if (released) return@post
            if (!TrustedOrigin.isTrusted(webView.url)) return@post
            val script = BridgeSafe.eventScript(EVENT_GLOBAL, json) ?: return@post
            webView.evaluateJavascript(script, null)
        }
    }

    private fun errorJson(reason: String): String =
        JSONObject().apply {
            put("ok", false)
            put("error", reason)
        }.toString()

    private companion object {
        const val REGISTRY = "__openhybridGarminCB"
        const val EVENT_GLOBAL = "__openhybridGarminEvent"
    }
}
