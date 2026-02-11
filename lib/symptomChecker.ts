
import { commonMedicines, specialtyMap } from "./medicineData";

export interface AnalysisResult {
    symptoms: string[];
    potentialCauses: string[];
    suggestedSpecialist?: string;
    medicines?: Array<{ name: string; dosage: string; precautions: string }>;
    isEmergency: boolean;
    disclaimer: string;
}

const EMERGENCY_KEYWORDS = [
    "chest pain", "breathing difficulty", "severe bleeding", "unconscious",
    "stroke", "heart attack", "suicidal", "poison", "severe burn"
];

export function analyzeSymptoms(text: string): AnalysisResult {
    const lowerText = text.toLowerCase();

    // Check for emergency
    const isEmergency = EMERGENCY_KEYWORDS.some(keyword => lowerText.includes(keyword));
    if (isEmergency) {
        return {
            symptoms: [],
            potentialCauses: [],
            isEmergency: true,
            disclaimer: "IMMEDIATE ACTION REQUIRED"
        };
    }

    // Detect symptoms (basic keyword matching)
    // In a real app, uses NLP
    const detectedSymptoms: string[] = [];
    let bestSpecialist = "General Physician";
    let maxMatches = 0;

    // Find best specialist match
    Object.entries(specialtyMap).forEach(([specialty, keywords]) => {
        const matches = keywords.filter(k => lowerText.includes(k));
        if (matches.length > 0) {
            detectedSymptoms.push(...matches);
            if (matches.length > maxMatches) {
                maxMatches = matches.length;
                bestSpecialist = specialty;
            }
        }
    });

    // Medicines
    const suggestedMedicines = [];
    if (detectedSymptoms.some(s => s.includes("fever"))) suggestedMedicines.push(commonMedicines.fever);
    if (detectedSymptoms.some(s => s.includes("headache"))) suggestedMedicines.push(commonMedicines.headache);
    if (detectedSymptoms.some(s => s.includes("cold"))) suggestedMedicines.push(commonMedicines.cold);
    if (detectedSymptoms.some(s => s.includes("cough"))) suggestedMedicines.push(commonMedicines.cough);
    if (detectedSymptoms.some(s => s.includes("stomach"))) suggestedMedicines.push(commonMedicines.stomach_pain);

    // Remove duplicates
    const uniqueMedicines = [...new Set(suggestedMedicines)];

    return {
        symptoms: [...new Set(detectedSymptoms)],
        potentialCauses: ["Viral infection", "Bacterial infection", "Lifestyle factors"], // Placeholder
        suggestedSpecialist: bestSpecialist,
        medicines: uniqueMedicines,
        isEmergency: false,
        disclaimer: "This is an AI assistant, not a doctor. Please consult a professional."
    };
}
