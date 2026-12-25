package com.mistakelab.upsc.ui

import androidx.compose.foundation.Image
import androidx.compose.material.icons.automirrored.outlined.ArrowForward
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.mistakelab.upsc.R
import com.mistakelab.upsc.data.WorkspaceSnapshot
import com.mistakelab.upsc.designsystem.GlassCard

private data class Shortcut(val action: String, val label: String, val icon: ImageVector)
private val dock = listOf(
    Shortcut("home","Home",Icons.Outlined.Home),
    Shortcut("plan","Plan",Icons.Outlined.CalendarToday),
    Shortcut("tests","Tests",Icons.Outlined.Assignment),
    Shortcut("stats","Stats",Icons.Outlined.BarChart),
    Shortcut("more","More",Icons.Outlined.Apps)
)
private val shortcuts = listOf(
    Shortcut("add","Add topic",Icons.Outlined.Add),
    Shortcut("revision","Revision",Icons.Outlined.History),
    Shortcut("mistakes","Mistakes",Icons.Outlined.Book),
    Shortcut("practice","Practice",Icons.Outlined.CheckCircle)
)

@Composable
fun HomeScreen(state: WorkspaceSnapshot, onAction: (String,String) -> Unit) {
    val c=MaterialTheme.colorScheme
    var selectedDay by rememberSaveable(state.date) { mutableIntStateOf(1) }
    val dayLabels=listOf("Yesterday","Today","Tomorrow")
    // Center the content on wide windows. The dock stays outside the scrolling area.
    Box(Modifier.fillMaxSize().background(c.background), contentAlignment=Alignment.TopCenter) {
        Column(Modifier.widthIn(max=720.dp).fillMaxSize().padding(horizontal=16.dp)) {
            Row(Modifier.fillMaxWidth().padding(top=10.dp,bottom=8.dp),verticalAlignment=Alignment.CenterVertically) {
                Image(painterResource(R.drawable.app_icon),null,Modifier.size(44.dp))
                Spacer(Modifier.width(9.dp))
                Text("MistakeLab",style=MaterialTheme.typography.headlineMedium,
                    color=c.onBackground,modifier=Modifier.weight(1f),maxLines=1,overflow=TextOverflow.Ellipsis)
                IconButton(onClick={onAction("account","")},modifier=Modifier.size(48.dp).clip(CircleShape).background(c.surfaceVariant)) {
                    Icon(Icons.Outlined.PersonOutline,"My account",tint=c.onSurface)
                }
            }
            LazyColumn(Modifier.weight(1f).fillMaxWidth(),
                verticalArrangement=Arrangement.spacedBy(14.dp),
                contentPadding=PaddingValues(top=6.dp,bottom=18.dp)) {
                item {
                    GlassCard(Modifier.fillMaxWidth().clickable(role=Role.Button,onClick={onAction("search","")})) {
                        Row(Modifier.fillMaxWidth().heightIn(min=26.dp),verticalAlignment=Alignment.CenterVertically) {
                            Icon(Icons.Outlined.Search,null,tint=c.primary)
                            Spacer(Modifier.width(10.dp))
                            Text("Search study tools",Modifier.weight(1f),style=MaterialTheme.typography.bodyLarge,color=c.onSurface)
                            Icon(Icons.AutoMirrored.Outlined.ArrowForward,null,tint=c.onSurfaceVariant)
                        }
                    }
                }
                item {
                    GlassCard(Modifier.fillMaxWidth()) {
                        Text("UPSC Prelims 2027",style=MaterialTheme.typography.titleMedium,color=c.primary)
                        Spacer(Modifier.height(8.dp))
                        Text("${state.daysLeft} days left",style=MaterialTheme.typography.headlineLarge,color=c.onSurface)
                        Text("23 May 2027",style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant)
                        Spacer(Modifier.height(14.dp))
                        Button(onClick={onAction("plan","")}) {
                            Text("Plan my day")
                            Spacer(Modifier.width(8.dp)); Icon(Icons.AutoMirrored.Outlined.ArrowForward,null,Modifier.size(18.dp))
                        }
                    }
                }
                item {
                    GlassCard(Modifier.fillMaxWidth()) {
                        Text("Study time",style=MaterialTheme.typography.titleLarge,color=c.onSurface)
                        Spacer(Modifier.height(10.dp))
                        Text(formatMinutes(state.minutes),style=MaterialTheme.typography.headlineLarge,color=c.onSurface)
                        Text("of ${formatMinutes(state.goal)} daily target",style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant)
                        Spacer(Modifier.height(13.dp))
                        LinearProgressIndicator(progress={progressFraction(state.minutes,state.goal)},
                            modifier=Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(10.dp)),
                            color=c.primary,trackColor=c.surfaceVariant)
                        Spacer(Modifier.height(8.dp))
                        Text(if(state.minutes>=state.goal) "Daily target achieved" else "${formatMinutes(state.goal-state.minutes)} remaining",
                            style=MaterialTheme.typography.bodyMedium,color=c.primary)
                        Spacer(Modifier.height(10.dp))
                        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(onClick={onAction("log","")}, modifier=Modifier.weight(1f).heightIn(min=48.dp)) { Text("+ Log time") }
                            OutlinedButton(onClick={onAction("goal","")}, modifier=Modifier.weight(1f).heightIn(min=48.dp)) { Text("Edit goal") }
                        }
                        TextButton(onClick={onAction("history","")}) { Text("Study history") }
                        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(4.dp)) {
                            state.week.forEachIndexed { i, day ->
                                val current=day.date==state.date
                                val achieved=day.minutes>=state.goal
                                Column(Modifier.weight(1f).clip(RoundedCornerShape(15.dp))
                                    .background(if(current)c.surfaceVariant else c.surface)
                                    .clickable(role=Role.Button){onAction("day",day.date)}
                                    .padding(vertical=10.dp),horizontalAlignment=Alignment.CenterHorizontally) {
                                    Text(listOf("M","T","W","T","F","S","S").getOrElse(i){""},
                                        style=MaterialTheme.typography.labelMedium,color=c.onSurfaceVariant)
                                    Text(if(achieved)"✓" else day.date.takeLast(2),style=MaterialTheme.typography.titleMedium,
                                        color=if(achieved)c.primary else c.onSurface)
                                }
                            }
                        }
                    }
                }
                item {
                    SectionTitle("Quick actions")
                    Spacer(Modifier.height(8.dp))
                    Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                        shortcuts.forEach { quick ->
                            Column(Modifier.weight(1f).clip(RoundedCornerShape(18.dp)).background(c.surfaceVariant)
                                .clickable(role=Role.Button){onAction(quick.action,"")}.padding(horizontal=2.dp,vertical=12.dp),
                                horizontalAlignment=Alignment.CenterHorizontally) {
                                Icon(quick.icon,null,tint=c.primary)
                                Spacer(Modifier.height(8.dp))
                                Text(quick.label,style=MaterialTheme.typography.labelMedium,color=c.onSurface,
                                    maxLines=2,overflow=TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
                if(state.quote.isNotBlank()) item {
                    GlassCard(Modifier.fillMaxWidth()) {
                        Text("Daily reflection",style=MaterialTheme.typography.labelLarge,color=c.primary)
                        Spacer(Modifier.height(8.dp))
                        Text(state.quote,style=MaterialTheme.typography.bodyLarge,color=c.onSurface)
                        if(state.quoteSource.isNotBlank()){
                            Spacer(Modifier.height(6.dp))
                            Text(state.quoteSource,style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant)
                        }
                    }
                }
                item {
                    GlassCard(Modifier.fillMaxWidth()) {
                        SectionTitle("Daily planner")
                        Spacer(Modifier.height(7.dp))
                        Text("${state.newCount} new topics · ${state.revisions} reviews due · ${state.overdue} overdue",
                            style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant)
                        Spacer(Modifier.height(9.dp))
                        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(4.dp)) {
                            dayLabels.forEachIndexed { i,label ->
                                FilterChip(selected=selectedDay==i,onClick={selectedDay=i},
                                    label={Text(label,style=MaterialTheme.typography.labelMedium,maxLines=2)},
                                    modifier=Modifier.weight(1f))
                            }
                        }
                        val tasks=state.tasks.getOrElse(selectedDay){emptyList()}
                        if(tasks.isEmpty()) {
                            Text(if(selectedDay==0)"No unfinished topics from yesterday." else "No topics scheduled.",
                                style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant,
                                modifier=Modifier.padding(vertical=14.dp))
                        }
                        tasks.take(4).forEach { task ->
                            Row(Modifier.fillMaxWidth().clickable(role=Role.Button){onAction("task",task.key)}
                                .padding(vertical=12.dp),verticalAlignment=Alignment.CenterVertically) {
                                IconButton(onClick={onAction("toggle",task.key)}) {
                                    Icon(if(task.done)Icons.Outlined.CheckCircle else Icons.Outlined.RadioButtonUnchecked,
                                        if(task.done)"Undo completion" else "Mark completed",tint=if(task.done)c.primary else c.onSurfaceVariant)
                                }
                                Spacer(Modifier.width(4.dp))
                                Column(Modifier.weight(1f)) {
                                    Text(task.subject+" · "+(if(task.stage==0)"Test" else "D${task.stage}"),
                                        style=MaterialTheme.typography.labelMedium,color=c.primary)
                                    Text(task.title,style=MaterialTheme.typography.bodyMedium,color=c.onSurface,
                                        maxLines=3,overflow=TextOverflow.Ellipsis)
                                }
                                if (!task.done) IconButton(onClick={onAction("study",task.key)}) {
                                    Icon(Icons.Outlined.PlayArrow,"Start study session",tint=c.primary)
                                } else Icon(Icons.Outlined.ChevronRight,"Open planner",tint=c.onSurfaceVariant)
                            }
                            HorizontalDivider(color=c.outline.copy(alpha=.2f))
                        }
                        TextButton(onClick={onAction("plan","")}) { Text("Open daily planner") }
                        TextButton(onClick={onAction("backlog","")}) { Text("Backlog tracker · ${state.overdue}") }
                    }
                }
                item {
                    GlassCard(Modifier.fillMaxWidth()) {
                        SectionTitle("Revision workload")
                        Text("${state.revisions} reviews due today",style=MaterialTheme.typography.bodyMedium,color=c.onSurfaceVariant)
                        Spacer(Modifier.height(12.dp))
                        LazyRow(horizontalArrangement=Arrangement.spacedBy(7.dp)) {
                            items(state.workload,key={it.date}) { day ->
                                val tint=when(day.band){
                                    "red"->if(state.dark)Color(0xFFF3A8A2) else Color(0xFF8C2F26)
                                    "amber"->if(state.dark)Color(0xFFF5CD81) else Color(0xFF76540B)
                                    else->c.primary
                                }
                                Column(Modifier.width(86.dp).clip(RoundedCornerShape(15.dp))
                                    .background(tint.copy(alpha=.12f)).border(1.dp,tint.copy(alpha=.35f),RoundedCornerShape(15.dp))
                                    .clickable(role=Role.Button){onAction("day",day.date)}.padding(8.dp),
                                    horizontalAlignment=Alignment.CenterHorizontally) {
                                    Text(day.date.takeLast(2)+"/"+day.date.substring(5,7),style=MaterialTheme.typography.titleMedium,color=tint)
                                    Text(formatMinutes(day.minutes),style=MaterialTheme.typography.labelMedium,color=c.onSurface)
                                    Text(when(day.band){"red"->"Heavy";"amber"->"Moderate";else->"Manageable"},
                                        style=MaterialTheme.typography.labelMedium,color=tint,maxLines=1)
                                }
                            }
                        }
                        Spacer(Modifier.height(5.dp))
                        TextButton(onClick={onAction("workload","")}) { Text("Open revision dashboard") }
                    }
                }
                item {
                    OutlinedButton(onClick={onAction("reports","")},modifier=Modifier.fillMaxWidth().heightIn(min=48.dp)) {
                        Text("Full workspace dashboard")
                    }
                }
            }
            Dock(onAction)
            Spacer(Modifier.height(8.dp))
        }
    }
}

