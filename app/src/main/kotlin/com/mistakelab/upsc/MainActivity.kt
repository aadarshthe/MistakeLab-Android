package com.mistakelab.upsc

import android.os.Bundle
import android.view.View
import android.widget.FrameLayout
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.core.view.WindowCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.mistakelab.upsc.data.WorkspaceSnapshot
import com.mistakelab.upsc.designsystem.MistakeLabTheme
import com.mistakelab.upsc.ui.HomeScreen
import com.mistakelab.upsc.ui.HomeViewModel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject

class MainActivity : LegacyWorkspaceActivity() {
    private lateinit var overlay: ComposeView
    private val model by lazy { ViewModelProvider(this)[HomeViewModel::class.java] }
    private var requestPending = false
    private var generation = 0L

    override fun mountWorkspace(root: FrameLayout) {
        // Keep the original WebView attached, at the same origin, with the same file/reminder support.
        // Native UI is a read-only projection and delegates all data writes to original workflows.
        super.mountWorkspace(root)
        overlay = ComposeView(this).apply {
            visibility = View.GONE
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
            setContent {
                val snapshot by model.snapshot.collectAsState()
                snapshot?.let { state ->
                    MistakeLabTheme(state.dark) {
                        HomeScreen(state, ::dispatch)
                    }
                }
            }
        }
        root.addView(overlay, FrameLayout.LayoutParams(-1, -1))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // No persistent native copy of account or study data: it cannot drift out of sync.
        model.publish(null)
        lifecycleScope.launch {
            repeatOnLifecycle(Lifecycle.State.STARTED) {
                while (true) {
                    refresh()
                    delay(850)
                }
            }
        }
    }

    private fun refresh() {
        if (requestPending || isFinishing || isDestroyed) return
        val ticket = ++generation
        requestPending = true
        web.evaluateJavascript("window.MistakeLabNative ? window.MistakeLabNative.snapshot() : 'null'") { result ->
            if (ticket != generation || isDestroyed) return@evaluateJavascript
            requestPending = false
            showSnapshot(WorkspaceSnapshot.decode(result))
        }
    }

    private fun showSnapshot(snapshot: WorkspaceSnapshot?) {
        model.publish(snapshot)
        overlay.visibility = if (snapshot == null) View.GONE else View.VISIBLE
        web.importantForAccessibility = if (snapshot == null) View.IMPORTANT_FOR_ACCESSIBILITY_AUTO
            else View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        if (snapshot != null) {
            val controller = WindowCompat.getInsetsController(window, overlay)
            controller.isAppearanceLightStatusBars = !snapshot.dark
            controller.isAppearanceLightNavigationBars = !snapshot.dark
            if (android.os.Build.VERSION.SDK_INT < 35) {
                window.statusBarColor = if (snapshot.dark) 0xFF000000.toInt() else 0xFFF5F7EF.toInt()
                window.navigationBarColor = window.statusBarColor
            }
        }
    }

    private fun dispatch(action: String, key: String) {
        if (isFinishing || isDestroyed) return
        // JSON quoting prevents JS injection through argument strings. JS then checks the allowlist.
        val ticket = ++generation
        requestPending = true
        showSnapshot(null)
        val expression = "window.MistakeLabNative && window.MistakeLabNative.dispatch(${JSONObject.quote(action)},${JSONObject.quote(key)})"
        web.evaluateJavascript(expression) {
            if (ticket != generation || isDestroyed) return@evaluateJavascript
            requestPending = false
            refresh()
        }
    }

    override fun onStop() {
        generation++
        requestPending = false
        showSnapshot(null)
        super.onStop()
    }

    override fun onDestroy() {
        generation++
        super.onDestroy()
    }
}
