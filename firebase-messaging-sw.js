importScripts('firebase-config.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow(new URL('admin.html',self.registration.scope).href));});
firebase.initializeApp(self.BINGSU_FCM.config);
firebase.messaging().onBackgroundMessage(p=>{const d=p.data||{};return self.registration.showNotification(d.title||'Bingsu Lover',{body:d.body||'',tag:d.id||'bingsu',renotify:true});});