@Composable
private fun SectionTitle(title: String) {
    Text(title,style=MaterialTheme.typography.titleLarge,color=MaterialTheme.colorScheme.onSurface)
}

@Composable
private fun Dock(onAction: (String,String)->Unit) {
    val c=MaterialTheme.colorScheme
    val shape=RoundedCornerShape(27.dp)
    Row(Modifier.fillMaxWidth().clip(shape).background(
        Brush.verticalGradient(listOf(c.surfaceVariant,c.surface))
    ).border(1.dp,c.outline.copy(alpha=.6f),shape).padding(5.dp),
        horizontalArrangement=Arrangement.spacedBy(2.dp)) {
        dock.forEach { item ->
            val active=item.action=="home"
            Column(Modifier.weight(1f).heightIn(min=60.dp).clip(RoundedCornerShape(22.dp))
                .background(if(active)c.primary.copy(alpha=.18f) else Color.Transparent)
                .clickable(role=Role.Tab){if(!active)onAction(item.action,"")}.padding(vertical=8.dp),
                horizontalAlignment=Alignment.CenterHorizontally) {
                Icon(item.icon,null,tint=if(active)c.primary else c.onSurfaceVariant)
                Spacer(Modifier.height(5.dp))
                Text(item.label,style=MaterialTheme.typography.labelMedium,
                    color=if(active)c.primary else c.onSurfaceVariant,maxLines=1)
            }
        }
    }
}
