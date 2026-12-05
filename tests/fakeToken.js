// A sign-in token as Supabase makes one, for tests (the app never checks the signature).

/** A token (JWT) holding these claims. */
export function fakeToken(claims) {
  const part = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${part({ alg: 'HS256' })}.${part(claims)}.signature`;
}
