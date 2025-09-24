import { useState } from "react";
import { Mail, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../component/Button";
import { useConnectWithOtp } from "@dynamic-labs/sdk-react-core";
import { useUserStore } from "../store/useUserStore";

export default function LoginPage() {
    const [email, setEmail] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const navigate = useNavigate();
    const { connectWithEmail } = useConnectWithOtp();

    const setUser = useUserStore((state) => state.setUser)


    //handle email submittion
    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            alert("Please enter your email");
            return;
        }
        setIsLoading(true);
        try {
            await connectWithEmail(email);
            //save email in state
            setUser({ email })
            navigate("/otp")
        } catch (err) {
            console.error("Failed to send OTP:", err);
            alert("Failed to send OTP. Try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
            {/* Accent gradients */}
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/10 shadow-2xl rounded-2xl p-8">
                    {/* Logo / avatar */}
                    <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-fuchsia-500 text-white shadow-lg">
                        <Shield className="h-7 w-7" />
                    </div>

                    <h1 className="text-center text-2xl font-bold tracking-tight text-white">Sign in to continue</h1>
                    <p className="mt-2 text-center text-sm text-slate-300">We will send a one-time code to your email</p>

                    <form onSubmit={handleSendOtp} className="mt-6 space-y-5">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-200">Email address</span>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                                    <Mail className="h-5 w-5" />
                                </span>
                                <input
                                    type="email"
                                    placeholder="you@domain.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-white placeholder-slate-400 outline-none transition focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/30"
                                    required
                                />
                            </div>
                        </label>

                        <div className="pt-1">
                            <Button type="submit" isLoading={isLoading} disabled={isLoading}>
                                Send OTP
                            </Button>
                        </div>
                    </form>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        By continuing, you agree to our
                        <span className="mx-1 text-slate-200">Terms</span>
                        and
                        <span className="ml-1 text-slate-200">Privacy Policy</span>.
                    </p>
                </div>
            </div>
        </div>
    );
}