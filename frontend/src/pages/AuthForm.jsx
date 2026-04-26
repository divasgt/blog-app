import { useState, useEffect } from "react";
import { login } from "../utils/userSlice";
import axios from "axios";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { googleAuth } from "../utils/firebase.js";
import googleIcon from "../assets/google-icon-logo-svgrepo-com.svg";

const AuthForm = ({ type }) => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [loading, setLoading] = useState(false); // 🔹 loader state
  const [googleLoading, setGoogleLoading] = useState(false); // 🔹 Google auth loader state

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Loading configuration based on type and operation
  const getLoadingConfig = () => ({
    title:
      type === "signup"
        ? "Creating your account..."
        : type === "signin"
          ? "Signing you in..."
          : "Processing...",
    description:
      type === "signup"
        ? "Please wait while we set things up for you."
        : type === "signin"
          ? "Please wait while we verify your credentials."
          : "Please wait.",
  });

  // reset form on type change (signin/signup)
  useEffect(() => {
    if (type === "signin") {
      setUserData(() => ({
        email: userData.email || "",
        password: userData.password || "",
      }));
    } else {
      setUserData(() => ({ name: "", email: "", password: "" }));
    }
  }, [type]);

  // disable/enable button dynamically
  useEffect(() => {
    if (type === "signup") {
      setIsButtonDisabled(!(userData.name && userData.email && userData.password));
    } else if (type === "signin") {
      setIsButtonDisabled(!(userData.email && userData.password));
    }
  }, [userData, type]);

  // 🔹 Google Auth
  async function handleGoogleAuth() {
    try {
      setGoogleLoading(true);
      const gUser = await googleAuth();
      if (!gUser) return;

      const idToken = await gUser.getIdToken();

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/google-auth`,
        { accessToken: idToken }
      );

      dispatch(login(res.data.user));
      toast.success(res.data.message || "Login successful");

      // Delay for smooth UX, then navigate
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  }

  // 🔹 Submit Form (SignIn / SignUp / Forgot Password)
  async function handleAuthFormSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const endpoint = type === "signup" ? "signup" : "signin";

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/${endpoint}`,
        userData
      );
      if (res.status === 200) toast.success(res.data.message);
      if (type === "signin") {
        dispatch(login(res?.data?.user));

        // Delay for smooth UX, then navigate
        setTimeout(() => {
          navigate("/");
        }, 1000);
      } else if (type === "signup") {
        // Delay for smooth UX, then navigate
        setTimeout(() => {
          navigate("/signin");
        }, 1000);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
      if (type !== "signin") setUserData({ name: "", email: "", password: "" });
    }
  }

  function handleInput(e) {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  }

  const loadingConfig = getLoadingConfig();

  return (
    <>
      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center">
          <div
            className="p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center"
            style={{ background: "var(--card)" }}
          >
            <div
              className="w-14 h-14 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-5"
              style={{ borderColor: "var(--brand) transparent var(--brand) var(--brand)" }}
            />
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
              {loadingConfig.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              {loadingConfig.description}
            </p>
          </div>
        </div>
      )}

      <div className="min-h-screen flex">
        {/* Left panel — decorative (desktop only) */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center"
          style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #ec4899 100%)" }}>
          {/* Subtle light blobs */}
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle at 25% 25%, white 0%, transparent 55%), radial-gradient(circle at 75% 75%, white 0%, transparent 55%)" }} />
          <div className="relative z-10 text-center px-14 text-white">
            <div className="text-5xl mb-8 select-none">✍️</div>
            <h2 className="text-3xl font-semibold mb-5 leading-snug tracking-tight" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              {type === "signin" ? "Welcome back!" : "Start your journey."}
            </h2>
            <p className="text-white/70 text-base leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
              {type === "signin"
                ? "Sign in to continue your story and connect with readers who love your work."
                : "Join thousands of writers sharing their thoughts, ideas and stories with the world."}
            </p>
            {/* Brand wordmark at bottom */}
            <div className="mt-12 text-white/40 text-sm font-medium tracking-widest uppercase" style={{ fontFamily: "'Inter', sans-serif" }}>
              WeBlog
            </div>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12" style={{ background: "var(--background)" }}>
          <div className="w-full max-w-sm">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1">
                {type === "signup" ? "Create an account" : "Sign in to WeBlog"}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {type === "signup"
                  ? "Fill in the details below to get started."
                  : "Enter your credentials to continue."}
              </p>
            </div>

            <form onSubmit={handleAuthFormSubmit} className="space-y-5">
              {/* Name (signup only) */}
              {type === "signup" && (
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <i className="fi fi-rr-file-user absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] text-sm" />
                    <input
                      onChange={handleInput}
                      id="name"
                      name="name"
                      value={userData.name}
                      placeholder="Enter your name"
                      required
                      disabled={loading || googleLoading}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-raised)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 focus:border-[var(--brand)]/60 transition-all disabled:opacity-50"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <i className="fi fi-rr-envelope absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] text-sm" />
                  <input
                    onChange={handleInput}
                    id="email"
                    name="email"
                    value={userData.email}
                    type="email"
                    placeholder="you@example.com"
                    required
                    disabled={loading || googleLoading}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-raised)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 focus:border-[var(--brand)]/60 transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password */}
              {type !== "forgot" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-sm font-medium text-[var(--text-primary)]">
                      Password
                    </label>
                    {type === "signin" && (
                      <Link
                        to="/forget-password"
                        className={`text-xs font-medium text-[var(--brand)] hover:underline ${loading || googleLoading ? "pointer-events-none opacity-50" : ""}`}
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <i className="fi fi-rr-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] text-sm" />
                    <input
                      onChange={handleInput}
                      id="password"
                      name="password"
                      value={userData.password}
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      required
                      disabled={loading || googleLoading}
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-raised)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 focus:border-[var(--brand)]/60 transition-all disabled:opacity-50"
                    />
                    <button
                      type="button"
                      onClick={() => !loading && !googleLoading && setShowPassword((prev) => !prev)}
                      className={`absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors ${loading || googleLoading ? "cursor-not-allowed opacity-30" : "cursor-pointer"}`}
                    >
                      <i className={`fi ${showPassword ? "fi-rr-eye-crossed" : "fi-rr-eye"} text-sm`} />
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isButtonDisabled || loading || googleLoading}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 mt-2
                  ${isButtonDisabled || loading || googleLoading
                    ? "bg-[var(--surface-raised)] text-[var(--text-tertiary)] cursor-not-allowed border border-[var(--surface-border)]"
                    : "btn-brand cursor-pointer"
                  }`}
              >
                {loading && (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}
                {loading
                  ? "Please wait..."
                  : type === "signup"
                    ? "Create Account"
                    : type === "forgot"
                      ? "Send Reset Link"
                      : "Sign In"}
              </button>
            </form>

            {/* Google Auth */}
            {type === "signin" && (
              <>
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-[var(--surface-border)]" />
                  <span className="text-xs text-[var(--text-tertiary)] font-medium">or continue with</span>
                  <div className="flex-1 h-px bg-[var(--surface-border)]" />
                </div>
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={loading || googleLoading}
                  className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl text-sm font-medium border border-[var(--surface-border)] text-[var(--text-primary)] hover:bg-[var(--surface-raised)] transition-all cursor-pointer ${googleLoading ? "opacity-70" : ""}`}
                  style={{ background: "var(--card)" }}
                >
                  {googleLoading ? (
                    <div className="w-5 h-5 border-2 border-gray-300 border-t-[var(--brand)] rounded-full animate-spin" />
                  ) : (
                    <img src={googleIcon} alt="Google" className="w-5 h-5" />
                  )}
                  {googleLoading ? "Signing in..." : "Continue with Google"}
                </button>
              </>
            )}

            {/* Footer links */}
            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              {type === "signin" ? (
                <>
                  Don't have an account?{" "}
                  <Link
                    to="/signup"
                    className={`font-semibold text-[var(--brand)] hover:underline ${loading || googleLoading ? "pointer-events-none opacity-50" : ""}`}
                  >
                    Sign up free
                  </Link>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <Link
                    to="/signin"
                    className={`font-semibold text-[var(--brand)] hover:underline ${loading || googleLoading ? "pointer-events-none opacity-50" : ""}`}
                  >
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AuthForm;
