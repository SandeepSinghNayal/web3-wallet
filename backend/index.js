import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { verifyMessage } from "ethers";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// verify-signature end point
app.post("/verify-signature", (req, res) => {
    const { message, signature } = req.body;

    console.log(req.body)

    // Check for all required fields
    if (!message || !signature) {
        return res.status(400).json({
            isValid: false,
            error: "Missing message or signature.",
        });
    }

    try {
        // Recover the wallet address from the signature. 
        const recoveredAddress = verifyMessage(message, signature);

        res.json({
            isValid: true,
            signer: recoveredAddress,
            originalMessage: message,
        });
    } catch (err) {
        res.status(400).json({
            isValid: false,
            signer: null,
            originalMessage: message,
            error: err.message,
        });
    }
});

app.listen(PORT, () => console.log(`server is running on port: ${PORT}`));