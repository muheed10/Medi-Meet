export const commonMedicines: Record<string, {
    name: string;
    dosage: string;
    precautions: string;
    otc: boolean;
}> = {
    fever: {
        name: "Paracetamol (Acetaminophen)",
        dosage: "500mg every 6-8 hours as needed",
        precautions: "Do not exceed 4g per day. Avoid alcohol.",
        otc: true
    },
    headache: {
        name: "Ibuprofen or Aspirin",
        dosage: "200-400mg every 4-6 hours",
        precautions: "Take with food to avoid stomach upset. Avoid if you have bleeding disorders.",
        otc: true
    },
    cold: {
        name: "Cetirizine or Loratadine",
        dosage: "10mg once daily",
        precautions: "May cause drowsiness. Avoid driving if affected.",
        otc: true
    },
    cough: {
        name: "Dextromethorphan (for dry cough) or Guaifenesin (for wet cough)",
        dosage: "Follow label instructions",
        precautions: "Drink plenty of water.",
        otc: true
    },
    stomach_pain: {
        name: "Antacid (Calcium Carbonate)",
        dosage: "Chew 1-2 tablets as symptoms occur",
        precautions: "Do not take within 2 hours of other medications.",
        otc: true
    },
    muscle_pain: {
        name: "Ibuprofen or Topical Diclofenac",
        dosage: "Apply gel 3-4 times daily or take 400mg tablet",
        precautions: "Wash hands after applying gel.",
        otc: true
    }
};

export const specialtyMap: Record<string, string[]> = {
    "General Physician": ["fever", "cold", "flu", "weakness", "headache", "cough"],
    "Cardiologist": ["chest pain", "palpitations", "shortness of breath", "high blood pressure"],
    "Dermatologist": ["skin rash", "acne", "hair loss", "itching", "eczema"],
    "Orthopedic": ["joint pain", "back pain", "fracture", "arthritis", "bone pain"],
    "Gastroenterologist": ["stomach pain", "acid reflux", "diarrhea", "constipation", "bloating"],
    "Neurologist": ["migraine", "seizures", "dizziness", "numbness"],
    "Pediatrician": ["child fever", "growth issues", "vaccination"],
    "Psychiatrist": ["anxiety", "depression", "insomnia", "stress"]
};
