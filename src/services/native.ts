import { Capacitor } from '@capacitor/core';

/**
 * Integración nativa (solo corre dentro de la app Android/iOS generada con Capacitor).
 * En el navegador / PWA no hace nada, y los plugins se cargan bajo demanda para no
 * sumar peso al bundle web.
 */
export async function initNative() {
  // PWA instalada ("Agregar a pantalla de inicio")
  if (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone) {
    document.documentElement.classList.add('standalone');
  }
  if (!Capacitor.isNativePlatform()) return;
  document.documentElement.classList.add('native', `native-${Capacitor.getPlatform()}`);

  const [{ StatusBar, Style }, { SplashScreen }, { App }] = await Promise.all([
    import('@capacitor/status-bar'),
    import('@capacitor/splash-screen'),
    import('@capacitor/app'),
  ]);

  // Barra de estado con íconos claros sobre el fondo oscuro de la app.
  await StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  if (Capacitor.getPlatform() === 'android') {
    await StatusBar.setBackgroundColor({ color: '#08080a' }).catch(() => {});
  }

  // Botón "atrás" de Android: navega hacia atrás; en la pantalla de inicio sale de la app.
  App.addListener('backButton', ({ canGoBack }) => {
    const atHome = location.hash === '' || location.hash === '#/' || location.hash === '#';
    if (canGoBack && !atHome) history.back();
    else App.exitApp();
  });

  window.setTimeout(() => SplashScreen.hide().catch(() => {}), 300);
}
