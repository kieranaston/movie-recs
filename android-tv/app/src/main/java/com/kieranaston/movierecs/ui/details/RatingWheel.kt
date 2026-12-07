package com.kieranaston.movierecs.ui.details

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.tv.material3.MaterialTheme
import androidx.tv.material3.Text
import kotlin.math.roundToInt

// The wheel runs 0–10 in half points; 0 means "no rating". Same behaviour as the website.
private const val STEP = 0.5
private const val MAX = 10.0
private const val START = 7.0

/** Up and down change the number, OK saves, Back cancels. */
@Composable
fun RatingWheel(initial: Double?, onSave: (Double?) -> Unit, onDismiss: () -> Unit) {
    var value by remember { mutableStateOf(initial?.let { (it * 2).roundToInt() / 2.0 } ?: START) }
    val focus = remember { FocusRequester() }
    val muted = MaterialTheme.colorScheme.onSurfaceVariant

    fun label(v: Double) = when {
        v == 0.0 -> "—"
        v < 0 || v > MAX -> " "
        else -> v.toString()
    }

    Dialog(onDismissRequest = onDismiss) {
        Column(
            Modifier
                .width(200.dp)
                .background(MaterialTheme.colorScheme.surface, RoundedCornerShape(16.dp))
                .focusRequester(focus)
                .onKeyEvent {
                    val by = when (it.key) {
                        Key.DirectionUp -> STEP
                        Key.DirectionDown -> -STEP
                        else -> return@onKeyEvent false
                    }
                    if (it.type == KeyEventType.KeyDown) value = (value + by).coerceIn(0.0, MAX)
                    true
                }
                .clickable { onSave(value.takeIf { it > 0 }) }
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text("▲", color = muted)
            Text(label(value + STEP), style = MaterialTheme.typography.titleMedium, color = muted)
            Text(label(value), style = MaterialTheme.typography.displaySmall, color = MaterialTheme.colorScheme.onSurface)
            Text(label(value - STEP), style = MaterialTheme.typography.titleMedium, color = muted)
            Text("▼", color = muted)
            Text("OK to save", style = MaterialTheme.typography.labelMedium, color = muted)
        }
    }
    LaunchedEffect(Unit) { runCatching { focus.requestFocus() } }
}
