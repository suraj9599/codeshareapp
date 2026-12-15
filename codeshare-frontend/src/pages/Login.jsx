
import { useState } from "react";
import { Code2, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { loginUser } from "../services/api";


export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
 

const [email, setEmail] = useState(location.state?.email || "");
const [success, setSuccess] = useState(location.state?.message || "");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");
  setLoading(true);

  try {
    const response = await loginUser({
      email,
      password,
    });

    // Store authentication details.
    localStorage.setItem("token", response.token);

    localStorage.setItem(
      "user",
      JSON.stringify({
        id: response.id,
        username: response.username,
        email: response.email,
      })
    );

    navigate("/", { replace: true });
  } catch (err) {
    setError(err.message || "Invalid email or password.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#252623] px-4 py-10 text-white">
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate("/")}
          className="mb-8 flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to editor
        </button>

        <div className="rounded-2xl border border-gray-700 bg-[#303640] p-8 shadow-2xl">
          <div className="mb-7 text-center">
            <Code2 size={38} className="mx-auto mb-3 text-[#f04b83]" />

            <h1 className="text-2xl font-bold">Welcome back</h1>

            <p className="mt-2 text-sm text-gray-400">
              Log in to your CodeShare account
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {success && (
                <p className="rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-300">
                    {success}
                </p>
            )}

            {error && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                    {error}
                </p>
            )}
            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-gray-600 bg-[#252a32] px-4 py-3 text-sm outline-none transition focus:border-pink-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-600 bg-[#252a32] px-4 py-3 pr-12 text-sm outline-none transition focus:border-pink-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#ed376e] py-3 text-sm font-semibold transition hover:bg-[#d92760] disabled:cursor-not-allowed disabled:opacity-50"
                >
                {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-pink-400 hover:text-pink-300"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
