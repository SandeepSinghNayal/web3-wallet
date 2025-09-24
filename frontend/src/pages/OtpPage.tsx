import { useState, useEffect } from "react";
import {  ShieldCheck, Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useConnectWithOtp, useDynamicContext } from "@dynamic-labs/sdk-react-core";
import { useUserStore } from "../store/useUserStore";

export default function OtpPage() {
    const [otp, setOtp] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isResending, setIsResending] = useState<boolean>(false);
    const [canResend, setCanResend] = useState<boolean>(false);
    const [secondsLeft, setSecondsLeft] = useState<number>(30);

    const navigate = useNavigate();

    // Get email from state
    const email = useUserStore((state) => state.email);
    const setUser = useUserStore((state) => state.setUser);
    const setIsAuthenticated = useUserStore((state) => state.setIsAuthenticated)

    const { user } = useDynamicContext();

    console.log("verifed user:", user);

    const { connectWithEmail, verifyOneTimePassword } = useConnectWithOtp();

    // Redirect if no email is provided
    useEffect(() => {
        if (!email) {
            navigate("/");
        }
    }, [email, navigate]);

    // resend cooldown timer
    useEffect(() => {
        if (!canResend) {
            setSecondsLeft(30);
            const interval = setInterval(() => {
                setSecondsLeft((s) => {
                    if (s <= 1) {
                        clearInterval(interval);
                        setCanResend(true);
                        return 0;
                    }
                    return s - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [canResend]);


    //handle verify OTP
    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!otp || otp.length < 4) {
            alert("Please enter a valid OTP");
            return;
        }

        setIsLoading(true);
        try {
            await verifyOneTimePassword(otp);
            setUser({
                email: user?.email ?? "",
            });
            setIsAuthenticated(true)
            navigate('/dashboard')

        } catch (err) {
            console.error("OTP verification failed:", err);
            alert("Invalid OTP. Please try again.");
            setOtp(""); 
        } finally {
            setIsLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (!canResend || !email) return;
        setIsResending(true);
        try {
            await connectWithEmail(email);
            setCanResend(false);
        } catch (err) {
            console.error("Failed to resend OTP:", err);
            alert("Failed to resend OTP. Please try again.");
        } finally {
            setIsResending(false);
        }
    };

    const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.length <= 6) { 
            setOtp(value);
        }
    };

    if (!email) {
        return null; // Will redirect to login
    }

    return (
        <div className="min-h-screen relative flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

            <div className="relative w-full max-w-md">
                <div className="backdrop-blur-xl bg-white/10 border border-white/10 shadow-2xl rounded-2xl p-8">
                    <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-fuchsia-500 text-white shadow-lg">
                        <ShieldCheck className="h-7 w-7" />
                    </div>

                    <h1 className="text-center text-2xl font-bold tracking-tight text-white">Enter verification code</h1>
                    <p className="mt-2 text-center text-sm text-slate-300">
                        We sent a code to <span className="font-semibold text-slate-100">{email}</span>
                    </p>

                    <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
                        <label className="block">
                            <span className="mb-2 block text-sm font-medium text-slate-200">One-time code</span>
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="000000"
                                value={otp}
                                onChange={handleOtpChange}
                                className="w-full rounded-xl border border-white/10 bg-white/5 py-3 px-4 text-center text-white placeholder-slate-400 tracking-widest text-lg outline-none transition focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/30"
                                maxLength={6}
                                autoComplete="one-time-code"
                                autoFocus
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={isLoading || otp.length < 4}
                            className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 bg-gradient-to-br from-blue-600 to-fuchsia-600 text-white font-semibold tracking-tight shadow-lg shadow-blue-500/20 transition-all duration-300 ${
                                isLoading || otp.length < 4
                                    ? "opacity-60 cursor-not-allowed"
                                    : "hover:from-blue-500 hover:to-fuchsia-500 hover:shadow-xl hover:shadow-blue-500/30"
                            }`}
                        >
                            {isLoading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-center gap-2 text-slate-300">
                        <Timer className="h-4 w-4" />
                        {!canResend ? (
                            <span className="text-sm">You can resend in {secondsLeft}s</span>
                        ) : (
                            <button
                                onClick={handleResendOtp}
                                className="text-sm font-medium text-slate-100 hover:text-white underline underline-offset-4"
                                disabled={isResending}
                            >
                                {isResending ? "Resending..." : "Resend code"}
                            </button>
                        )}
                    </div>

                    <button
                        onClick={() => navigate("/")}
                        className="mt-6 w-full text-slate-300 hover:text-white transition text-sm"
                    >
                        ← Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
}