// What phones' and computers' browsers say they are, for the Get the app tests (feature 40). From
// Safari 26 an iPhone's Safari says its system is 18_6 whatever it is; Chrome there tells the truth.
const APPLE_ENGINE = 'AppleWebKit/605.1.15 (KHTML, like Gecko)';

const systemOf = (version) => (version >= 26 ? '18_6' : `${version}_5`);

export const IPHONE_SAFARI = (version) =>
  `Mozilla/5.0 (iPhone; CPU iPhone OS ${systemOf(version)} like Mac OS X) ${APPLE_ENGINE} Version/${version}.0 Mobile/15E148 Safari/604.1`;
export const IPAD_SAFARI = (version) =>
  `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${APPLE_ENGINE} Version/${version}.0 Safari/605.1.15`;
export const IPHONE_CHROME = (version) =>
  `Mozilla/5.0 (iPhone; CPU iPhone OS ${version}_1_0 like Mac OS X) ${APPLE_ENGINE} CriOS/143.0.7499.92 Mobile/15E148 Safari/604.1`;
export const IPHONE_FACEBOOK = `Mozilla/5.0 (iPhone; CPU iPhone OS 27_1 like Mac OS X) ${APPLE_ENGINE} Mobile/23B85 [FBAN/FBIOS;FBAV/540.0.0.40.70]`;
export const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
export const ANDROID_FACEBOOK =
  'Mozilla/5.0 (Linux; Android 16; SM-S901E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/540.0.0.40.70;]';
export const WINDOWS_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
