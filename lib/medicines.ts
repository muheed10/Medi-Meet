export const medicines: Record<string, { name: string; dosage: string }[]> = {
    fever: [
        { name: "Paracetamol", dosage: "500mg after food every 6 hours" },
        { name: "Ibuprofen", dosage: "400mg after food every 8 hours" }
    ],
    headache: [
        { name: "Ibuprofen", dosage: "400mg after food" },
        { name: "Aspirin", dosage: "300mg after food" }
    ],
    cold: [
        { name: "Cetirizine", dosage: "10mg once daily at night" },
        { name: "Phenylephrine", dosage: "10mg every 4 hours" }
    ],
    cough: [
        { name: "Dextromethorphan syrup", dosage: "10ml every 6 hours" },
        { name: "Guaifenesin", dosage: "200mg every 4 hours" }
    ],
    stomach_pain: [
        { name: "Dicyclomine", dosage: "10mg before food" },
        { name: "Antacid", dosage: "1 tablet chewed after food" }
    ],
    acne: [
        { name: "Benzoyl Peroxide Gel", dosage: "Apply once daily at night" },
        { name: "Salicylic Acid Face Wash", dosage: "Use twice daily" }
    ],
    joint_pain: [
        { name: "Diclofenac Gel", dosage: "Apply 3 times a day" },
        { name: "Calcium Supplement", dosage: "500mg once daily" }
    ],
    anxiety: [
        { name: "Ashwagandha", dosage: "300mg once daily (Supplement)" }
    ]
};
