import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initialize GoogleGenAI client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory admin settings & state for ALYA IA platform
let platformSettings = {
  platformName: "ALYA IA",
  maintenanceMode: false,
  defaultModel: "gemini-4-hydrogen",
  allowFreeTier: true,
  freeCreditsDefault: 5000,
  pricingTiers: [
    { id: "free", name: "Explorer (Free)", price: 0, credits: 5000, features: ["Access to Gemini Flash", "Standard Speed", "Community Support"] },
    { id: "pro", name: "Professional", price: 29, credits: 50000, features: ["Access to Gemini 4 Neon", "Priority Processing", "Advanced Code & Reasoning", "API Access"] },
    { id: "enterprise", name: "Enterprise Ultra", price: 199, credits: 500000, features: ["Dedicated Capacity", "Custom Fine-tuning", "24/7 Priority Support", "Unlimited Team Seats"] }
  ],
  systemPrompt: "You are ALYA IA, an elite, highly intelligent, professional artificial intelligence assistant engineered to deliver exceptional insights, code, and structured analysis."
};

let usersDb = [
  { id: "u_1", name: "Alex Rivers", email: "alex@alyai.com", role: "admin", tier: "enterprise", creditsRemaining: 489200, status: "active", joined: "2026-01-15" },
  { id: "u_2", name: "Elena Rostova", email: "elena@techcorp.io", role: "user", tier: "pro", creditsRemaining: 42100, status: "active", joined: "2026-02-01" },
  { id: "u_3", name: "Marcus Chen", email: "marcus@designlab.co", role: "user", tier: "free", creditsRemaining: 3400, status: "active", joined: "2026-02-10" },
  { id: "u_4", name: "Sarah Jenkins", email: "sarah@ai-research.org", role: "user", tier: "pro", creditsRemaining: 29500, status: "active", joined: "2026-02-18" }
];

let usageLogs = [
  { id: "log_101", user: "elena@techcorp.io", model: "gemini-4-hydrogen", task: "React TypeScript Architecture", tokens: 1420, cost: 0.04, timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString() },
  { id: "log_102", user: "marcus@designlab.co", model: "gemini-3.5-flash-lite", task: "Brand Copywriting", tokens: 650, cost: 0.01, timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
  { id: "log_103", user: "alex@alyai.com", model: "gemini-4-hydrogen", task: "Admin Analytics Review", tokens: 2310, cost: 0.07, timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString() }
];

async function startServer() {
  const app = express();
  app.use(express.json());

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // API Routes
  
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', platform: 'ALYA IA', time: new Date().toISOString() });
  });

  // Gemini Generation Endpoint
  app.post('/api/ai/generate', async (req, res) => {
    try {
      const { prompt, model = platformSettings.defaultModel, systemInstruction, temperature } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const activeModel = model || platformSettings.defaultModel;
      const sysInst = systemInstruction || platformSettings.systemPrompt;

      const response = await ai.models.generateContent({
        model: activeModel,
        contents: prompt,
        config: {
          systemInstruction: sysInst,
          ...(temperature !== undefined ? { temperature } : {})
        }
      });

      const text = response.text || '';
      
      // Log usage
      usageLogs.unshift({
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        user: 'Current User',
        model: activeModel,
        task: prompt.substring(0, 40) + (prompt.length > 40 ? '...' : ''),
        tokens: Math.round(text.length / 4 + prompt.length / 4),
        cost: Number(((text.length / 4) * 0.00002).toFixed(4)),
        timestamp: new Date().toISOString()
      });

      if (usageLogs.length > 100) usageLogs.pop();

      res.json({ text, model: activeModel, tokensUsed: Math.round(text.length / 4) });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      res.status(500).json({ 
        error: error.message || 'Failed to generate AI response from Gemini API',
        details: 'Please check your GEMINI_API_KEY in Settings > Secrets if this persists.'
      });
    }
  });

  // Admin: Get Platform Stats
  app.get('/api/admin/stats', (req, res) => {
    const totalUsers = usersDb.length;
    const activePaidUsers = usersDb.filter(u => u.tier !== 'free').length;
    const totalTokens = usageLogs.reduce((acc, l) => acc + l.tokens, 0);
    const mrr = usersDb.reduce((acc, u) => {
      const tier = platformSettings.pricingTiers.find(t => t.id === u.tier);
      return acc + (tier ? tier.price : 0);
    }, 0);

    res.json({
      totalUsers,
      activePaidUsers,
      totalTokens,
      mrr,
      revenueMonthly: mrr,
      usageLogs,
      users: usersDb,
      settings: platformSettings
    });
  });

  // Admin: Update Settings
  app.post('/api/admin/settings', (req, res) => {
    const { platformName, maintenanceMode, defaultModel, systemPrompt, pricingTiers } = req.body;
    if (platformName) platformSettings.platformName = platformName;
    if (typeof maintenanceMode === 'boolean') platformSettings.maintenanceMode = maintenanceMode;
    if (defaultModel) platformSettings.defaultModel = defaultModel;
    if (systemPrompt) platformSettings.systemPrompt = systemPrompt;
    if (pricingTiers) platformSettings.pricingTiers = pricingTiers;

    res.json({ success: true, settings: platformSettings });
  });

  // Admin: Update User Tier or Credits
  app.post('/api/admin/users/:id/update', (req, res) => {
    const { id } = req.params;
    const { tier, creditsRemaining, status } = req.body;
    const user = usersDb.find(u => u.id === id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (tier) user.tier = tier;
    if (creditsRemaining !== undefined) user.creditsRemaining = creditsRemaining;
    if (status) user.status = status;

    res.json({ success: true, user });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ALYA IA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
