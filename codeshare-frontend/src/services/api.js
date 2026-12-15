
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Register a new user.
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Registration failed.");
  }

  return data;
}

// Log in an existing user.
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed.");
  }

  return data;
}

// Validate the current user's JWT and fetch their profile.
export async function getCurrentUser() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Session validation failed.");
  }

  return data;
}

// Create a code snippet.
export async function createSnippet(snippet) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}/snippets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(snippet),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to create code snippet.");
  }

  return data;
}

// Fetch a public snippet.
export async function getPublicSnippet(shareId) {
  const response = await fetch(
    `${API_BASE_URL}/snippets/${encodeURIComponent(shareId)}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to load shared code.");
  }

  return data;
}

// Fetch all snippets belonging to the logged-in user.
export async function getMySnippets() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to view your snippets.");
  }

  const response = await fetch(`${API_BASE_URL}/snippets/mine`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to fetch your snippets.");
  }

  return data;
}

// Delete a snippet belonging to the logged-in user.
export async function deleteSnippet(shareId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to delete snippets.");
  }

  const response = await fetch(
    `${API_BASE_URL}/snippets/${encodeURIComponent(shareId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    let message = "Unable to delete snippet.";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {
      // The server may return an empty response body (204).
    }

    throw new Error(message);
  }

  return true;
}
