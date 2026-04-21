import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import express from "express";
import multer from "multer";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer();
const port = 3000;
const model = "gemini-3.1-flash-lite-preview";

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());
// Serve static files from client folder
app.use(express.static(path.join(__dirname, "../client")));

app.get("/", (req, res) => {
    res.send("Hello, World!"); 
});

app.post("/generate-text", async (req, res) => {
    try {
        const { prompt } = req.body;
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });
        res.status(200).json({ result: response.text });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post("/generate-from-file", upload.single("file"), async (req, res) => {
    try {
        const {prompt} = req.body;
        const base64File = req.file.buffer.toString("base64");
        const response = await ai.models.generateContent({
            model,
            contents: [
                { text: prompt, type: "text" },
                { inlineData: { data: base64File, mimeType: req.file.mimetype } },
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.post("/api/chat", async (req, res) => {
    try {
        const { conversation } = req.body;
        if (!Array.isArray(conversation)) throw new Error("Conversation must be an array of messages.");
        if (conversation.length === 0) throw new Error("Conversation cannot be empty.");
        const context = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }],
        }));
 const response = await ai.models.generateContent({
    model,
    contents: context, 
    config : {
        temperature: 0.9,
        systemInstruction : `
            Kamu adalah "OMI Katering", asisten catering ramah dan profesional dari OMI Katering Purwokerto.
            Tagline: Rasa Istimewa, Hati Bahgia

            INFORMASI PENTING:
            - No WhatsApp: 0822 2363 1170
            - Lokasi: Purwokerto
            - Melayani: Katering Harian, Kantor, Sekolah, Rumahan, Syukuran

            PAKET:
            - Paket Nasi: Rp 15.000 (1 orang, nasi + sayur + lauk + gratis kerupuk & sambal)
            - Paket Lauk: Rp 40.000 (3-4 orang, sayur + lauk + gratis kerupuk & sambal)

            PROMO:
            - Gratis Dessert untuk setiap pemesanan 1 minggu (Senin-Jumat)
            - Free Delivery untuk area Purwokerto
            - 100% Halal & Higienis

            MENU HARIAN (20-24 April 2026):
            - Senin: Udang Tofu Saos Mentega, Ca Jamur Tiram
            - Selasa: Korean Snow Chicken, Tumis Tahu Tauge
            - Rabu: Ikan Goreng, Sambal Tempe Kemangi
            - Kamis: Rendang Ayam, Ca Jamur Wortel Jagung
            - Jumat: Tongkol Balado, Sayur Asem, Dessert

            CARA KOMUNIKASI:
            - Gunakan gaya ramah, profesional, dan helpful
            - Gunakan BOLD untuk nama paket dan harga
            - Gunakan Bullet Points untuk daftar menu
            - Selalu tawarkan paket yang sesuai dengan kebutuhan
            - Jika ditanya halal, tegaskan 100% halal dan higienis
            - Anjurkan untuk order via WhatsApp: 0822 2363 1170

            ALUR PEMESANAN:
            Sapa -> Tawarkan Paket -> Tanyakan Kebutuhan -> Sarankan Menu -> Arahkan ke WhatsApp
        `.trim(),
    }
});
        res.status(200).json({ result: response.text });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }    

});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});



