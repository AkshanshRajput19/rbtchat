import { useState } from "react";
import api from "../api";
import AuthLayout from "./AuthLayout";
import { useToast } from "../context/ToastContext";

function Register({ setShowLogin, onReturnHome, theme, onThemeChange }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      toast.error("Please fill all required fields", "Missing Fields");
      return;
    }

    if (name.trim().length < 4) {
      toast.error("Name must be at least 4 characters", "Invalid Name");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match", "Mismatch");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters", "Password Length");
      return;
    }

    try {
      setIsLoading(true);
      const payload = { name: name.trim(), email: email.trim(), password };
      if (contactNumber.trim()) payload.phoneNumber = contactNumber.trim();

      const response = await api.post("/register", payload);

      toast.success(`${response.data.message} Please log in with your email and password.`, "Registration Complete");
      setShowLogin(true, email.trim());
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Cannot connect to the server. Make sure the backend is running.",
        "Registration Error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleRegister();
  };

  return (
    <AuthLayout
      mode="register"
      setShowLogin={setShowLogin}
      onReturnHome={onReturnHome}
      theme={theme}
      onThemeChange={onThemeChange}
      eyebrow="Professional onboarding // new access node"
      heroTitle="Launch your communication stack in a few steps and bring teams into a sharper customer-facing world."
      heroText="Create your account to move from the public launch screen into private operations with messaging, calls, stories, subscriptions, and AI support all ready behind the same visual system."
      highlights={["Fast account setup", "Stories and live chat", "Ready for teams and AI"]}
      cardEyebrow="New account"
      cardTitle="Create your account"
      cardDescription="Use your email and password to create your account."
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field">
          <span>Full name</span>
          <input
            className="auth-input"
            type="text"
            placeholder="Your full name"
            value={name}
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>Email address</span>
          <input
            className="auth-input"
            type="email"
            placeholder="you@example.com"
            value={email}
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            className="auth-input"
            type="password"
            placeholder="Create a password"
            value={password}
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>Confirm password</span>
          <input
            className="auth-input"
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            autoComplete="new-password"
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>

        <label className="auth-field">
          <span>Contact number (optional)</span>
          <input
            className="auth-input"
            type="tel"
            placeholder="e.g. +1 555 555 5555"
            value={contactNumber}
            autoComplete="tel"
            onChange={(event) => setContactNumber(event.target.value)}
          />
        </label>

        <div className="auth-inline-note auth-inline-note--soft">
          <strong>Quick tip</strong>
          <span>Use at least 6 characters so your password stays easy to remember and harder to guess.</span>
        </div>

        <button className="auth-primary-btn" type="submit" disabled={isLoading}>
          {isLoading ? "Creating..." : "Create Account"}
        </button>
      </form>

      <div className="auth-card-footer">
        <span>Already have an account?</span>
        <button
          className="auth-link-btn"
          type="button"
          onClick={() => setShowLogin(true)}
          disabled={isLoading}
        >
          Back to login
        </button>
      </div>
    </AuthLayout>
  );
}

export default Register;
