package com.mistakelab.upsc.designsystem

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.dp

/** Original frosted-material palette; no animated backdrop or borrowed shaders. */
@Composable
fun GlassCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val c = MaterialTheme.colorScheme
    val dark = c.background.luminance() < 0.3f
    val shape = RoundedCornerShape(25.dp)
    val highlight = if (dark) Color.White.copy(alpha = .19f) else Color.White
    val base = if (dark) Color(0xFF151D17) else Color(0xFFFCFFF9)
    Box(
        modifier.clip(shape)
            .background(Brush.linearGradient(listOf(base, c.surface, base)))
            .border(1.dp, Brush.linearGradient(listOf(highlight,c.outline.copy(alpha=.45f),highlight.copy(alpha=.35f))), shape)
    ) {
        Column(Modifier.padding(16.dp), content = content)
    }
}
