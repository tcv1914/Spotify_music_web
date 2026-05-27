export const authEndpoint = "https://accounts.spotify.com/authorize";
export const tokenEndpoint = "https://accounts.spotify.com/api/token";

export const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID || "153e0238e73d46ffbc5619698009f159"; 
export const redirectUri = "http://127.0.0.1:3000/";

export const scopes = [
  "user-read-private",
  "user-read-email",
  "user-read-currently-playing",
  "user-read-recently-played",
  "user-read-playback-state",
  "user-top-read",
  "user-modify-playback-state",
  "playlist-read-private",
  "playlist-read-collaborative"
];

const generateRandomString = (length) => {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return values.reduce((acc, x) => acc + possible[x % possible.length], "");
}

const sha256 = async (plain) => {
  if (!window.crypto || !window.crypto.subtle) {
    alert("Lỗi: Trình duyệt của bạn không hỗ trợ tính năng bảo mật (Crypto) trên địa chỉ này. Hãy thử đổi địa chỉ URL thành http://localhost:3000/ thay vì 127.0.0.1");
    throw new Error("Crypto API is missing");
  }
  const encoder = new TextEncoder()
  const data = encoder.encode(plain)
  return window.crypto.subtle.digest('SHA-256', data)
}

const base64encode = (input) => {
  return btoa(String.fromCharCode(...new Uint8Array(input)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export const redirectToSpotifyAuthorize = async () => {
  const codeVerifier  = generateRandomString(64);
  window.localStorage.setItem('code_verifier', codeVerifier);
  
  const hashed = await sha256(codeVerifier);
  const codeChallenge = base64encode(hashed);

  const authUrl = new URL(authEndpoint);
  const params =  {
    response_type: 'code',
    client_id: clientId,
    scope: scopes.join(' '),
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    redirect_uri: redirectUri,
  }

  authUrl.search = new URLSearchParams(params).toString();
  window.location.href = authUrl.toString();
}

export const getToken = async (code) => {
  const codeVerifier = localStorage.getItem('code_verifier');

  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }),
  }

  const response = await fetch(tokenEndpoint, payload);
  const data = await response.json();
  if (data.error) {
    console.error("Spotify Token Error:", data);
    alert("Spotify báo lỗi: " + data.error_description + "\n(Vui lòng kiểm tra lại Client ID hoặc Redirect URI trên Dashboard)");
  }
  return data.access_token;
}
