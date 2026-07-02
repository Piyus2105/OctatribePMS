import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Mail, Lock, Loader2 } from "lucide-react";
import { setCredentials } from "../features/authSlice";
import logoImg from '../assets/workspace_img_default.png';

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8787';

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        if (!email || !password) {
            setError("Please enter both email and password.");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                const data = await response.json();
                setError(data.error || "Invalid email or password.");
                return;
            }

            const data = await response.json();
            
            if (data) {
                localStorage.setItem('pms_user', JSON.stringify(data));
                dispatch(setCredentials({ user: data, role: data.role }));
                navigate("/");
            }
        } catch (err) {
            setError(err?.message || 'An unexpected error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
            <div className="max-w-md w-full bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800 p-8">
                <div className="flex flex-col items-center justify-center mb-8">
                    <img 
                        src={logoImg}
                        alt="Octa Tribe PMS Logo" 
                        className="h-16 w-auto object-contain mb-4 drop-shadow-sm" 
                    />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center">
                        Sign in to Octa Tribe PMS
                    </h2>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 text-sm border border-rose-200 dark:border-rose-500/20">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400 dark:text-zinc-500" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email address"
                            className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            required
                        />
                    </div>

                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400 dark:text-zinc-500" />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            className="w-full pl-10 pr-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white font-medium transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <Loader2 className="size-5 animate-spin" /> : "Sign In"}
                    </button>
                </form>

                <p className="mt-8 text-center text-sm text-gray-500 dark:text-zinc-400">
                    Don't have an account? <br className="sm:hidden" />
                    Please contact your Operational Head.
                </p>
            </div>
        </div>
    );
};

export default Login;
