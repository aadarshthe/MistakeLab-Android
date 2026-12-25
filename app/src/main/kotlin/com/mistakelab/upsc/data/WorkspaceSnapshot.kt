package com.mistakelab.upsc.data

import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener

data class StudyDay(val date: String, val minutes: Int)
data class Checkpoint(val key: String, val title: String, val subject: String, val stage: Int, val done: Boolean)
data class WorkloadDay(val date: String, val minutes: Int, val band: String)
data class WorkspaceSnapshot(
    val date: String, val daysLeft: Int, val dark: Boolean,
    val minutes: Int, val goal: Int, val newCount: Int, val revisions: Int, val overdue: Int,
    val week: List<StudyDay>, val tasks: List<List<Checkpoint>>,
    val workload: List<WorkloadDay>, val quote: String, val quoteSource: String
) {
    companion object {
        // evaluateJavascript returns a JSON-encoded string, not a direct JSON object.
        fun decode(result: String?): WorkspaceSnapshot? = runCatching {
            val raw = JSONTokener(result ?: "null").nextValue() as? String ?: return null
            val root = JSONObject(raw)
            val tasks = root.getJSONArray("tasks")
            require(tasks.length() == 3)
            val date = root.getString("date")
            require(Regex("\\d{4}-\\d{2}-\\d{2}").matches(date))
            val goal = root.getInt("goal")
            require(goal in 1..1440)
            WorkspaceSnapshot(
                date = date, daysLeft = root.getInt("daysLeft").coerceAtLeast(0),
                dark = root.getBoolean("dark"), minutes = root.getInt("minutes").coerceAtLeast(0),
                goal = goal, newCount = root.getInt("newCount").coerceAtLeast(0),
                revisions = root.getInt("revisions").coerceAtLeast(0),
                overdue = root.getInt("overdue").coerceAtLeast(0),
                week = root.getJSONArray("week").objects(7) {
                    StudyDay(getString("date"),getInt("minutes").coerceAtLeast(0))
                },
                tasks = List(3) { index ->
                    tasks.getJSONArray(index).objects(12) {
                        Checkpoint(getString("key"), getString("title").take(1200),
                            getString("subject").take(100),getInt("stage"),getBoolean("done"))
                    }
                },
                workload = root.getJSONArray("workload").objects(14) {
                    WorkloadDay(getString("date"),getInt("minutes").coerceAtLeast(0),getString("band"))
                },
                quote = root.optString("quote").take(1500),
                quoteSource = root.optString("quoteSource").take(300)
            )
        }.getOrNull()
    }
}

private inline fun <T> JSONArray.objects(limit: Int, convert: JSONObject.() -> T): List<T> =
    (0 until length().coerceAtMost(limit)).map { getJSONObject(it).convert() }
