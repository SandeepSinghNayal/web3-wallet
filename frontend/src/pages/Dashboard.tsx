import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";
import axios from "axios";
import { CheckCircle2, XCircle } from "lucide-react";

// Define the shape of a history item
interface SignatureHistoryItem {
    message: string;
    signer: string;
    isValid: boolean;
}

export default function Dashboard() {
    const navigate = useNavigate();
    const { user, primaryWallet } = useDynamicContext();

    const [message, setMessage] = useState<string>("");
    const [history, setHistory] = useState<SignatureHistoryItem[]>(() => {
        // Load history from localStorage 
        const savedHistory = localStorage.getItem("signatureHistory");
        return savedHistory ? JSON.parse(savedHistory) : [];
    });
    const [isSigning, setIsSigning] = useState<boolean>(false);
    const [verificationResult, setVerificationResult] = useState<string | null>(null);

    const connectedAddress = primaryWallet?.address;

    // Persist history to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem("signatureHistory", JSON.stringify(history));
    }, [history]);

    // Redirect unauthenticated users
    useEffect(() => {
        if (!user) {
            navigate("/");
        }
    }, [user, navigate]);

    const handleSignMessage = async () => {
        if (!message.trim()) {
            alert("Please enter a message to sign.");
            return;
        }
        if (!connectedAddress) {
            alert("Wallet not connected. Please log in again.");
            return;
        }

        setIsSigning(true);
        setVerificationResult(null); // Clear previous result

        try {
            const signature = await primaryWallet.signMessage(message);

            console.log("Frontend sending:", { message, signature });

            // send to the backend for verification
            const res = await axios.post("http://localhost:5000/verify-signature", {
                message,
                signature,
            });

            const data = res.data;

            // Update local state with the new history item
            const newHistoryItem: SignatureHistoryItem = {
                message,
                signer: data.signer,
                isValid: data.isValid,
            };

            setHistory(prev => [newHistoryItem, ...prev]);
            setVerificationResult(
                data.isValid
                    ? `Signature is valid! Signed by ${data.signer}`
                    : "Signature verification failed."
            );

            setMessage(""); // Clear the message input
        } catch (err) {
            console.error("Signing or verification failed:", err);
            let msg = "Unknown error";
            if (axios.isAxiosError(err)) {
                msg = err.response?.data?.error || err.message;
            } else if (err instanceof Error) {
                msg = err.message;
            } else {
                msg = String(err);
            }
            setVerificationResult(`Error: ${msg}`);
        } finally {
            setIsSigning(false);
        }
    };

    if (!user) {
        return null; 
    }

    return (
        <div className="min-h-screen relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

            <div className="relative max-w-3xl mx-auto space-y-6">

                {/* Wallet Info Section */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/10 p-6 rounded-2xl shadow-lg">
                    <p className="text-slate-300">Connected Wallet</p>
                    <p className="font-mono font-bold text-lg text-white break-all">
                        {connectedAddress || "Not Connected"}
                    </p>
                </div>

                {/* Message Signing Form */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/10 p-6 rounded-2xl shadow-lg space-y-4">
                    <h2 className="text-xl font-bold text-white">Sign a Message</h2>
                    <textarea
                        className="w-full p-3 rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                        rows={3}
                        placeholder="Enter your message here..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <button
                        className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-white font-semibold tracking-tight shadow-lg shadow-blue-500/20 transition ${isSigning || !connectedAddress ? "opacity-60 cursor-not-allowed bg-gradient-to-br from-blue-600 to-fuchsia-600" : "bg-gradient-to-br from-blue-600 to-fuchsia-600 hover:from-blue-500 hover:to-fuchsia-500"}`}
                        onClick={handleSignMessage}
                        disabled={isSigning || !connectedAddress}
                    >
                        {isSigning ? "Signing..." : "Sign & Verify Message"}
                    </button>

                    {verificationResult && (
                        <p className={`text-center font-semibold ${verificationResult.includes("valid") ? "text-green-400" : "text-red-400"}`}>
                            {verificationResult}
                        </p>
                    )}
                </div>

                {/* Signed Messages History */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/10 p-6 rounded-2xl shadow-lg">
                    <h2 className="text-xl font-bold mb-4 text-white">Signed Messages History</h2>
                    {history.length === 0 ? (
                        <p className="text-slate-300">No messages signed yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {history.map((item, index) => (
                                <div
                                    key={index}
                                    className="p-3 border border-white/10 bg-white/5 rounded-xl flex justify-between items-center"
                                >
                                    <div>
                                        <p className="font-semibold text-white">{item.message}</p>
                                        <p className="text-sm text-slate-300 break-all">{item.signer}</p>
                                    </div>
                                    <span className={`inline-flex items-center gap-2 text-sm font-semibold px-3 py-1 rounded-full ${item.isValid ? "text-green-300 bg-green-500/10 border border-green-500/20" : "text-red-300 bg-red-500/10 border border-red-500/20"}`}>
                                        {item.isValid ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                                        {item.isValid ? "Valid" : "Invalid"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}