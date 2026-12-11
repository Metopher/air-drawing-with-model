// Talks to our Express server (server/index.js). The browser sends the
// session cookie automatically, so no tokens are handled here.

async function request(method, url, body) {
  const options = { method, headers: {} };
  if (body instanceof Blob) {
    options.headers["Content-Type"] = "image/png";
    options.body = body;
  } else if (body) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || "The server didn't respond. Is it running?");
  return data;
}

export const api = {
  me: () => request("GET", "/api/me"),
  signUp: (name, email, password) => request("POST", "/api/signup", { name, email, password }),
  signIn: (email, password) => request("POST", "/api/signin", { email, password }),
  signOut: () => request("POST", "/api/signout"),

  listDrawings: () => request("GET", "/api/drawings"),
  saveDrawing: (pngBlob) => request("POST", "/api/drawings", pngBlob),
  deleteDrawing: (id) => request("DELETE", `/api/drawings/${id}`),
  imageUrl: (id) => `/api/drawings/${id}/image`,
};
