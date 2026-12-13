// Talks to the backend. Same token and user that the HTML login page saved in localStorage.
export const LOGIN_URL = "/Frontend-html/login.html";
export const DASHBOARD_URL = "/Frontend-html/dashboard.html";

export function getToken() { return localStorage.getItem("token"); }

export function getUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch (e) { return null; }
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = LOGIN_URL;
}

// api("/api/student/roadmap")  or  api("/api/student/links", { method: "PUT", body: {...} })
export async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  if (getToken()) headers.Authorization = "Bearer " + getToken();

  let res;
  try {
    res = await fetch(path, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (e) {
    throw new Error("Cannot reach the server. Is the backend running (npm start)?");
  }

  let data = {};
  try { data = await res.json(); } catch (e) { /* empty reply */ }

  if (res.status === 401) { logout(); }
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
