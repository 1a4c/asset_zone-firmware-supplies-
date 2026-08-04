import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Server-side Gemini AI Assistant for Firmware & Risk Analysis
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "GEMINI_API_KEY 未設定，無法調用 AI 診斷引擎。"
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });

    const {
      mosfetFreq,
      mosfetVoltage,
      chebyshevOrder,
      pqSlotsState,
      arSensingArea,
      currentLeakage,
      signalLeakage,
      socket0Load,
      socket1Load,
      gammaPeak,
      minRiskEstimation,
      memoryStrategy,
      fragRatio,
      latencyUs
    } = req.body;

    const prompt = `你是一位高階韌體與嵌入式系統架構專家（Specialist in Linux Parallel Kernel, DSP Filters, AR Sensing, & Quantitative Risk Modeling）。
請根據以下「智慧資產韌體平行核心」即時模擬數據進行系統狀態診斷與優化建議：

【系統與 MOSFET 時脈參數】
- MOSFET 功率時脈頻率: ${mosfetFreq || 500} kHz
- MOSFET 工作電壓: ${mosfetVoltage || 12} V
- Chebyshev 濾波器階數: ${chebyshevOrder || 6} 階

【核心與佇列狀態】
- 三槽反向優先佇列狀態: ${JSON.stringify(pqSlotsState || { slot0: 4, slot1: 8, slot2: 12 })}

【AR 感測與矩形視窗檢查】
- AR 感測覆蓋區域: ${arSensingArea || 120} m²
- 檢測到之電流漏電 (Current Leakage): ${currentLeakage || 0.42} mA
- 檢測到之訊號漏訊 (Signal Leakage): ${signalLeakage || -68.5} dBm

【CPU Socket 浮點運算分派】
- CPU Socket 0 負載: ${socket0Load || 45}%
- CPU Socket 1 負載: ${socket1Load || 52}%

【Gamma 峰值與 Black-Scholes 最小風險估計】
- Gamma 峰值 (Gamma Peak): ${gammaPeak || 0.0845}
- Black-Scholes 最小風險估計 (Min Risk Estimation R_min): ${minRiskEstimation || 0.0124}

【記憶體分配策略】
- 當前策略: ${memoryStrategy || "Slab Allocator"}
- 記憶體碎片化率: ${fragRatio || 3.8}%
- 平均分配延遲: ${latencyUs || 1.2} μs

請以繁體中文提供專業分析報告，報告需包含下列 4 個主題（格式請保持清晰、專業、條列化）：
1. 核心時脈與 Chebyshev 濾波器穩定度診斷
2. AR 矩形視窗漏電/漏訊安全風險評估
3. CPU Socket 浮點分派與 Black-Scholes 最小風險指標解讀
4. 韌體記憶體分配策略（Slab/Buddy/Arena）調整與效能優化建議`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction: "請扮演極具經驗的高階嵌入式韌體與Linux核心專精工程師，以繁體中文提供專業精確的系統診斷報告。",
        temperature: 0.7
      }
    });

    res.json({
      analysis: response.text || "無法取得 AI 分析報告內容。"
    });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    res.status(500).json({
      error: "AI 診斷執行失敗: " + (err.message || String(err))
    });
  }
});

// Vite middleware and static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Smart Asset Firmware App] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
