package com.mistakelab.upsc;
import android.app.*;
import android.content.*;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONObject;

public final class ReminderReceiver extends BroadcastReceiver {
 static final String PREF="study_reminders";
 static void configure(Context c,String slot,boolean on,int hour,int min){
  c.getSharedPreferences(PREF,0).edit().putBoolean(slot+"on",on).putInt(slot+"h",hour).putInt(slot+"m",min).apply(); schedule(c,slot);
 }
 static void schedule(Context c,String slot){
  android.content.SharedPreferences p=c.getSharedPreferences(PREF,0);
  int id=slot.equals("morning")?51:52;
  Intent i=new Intent(c,ReminderReceiver.class).putExtra("slot",slot);
  PendingIntent pi=PendingIntent.getBroadcast(c,id,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);a.cancel(pi);
  if(!p.getBoolean(slot+"on",false))return;
  Calendar t=Calendar.getInstance();t.set(Calendar.HOUR_OF_DAY,p.getInt(slot+"h",slot.equals("morning")?8:20));t.set(Calendar.MINUTE,p.getInt(slot+"m",0));t.set(Calendar.SECOND,0);t.set(Calendar.MILLISECOND,0);if(t.getTimeInMillis()<=System.currentTimeMillis())t.add(Calendar.DAY_OF_YEAR,1);
  a.setInexactRepeating(AlarmManager.RTC_WAKEUP,t.getTimeInMillis(),AlarmManager.INTERVAL_DAY,pi);
 }
 static String settings(Context c){try{android.content.SharedPreferences p=c.getSharedPreferences(PREF,0);JSONObject o=new JSONObject();for(String s:new String[]{"morning","evening"}){JSONObject v=new JSONObject();v.put("enabled",p.getBoolean(s+"on",false));v.put("hour",p.getInt(s+"h",s.equals("morning")?8:20));v.put("minute",p.getInt(s+"m",0));o.put(s,v);}if(Build.VERSION.SDK_INT>=33)o.put("permission",c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")==android.content.pm.PackageManager.PERMISSION_GRANTED);else o.put("permission",true);return o.toString();}catch(Exception e){return "{}";}}
 @Override public void onReceive(Context c,Intent i){
  String slot=i.getStringExtra("slot");if(!"morning".equals(slot)&&!"evening".equals(slot))return;
  NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);if(Build.VERSION.SDK_INT>=26)n.createNotificationChannel(new NotificationChannel("revision","Revision reminders",NotificationManager.IMPORTANCE_DEFAULT));
  Intent open=new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  PendingIntent pi=PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,"revision"):new Notification.Builder(c);
  b.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle(slot.equals("morning")?"Plan your revision":"Review your day").setContentText(slot.equals("morning")?"Open MistakeLab to see today’s topics and revisions.":"Check unfinished topics and plan tomorrow.").setContentIntent(pi).setAutoCancel(true);
  try{n.notify(slot.equals("morning")?51:52,b.build());}catch(SecurityException ignored){}
 }
}
