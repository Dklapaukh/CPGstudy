/*
 * Sending a web push with words in it (feature 41). The words are encrypted for the one phone they go
 * to (RFC 8291, aes128gcm), so the push service carrying them can't read them, and the request is
 * signed as the app (VAPID, RFC 8292). The guideline reminder's sender signs the same way but sends
 * no words. Uses only Web Crypto, so it runs in Deno and in Node. Depends on nothing.
 */

// The app's public push key: src/constants.js, PUSH_PUBLIC_KEY (a test checks they match).
export const PUSH_PUBLIC_KEY =
  'BKpLvkigrTE0IOLw-LHytJVMyrg9G4i4IXiZFYAMTEZ4svqid_RvDMaUXfPUssd53Aw0sOZJgPWS8H17goCZCzI';
// Who sends the pushes, as push services ask (a page about the app).
const PUSH_CONTACT = 'https://uptoscratch.org.nz/';
const TTL_SECONDS = 24 * 60 * 60;
const JWT_LIFETIME_SECONDS = 12 * 60 * 60;
const CURVE = 'P-256';
const SALT_BYTES = 16;
const RECORD_SIZE = 4096;
const REASON_LETTERS = 300; // of a push service's reply, for the log
const LAST_RECORD = 2; // the byte that ends the only record
// How long one push may take before it is given up (NT-F).
export const SEND_LIMIT_MS = 5000;
// The push services browsers use, by host: Chrome and Samsung (and Chrome's test one), Firefox, Safari and
// Edge. A phone's address comes from the app, so nothing is ever sent anywhere else (SEC-H).
const PUSH_HOSTS = ['fcm.googleapis.com', 'jmt17.google.com', 'updates.push.services.mozilla.com'];
const PUSH_HOST_ENDINGS = ['.push.apple.com', '.notify.windows.com'];
const GONE = 410; // what a push service answers for a phone it no longer knows

const utf8 = (text) => new TextEncoder().encode(text);

/** Bytes joined end to end. */
function joined(...parts) {
  const all = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let at = 0;
  parts.forEach((part) => {
    all.set(part, at);
    at += part.length;
  });
  return all;
}

/** Bytes as base64url. */
const toBase64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/** The bytes of base64url text. */
const fromBase64Url = (text) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (letter) =>
    letter.charCodeAt(0),
  );

/** HKDF with SHA-256: `length` bytes from `secret`, `salt` and `info`. */
async function derive(secret, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  const settings = { name: 'HKDF', hash: 'SHA-256', salt, info };
  return new Uint8Array(await crypto.subtle.deriveBits(settings, key, length * 8));
}

/** `text` encrypted for the phone { p256dh, auth }, as the body of a push (RFC 8291). */
export async function encryptFor({ p256dh, auth }, text) {
  const phoneKey = fromBase64Url(p256dh);
  const ecdh = { name: 'ECDH', namedCurve: CURVE };
  const ours = await crypto.subtle.generateKey(ecdh, true, ['deriveBits']);
  const ourKey = new Uint8Array(await crypto.subtle.exportKey('raw', ours.publicKey));
  const theirs = await crypto.subtle.importKey('raw', phoneKey, ecdh, false, []);
  const shared = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: theirs },
    ours.privateKey,
    256,
  );
  const info = joined(utf8('WebPush: info\0'), phoneKey, ourKey);
  const secret = await derive(new Uint8Array(shared), fromBase64Url(auth), info, 32);
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const contentKey = await derive(secret, salt, utf8('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await derive(secret, salt, utf8('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', contentKey, 'AES-GCM', false, ['encrypt']);
  const record = joined(utf8(text), Uint8Array.of(LAST_RECORD));
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, record);
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, RECORD_SIZE);
  return joined(salt, size, Uint8Array.of(ourKey.length), ourKey, new Uint8Array(sealed));
}

/** The app's signing key, from its private key (base64url) and public key. */
function signingKey(privateKey, publicKey) {
  const point = fromBase64Url(publicKey);
  const jwk = {
    kty: 'EC',
    crv: CURVE,
    x: toBase64Url(point.slice(1, 33)),
    y: toBase64Url(point.slice(33, 65)),
    d: privateKey,
  };
  return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: CURVE }, false, ['sign']);
}

/** The signed token for one push service (`audience`, its origin), good for 12 hours. */
export async function vapidToken(audience, { privateKey, publicKey, now }) {
  const claims = {
    aud: audience,
    exp: Math.floor(now / 1000) + JWT_LIFETIME_SECONDS,
    sub: PUSH_CONTACT,
  };
  const unsigned = [{ typ: 'JWT', alg: 'ES256' }, claims]
    .map((part) => toBase64Url(utf8(JSON.stringify(part))))
    .join('.');
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    await signingKey(privateKey, publicKey),
    utf8(unsigned),
  );
  return `${unsigned}.${toBase64Url(signature)}`;
}

/** True when the private and public keys are two halves of one pair. */
export async function isKeyPair({ privateKey, publicKey }) {
  const way = { name: 'ECDSA', hash: 'SHA-256' };
  const curve = { name: 'ECDSA', namedCurve: CURVE };
  try {
    const signature = await crypto.subtle.sign(
      way,
      await signingKey(privateKey, publicKey),
      utf8('x'),
    );
    const open = await crypto.subtle.importKey('raw', fromBase64Url(publicKey), curve, false, [
      'verify',
    ]);
    return await crypto.subtle.verify(way, open, signature, utf8('x'));
  } catch {
    return false; // not a key at all, or refused as a pair
  }
}

/** True when `endpoint` is an address of a known push service. */
export function isPushService(endpoint) {
  if (!URL.canParse(endpoint)) return false;
  const { protocol, host } = new URL(endpoint); // host has the port, unless it is the usual one
  return (
    protocol === 'https:' &&
    (PUSH_HOSTS.includes(host) || PUSH_HOST_ENDINGS.some((ending) => host.endsWith(ending)))
  );
}

/**
 * Sends `text` to a phone { endpoint, p256dh, auth }; returns the push service's status, logging why it
 * refused. Throws after `limitMs`. An address that is no push service's counts as a phone that has gone.
 */
export async function sendWebPush(
  phone,
  text,
  { privateKey, publicKey, now, fetchFn, limitMs = SEND_LIMIT_MS },
) {
  if (!isPushService(phone.endpoint)) {
    console.error('Not a known push service: the phone is forgotten');
    return GONE;
  }
  const token = await vapidToken(new URL(phone.endpoint).origin, { privateKey, publicKey, now });
  const reply = await fetchFn(phone.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `vapid t=${token}, k=${publicKey}`,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(TTL_SECONDS),
      Urgency: 'high',
    },
    body: await encryptFor(phone, text),
    redirect: 'manual', // a known service passing it on elsewhere is not followed
    signal: AbortSignal.timeout(limitMs),
  });
  if (!reply.ok) {
    const reason = (await reply.text()).slice(0, REASON_LETTERS);
    console.error(`${new URL(phone.endpoint).host} replied ${reply.status}: ${reason}`);
  }
  return reply.status;
}
