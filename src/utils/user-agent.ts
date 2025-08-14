import * as DeviceDetector from 'device-detector-js';

// wait to add: ios_app, android_app, unix_web
export function getPlatformFromUserAgent(userAgent: string) {
  const deviceDetector = new DeviceDetector();
  const { os } = deviceDetector.parse(userAgent);

  switch (os?.name) {
    case 'GNU/Linux':
      return 'linux_web';
    case 'Android':
      return 'android_app';
    case 'Windows':
      return 'windows_web';
    case 'Mac':
      return 'mac_web';
    case 'iOS':
      return 'ios_web';
    default:
      return 'unknown';
  }
}
