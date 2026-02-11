import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { medicines } from "@/lib/medicines";
import { specializationMap } from "@/lib/specializationMap";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

const SYSTEM_PROMPT = `
You are a medical assistant.
Your task is ONLY to extract symptoms from the user's message.
Return ONLY valid JSON in this format:

{
  "symptoms": string[],
  "severity": "low" | "medium" | "high",
  "specialization": string
}

Do not include explanation.
Do not suggest medicines.
Do not provide treatment advice.
If emergency symptoms like chest pain, breathing difficulty, heavy bleeding appear, set severity to high.
`;

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { message } = body;

        if (!message) {
            return new NextResponse("Message is required", { status: 400 });
        }

        const user = await db.user.findUnique({
            where: { clerkUserId: userId },
        });

        if (!user) {
            return new NextResponse("User not found in database", { status: 404 });
        }

        // 1. Save User Message
        await db.chatHistory.create({
            data: {
                userId: user.id,
                role: "user",
                message: message,
            },
        });

        // 2. AI Extraction
        let structuredData = {
            symptoms: [] as string[],
            severity: "low",
            specialization: "General Physician"
        };

        let botTextResponse = "";
        let finalSpecialist = "General Physician";

        // Check for greeting/simple intents first (optional optimization)
        const lowerMsg = message.toLowerCase();
        if (["hi", "hello", "hey"].includes(lowerMsg.replace(/[^a-z]/g, ""))) {
            botTextResponse = "Hello! I am your AI Health Assistant. Please describe your symptoms, and I will check my local database for recommendations.";
        } else if (lowerMsg.includes("book") && lowerMsg.includes("appointment")) {
            botTextResponse = "I can help you with that. [📅 Book Appointment](/doctors)";
        } else {
            // AI Processing
            try {
                const result = await model.generateContent(`${SYSTEM_PROMPT}\nUser Message: "${message}"`);
                const response = result.response;
                const text = response.text().replace(/```json|```/g, "").trim();
                structuredData = JSON.parse(text);
            } catch (error) {
                console.error("AI Parse Error:", error);
                // Fallback basic extraction
                structuredData.symptoms = [lowerMsg];
            }

            // 3. Local Logic
            const detectedSymptoms = structuredData.symptoms?.map(s => s.toLowerCase().replace(/ /g, "_")) || [];

            // Map Specialist
            if (structuredData.specialization && specializationMap[structuredData.specialization.toLowerCase()]) {
                finalSpecialist = specializationMap[structuredData.specialization.toLowerCase()];
            } else {
                // Try finding via detected symptoms
                for (const sym of detectedSymptoms) {
                    // Try exact match or partial match keys
                    const foundKey = Object.keys(specializationMap).find(k => sym.includes(k));
                    if (foundKey) {
                        finalSpecialist = specializationMap[foundKey];
                        break;
                    }
                }
            }

            // Find Medicines
            const suggestedMedicines: { name: string, dosage: string }[] = [];
            for (const sym of detectedSymptoms) {
                const foundKey = Object.keys(medicines).find(k => sym.includes(k));
                if (foundKey) {
                    suggestedMedicines.push(...medicines[foundKey]);
                }
            }

            // 4. Construct Response (Markdown for Frontend)
            if (structuredData.severity === "high") {
                botTextResponse = "⚠️ **EMERGENCY WARNING** ⚠️\n\nYour symptoms indicate a possible medical emergency. Please visit the nearest hospital or call an ambulance immediately.";
            } else {
                botTextResponse = `Based on your symptoms (${structuredData.symptoms.join(", ")}), here are my findings:\n\n`;

                botTextResponse += `**🩺 Recommended Specialist:** ${finalSpecialist}\n`;
                botTextResponse += `[📅 Book ${finalSpecialist}](/doctors?specialty=${finalSpecialist})\n\n`;

                if (suggestedMedicines.length > 0) {
                    botTextResponse += `**💊 Suggested OTC Medicines:**\n`;
                    // Deduplicate
                    const uniqueMeds = Array.from(new Set(suggestedMedicines.map(m => JSON.stringify(m)))).map(s => JSON.parse(s));

                    uniqueMeds.forEach(m => {
                        botTextResponse += `- **${m.name}**: ${m.dosage}\n`;
                    });
                } else {
                    botTextResponse += `No specific OTC medicines found in my database for these symptoms.\n`;
                }

                botTextResponse += `\n*Disclaimer: I am an AI assistant. This is not professional medical advice.*`;
            }
        }

        // 5. Save Bot Response
        await db.chatHistory.create({
            data: {
                userId: user.id,
                role: "model",
                message: botTextResponse,
            },
        });

        return NextResponse.json({
            response: botTextResponse,
            // We can return structured data too if frontend evolves, but currently it uses 'response'
            data: {
                symptoms: structuredData.symptoms,
                medicines: [], // we constructed string above
                specialist: finalSpecialist
            }
        });

    } catch (error: any) {
        console.error("[CHAT_LOGIC_ERROR]", error);
        return new NextResponse(`Internal Error: ${error.message}`, { status: 500 });
    }
}
