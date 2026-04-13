const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const { analyzeBill, analyzeLabReport, auditInsurancePolicy, chatWithAI } = require("./services/aiService");
const { validatePrices, detectDuplicates } = require("./services/validationService");
const Bill = require("./models/Bill");
const User = require("./models/User");
const auth = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const mongoose = require("mongoose");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Ping Route
app.get("/api/ping", (req, res) => {
  res.json({ status: "ok", message: "Backend is reachable" });
});

// Routes
app.use("/api/auth", authRoutes);

// MongoDB Connection
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("MongoDB connection error:", err));
}

// Multi-file upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Chat Endpoint
app.post("/api/chat", auth, async (req, res) => {
  try {
    const { message, context } = req.body;
    const response = await chatWithAI(message, context);
    res.json({ response });
  } catch (err) {
    res.status(500).json({ error: "Chat failed" });
  }
});

// Lab Report Endpoint
app.post("/api/analyze-report", auth, upload.single("report"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file" });
    const result = await analyzeLabReport(req.file.path, req.file.mimetype);
    fs.unlinkSync(req.file.path);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Insurance Audit Endpoint (Policy + Bill)
app.post("/api/audit-insurance", auth, upload.fields([{ name: 'policy' }, { name: 'bill' }]), async (req, res) => {
  try {
    if (!req.files || !req.files.policy || !req.files.bill) {
      return res.status(400).json({ error: "Policy and Bill required" });
    }
    const result = await auditInsurancePolicy(req.files.policy[0].path, req.files.bill[0].path);
    fs.unlinkSync(req.files.policy[0].path);
    fs.unlinkSync(req.files.bill[0].path);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/analyze", auth, upload.single("bill"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { path: filePath, mimetype } = req.file;
    
    // 1. AI Analysis
    const rawAnalysis = await analyzeBill(filePath, mimetype);
    
    // 2. Pricing Validation
    const pricedItems = validatePrices(rawAnalysis.items);
    
    // 3. Duplicate Detection
    const finalItems = detectDuplicates(pricedItems);
    
    // 4. Persistence
    let savedBill = null;
    if (mongoose.connection.readyState === 1) {
      savedBill = await Bill.create({
        user: req.user ? req.user.id : null,
        hospitalName: rawAnalysis.Hospital_Name,
        billDate: rawAnalysis.Bill_Date,
        totalAmount: rawAnalysis.Total_Amount,
        items: finalItems,
        summary: {
          en: rawAnalysis.Summary,
          hi: rawAnalysis.Summary_Hindi,
          ta: rawAnalysis.Summary_Tamil
        },
        suggestions: {
          en: rawAnalysis.Suggestions,
          hi: rawAnalysis.Suggestions_Hindi,
          ta: rawAnalysis.Suggestions_Tamil
        }
      });
    }

    // 5. Cleanup
    fs.unlinkSync(filePath);

    res.json({
      ...rawAnalysis,
      items: finalItems,
      billId: savedBill?._id,
      processedAt: new Date(),
    });
  } catch (error) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze bill" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "AI Medical Bill Analyzer API is running" });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
