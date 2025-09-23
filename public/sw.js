'use strict';

self.addEventListener('push', function (event) {
  try {
    const data = event.data.json();
    const title = data.title || 'Generali AutoConnect';
    const options = {
      body: data.body,
      icon: '/generali-logo.png', // Assurez-vous que ce fichier existe dans /public
      badge: '/generali-logo.png', // Idem
    };

    event.waitUntil(self.registration.showNotification(title, options));
  } catch (e) {
     const title = 'Generali AutoConnect';
     const options = {
      body: event.data.text(),
      icon: '/generali-logo.png',
      badge: '/generali-logo.png',
    };
    event.waitUntil(self.registration.showNotification(title, options));
  }
});
