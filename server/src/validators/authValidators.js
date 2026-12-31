export function validateRegistration({ name, email, password }) {
  const errors = {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!cleanName || cleanName.length > 80) {
    errors.name = "Name is required and must be 80 characters or fewer.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    errors.password = "Password must be 8 to 72 characters.";
  }

  return { cleanName, cleanEmail, errors };
}

export function validateLogin({ email, password }) {
  const errors = {};
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = "Enter a valid email address.";
  }
  if (typeof password !== "string" || !password) {
    errors.password = "Password is required.";
  }

  return { cleanEmail, errors };
}
