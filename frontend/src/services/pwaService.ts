// PWA Service for SolarEV Check-in System

// Type definition for beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

class PWAService {
  private static instance: PWAService;
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private isInstalled = false;

  private constructor() {
    this.init();
  }

  public static getInstance(): PWAService {
    if (!PWAService.instance) {
      PWAService.instance = new PWAService();
    }
    return PWAService.instance;
  }

  private init() {
    // Check if app is already installed
    this.checkInstallStatus();
    
    // Listen for beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
      console.log('PWA: beforeinstallprompt event fired');
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      this.showInstallButton();
    });

    // Listen for appinstalled event
    window.addEventListener('appinstalled', () => {
      console.log('PWA: App installed successfully');
      this.isInstalled = true;
      this.hideInstallButton();
      this.deferredPrompt = null;
    });

    // Register service worker
    this.registerServiceWorker();
  }

  private async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('PWA: Service Worker registered successfully:', registration);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                this.showUpdateNotification();
              }
            });
          }
        });
      } catch (error) {
        console.error('PWA: Service Worker registration failed:', error);
      }
    }
  }

  private checkInstallStatus() {
    // Check if running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      this.isInstalled = true;
      console.log('PWA: Running as installed app');
    }
  }

  public async installApp(): Promise<boolean> {
    if (!this.deferredPrompt) {
      console.log('PWA: No install prompt available');
      return false;
    }

    try {
      // Show the install prompt
      this.deferredPrompt.prompt();
      
      // Wait for the user to respond to the prompt
      const { outcome } = await this.deferredPrompt.userChoice;
      
      console.log(`PWA: User response to install prompt: ${outcome}`);
      
      if (outcome === 'accepted') {
        console.log('PWA: User accepted the install prompt');
        this.isInstalled = true;
        this.hideInstallButton();
      } else {
        console.log('PWA: User dismissed the install prompt');
      }
      
      this.deferredPrompt = null;
      return outcome === 'accepted';
    } catch (error) {
      console.error('PWA: Error during install:', error);
      return false;
    }
  }

  public isAppInstalled(): boolean {
    return this.isInstalled;
  }

  public canInstall(): boolean {
    return !!this.deferredPrompt;
  }

  private showInstallButton() {
    // Create install button if it doesn't exist
    let installButton = document.getElementById('pwa-install-button');
    if (!installButton) {
      installButton = document.createElement('button');
      installButton.id = 'pwa-install-button';
      installButton.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
        </svg>
        Cài đặt App
      `;
      installButton.className = 'pwa-install-button';
      installButton.onclick = () => this.installApp();
      
      // Add to page
      document.body.appendChild(installButton);
    }
    
    installButton.style.display = 'block';
  }

  private hideInstallButton() {
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
      installButton.style.display = 'none';
    }
  }

  private showUpdateNotification() {
    // Create update notification
    const notification = document.createElement('div');
    notification.className = 'pwa-update-notification';
    notification.innerHTML = `
      <div class="pwa-update-content">
        <h4>Có phiên bản mới!</h4>
        <p>Ứng dụng đã được cập nhật. Tải lại để sử dụng phiên bản mới.</p>
        <button onclick="window.location.reload()">Tải lại</button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto hide after 10 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 10000);
  }

  // Push notification methods
  public async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.log('PWA: This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      console.log('PWA: Notification permission denied');
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  public async subscribeToPushNotifications(): Promise<PushSubscription | null> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.log('PWA: Push messaging not supported');
      return null;
    }

    // Check if notifications are blocked
    if (Notification.permission === 'denied') {
      console.log('PWA: Notifications are blocked, skipping push subscription');
      return null;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(
          'BEl62iUYgUivxIkv69yViEuiBIa40HI8F7V7V-sTpVSUj6bskZ8M_7y1IXAarYK1l_ZLHvW3L1iWh07QfswFhDg'
        )
      });

      console.log('PWA: Push subscription successful:', subscription);
      return subscription;
    } catch (error) {
      console.log('PWA: Push subscription failed (this is normal if notifications are blocked):', error);
      return null;
    }
  }

  private urlBase64ToUint8Array(base64String: string): ArrayBuffer {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray.buffer;
  }

  // Offline support methods
  public async storeOfflineCheckin(checkinData: Record<string, unknown>): Promise<void> {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['offlineCheckins'], 'readwrite');
      const store = transaction.objectStore('offlineCheckins');
      
      await store.add({
        ...checkinData,
        timestamp: Date.now(),
        synced: false
      });
      
      console.log('PWA: Offline check-in stored');
    } catch (error) {
      console.error('PWA: Failed to store offline check-in:', error);
    }
  }

  public async syncOfflineCheckins(): Promise<void> {
    try {
      const db = await this.openIndexedDB();
      const transaction = db.transaction(['offlineCheckins'], 'readwrite');
      const store = transaction.objectStore('offlineCheckins');
      const checkins = await new Promise<Array<{ id: number; synced: boolean; data: Record<string, unknown>; token: string }>>((resolve, reject) => {
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      
      for (const checkin of checkins) {
        if (!checkin.synced) {
          try {
            // Send to server
            const response = await fetch('/api/attendance/checkin', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${checkin.token}`
              },
              body: JSON.stringify(checkin.data)
            });
            
            if (response.ok) {
              // Mark as synced
              checkin.synced = true;
              await store.put(checkin);
              console.log('PWA: Offline check-in synced:', checkin.id);
            }
          } catch (error) {
            console.error('PWA: Failed to sync check-in:', error);
          }
        }
      }
    } catch (error) {
      console.error('PWA: Failed to sync offline check-ins:', error);
    }
  }

  private async openIndexedDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('SolarEVOffline', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        if (!db.objectStoreNames.contains('offlineCheckins')) {
          const store = db.createObjectStore('offlineCheckins', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('synced', 'synced', { unique: false });
        }
      };
    });
  }

  // Utility methods
  public getNetworkStatus(): boolean {
    return navigator.onLine;
  }

  public addNetworkStatusListener(callback: (online: boolean) => void): void {
    window.addEventListener('online', () => callback(true));
    window.addEventListener('offline', () => callback(false));
  }
}

export default PWAService;
