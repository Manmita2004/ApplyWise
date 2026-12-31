async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    ...options,
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const error = new Error(data.error || "Request failed.");
    error.details = data.details;
    error.status = response.status;
    throw error;
  }

  return data;
}

export const register = (body) =>
  request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const login = (body) =>
  request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export const getCurrentUser = () => request("/api/auth/me");

export const logout = () =>
  request("/api/auth/logout", {
    method: "POST",
  });
