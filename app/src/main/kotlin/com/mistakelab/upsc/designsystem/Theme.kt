package com.mistakelab.upsc.designsystem

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.mistakelab.upsc.R

private val Dark = darkColorScheme(
    primary = Color(0xFFB5DC79), onPrimary = Color(0xFF172507),
    background = Color.Black, onBackground = Color(0xFFF4F7F2),
    surface = Color(0xFF111614), onSurface = Color(0xFFF4F7F2),
    surfaceVariant = Color(0xFF202922), onSurfaceVariant = Color(0xFFB2BDB3),
    outline = Color(0xFF49584D)
)
private val Light = lightColorScheme(
    primary = Color(0xFF386624), onPrimary = Color.White,
    background = Color(0xFFF5F7EF), onBackground = Color(0xFF18241B),
    surface = Color.White, onSurface = Color(0xFF18241B),
    surfaceVariant = Color(0xFFE2EAD9), onSurfaceVariant = Color(0xFF506052),
    outline = Color(0xFF9BAA96)
)
val Manrope = FontFamily(Font(R.font.manrope_regular), Font(R.font.manrope_bold, FontWeight.Bold))
private val StudyTypography = Typography(
    headlineLarge = TextStyle(fontFamily=Manrope,fontSize=32.sp,fontWeight=FontWeight.Bold,lineHeight=38.sp),
    headlineMedium = TextStyle(fontFamily=Manrope,fontSize=26.sp,fontWeight=FontWeight.Bold,lineHeight=32.sp),
    titleLarge = TextStyle(fontFamily=Manrope,fontSize=22.sp,fontWeight=FontWeight.Bold,lineHeight=28.sp),
    titleMedium = TextStyle(fontFamily=Manrope,fontSize=16.sp,fontWeight=FontWeight.Bold,lineHeight=23.sp),
    bodyLarge = TextStyle(fontFamily=Manrope,fontSize=16.sp,lineHeight=24.sp),
    bodyMedium = TextStyle(fontFamily=Manrope,fontSize=14.sp,lineHeight=21.sp),
    labelLarge = TextStyle(fontFamily=Manrope,fontSize=14.sp,fontWeight=FontWeight.Bold,lineHeight=20.sp),
    labelMedium = TextStyle(fontFamily=Manrope,fontSize=12.sp,fontWeight=FontWeight.Bold,lineHeight=17.sp)
)
@Composable
fun MistakeLabTheme(dark: Boolean, content: @Composable () -> Unit) {
    MaterialTheme(colorScheme=if(dark) Dark else Light, typography=StudyTypography, content=content)
}
