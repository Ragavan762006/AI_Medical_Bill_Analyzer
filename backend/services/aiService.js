const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const analyzeBill = async (filePath, mimeType) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
    return getMockBillData();
  }

  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    const fileData = { inlineData: { data: Buffer.from(fs.readFileSync(filePath)).toString("base64"), mimeType } };

    const prompt = `Extract medical bill data as JSON. Include: Hospital_Name, Bill_Date, Total_Amount, Items (name, qty, unit_price, total, cat, expl), Summary (en, hi, ta), Suggestions (en, hi, ta). Explanation must be short.`;

    const result = await model.generateContent([prompt, fileData]);
    return JSON.parse(result.response.text());
  } catch (error) {
    if (error.status === 429) {
      console.warn("Rate limit hit, serving mock data for demo.");
      return getMockBillData();
    }
    console.error("AI Service Error:", error);
    throw new Error("Failed to process bill");
  }
};

const analyzeLabReport = async (filePath, mimeType) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    const fileData = { inlineData: { data: Buffer.from(fs.readFileSync(filePath)).toString("base64"), mimeType } };
    const prompt = `Extract lab data as JSON: Report_Type, Values (name, value, unit, range, status, insight), Executive_Summary. Context: Layperson friendly.`;
    const result = await model.generateContent([prompt, fileData]);
    return JSON.parse(result.response.text());
  } catch (error) { 
    if (error.status === 429) return { Report_Type: "Sample Report (Demo)", Values: [{name: "Hemoglobin", value: "11.5", unit: "g/dL", range: "12-16", status: "Low", insight: "Slightly low, common in mild anemia."}], Executive_Summary: "This is a demo analysis due to high AI traffic. Real results will resume shortly." };
    throw new Error("Lab analysis failed"); 
  }
};

const auditInsurancePolicy = async (policyPath, billPath) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });
    const policyData = { inlineData: { data: Buffer.from(fs.readFileSync(policyPath)).toString("base64"), mimeType: "application/pdf" } };
    const billData = { inlineData: { data: Buffer.from(fs.readFileSync(billPath)).toString("base64"), mimeType: "application/pdf" } };
    const prompt = `Audit bill against policy JSON: Coverage_Audit (list), Rejected_Items (list: {name, reason}), Estimated_Owner_Share, Suggestions (list).`;
    const result = await model.generateContent([prompt, [policyData, billData]]);
    return JSON.parse(result.response.text());
  } catch (error) { 
    if (error.status === 429) return { Coverage_Audit: ["Primary Consultation", "Room Rent (Partial)"], Rejected_Items: [{name: "Hygiene Kit", reason: "Policy Exclusion"}], Estimated_Owner_Share: "₹4,500", Suggestions: ["Contact your TPA for room rent sub-limit clarification."] };
    throw new Error("Insurance audit failed"); 
  }
};

const chatWithAI = async (message, context) => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
    return "I'm currently in 'Demo Mode' because no API Key was found, but I can still tell you that MedicoAudit is designed to help you catch overcharges and understand your medical reports!";
  }
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
      Context: ${JSON.stringify(context)}
      User Question: ${message}
      You are a helpful medical bill assistant. Answer the user's question based on the context provided.
      Keep it professional but empathetic. If they ask about duplicates or overcharging, explain the logic.
      Be concise.
    `;
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    return "I'm having trouble responding right now. Please try again.";
  }
};

const getMockBillData = () => ({
  Hospital_Name: "Apollo Hospitals (Mock Audit)",
  Bill_Date: "2024-04-13",
  Total_Amount: 18450,
  items: [
    { name: "Specialist Consultation", quantity: 1, unit_price: 1500, total_price: 1500, category: "Consultation", explanation: "Professional fee for neuro-specialist consultation.", flagged: false },
    { name: "Room Rent - Deluxe", quantity: 2, unit_price: 6500, total_price: 13000, category: "Room Charge", explanation: "Daily inpatient stay charges for a private deluxe room.", flagged: true, validationMessage: "Daily rate ₹6,500 exceeds local market average (₹4,500)." },
    { name: "Gloves & Sanitizer Kit", quantity: 10, unit_price: 250, total_price: 2500, category: "Miscellaneous", explanation: "Standard hygiene and personal protective equipment.", isDuplicate: true, duplicateWarning: "Duplicate Charge: Hygiene kits usually included in room rent." },
    { name: "Lipid Profile Panel", quantity: 1, unit_price: 1450, total_price: 1450, category: "Lab Test", explanation: "Blood test to measure cholesterol and triglyceride levels.", flagged: false }
  ],
  Summary: "This audit detected ₹2,500 in duplicate charges and ₹4,000 in higher-than-average room rates. The billing for consultation and lab tests is within standard limits.",
  Summary_Hindi: "इस ऑडिट में ₹2,500 के दोहरे शुल्क और औसत से अधिक रूम रेट में ₹4,000 का पता चला है। परामर्श और लैब टेस्ट का बिल मानक सीमा के भीतर है।",
  Summary_Tamil: "இந்த தணிக்கையில் ₹2,500 நகல் கட்டணங்கள் மற்றும் சராசரியை விட ₹4,000 கூடுதல் அறை வாடகை கண்டறியப்பட்டது. ஆலோசனை மற்றும் ஆய்வக சோதனைகளுக்கான கட்டணம் நிலையான வரம்பிற்குள் உள்ளது.",
  Suggestions: ["Discuss the room rent sub-limit with your insurance TPA.", "Request a refund for the duplicate hygiene kit charges."],
  Suggestions_Hindi: ["अपनी बीमा कंपनी के साथ रूम रेंट सब-लिमिट पर चर्चा करें।", "दोहरे स्वच्छता किट शुल्क के लिए धनवापसी का अनुरोध करें।"],
  Suggestions_Tamil: ["உங்கள் காப்பீட்டு TPA உடன் அறை வாடகை துணை வரம்பைப் பற்றி விவாதிக்கவும்.", "நகல் சுகாதார கிட் கட்டணங்களுக்கு பணத்தைத் திரும்பப் பெறக் கோருங்கள்।"]
});

module.exports = { analyzeBill, analyzeLabReport, auditInsurancePolicy, chatWithAI };
