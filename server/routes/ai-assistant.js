// server/routes/ai-assistant.js
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

// ✅ Load .env from project root
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../../.env") });

import express from 'express';
import { body, validationResult } from 'express-validator';
import OpenAI from 'openai';
import Transaction from '../models/Transaction.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// ✅ Initialize OpenAI safely
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ---------------------------
// Generate financial context
// ---------------------------
const generateFinancialContext = (userTransactions) => {
  const totalIncome = userTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = userTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpenses;

  const categorySpending = {};
  userTransactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
    });

  const topExpenseCategory = Object.entries(categorySpending)
    .sort(([, a], [, b]) => b - a)[0];

  const recentTransactions = userTransactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return {
    totalIncome,
    totalExpenses,
    netProfit,
    totalTransactions: userTransactions.length,
    topExpenseCategory: topExpenseCategory?.[0] || 'N/A',
    topExpenseCategoryAmount: topExpenseCategory?.[1] || 0,
    categoryBreakdown: categorySpending,
    recentTransactions: recentTransactions.map(t => ({
      type: t.type,
      category: t.category,
      amount: t.amount,
      description: t.description,
      date: t.date
    })),
    profitMargin: totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : 0,
    expenseRatio: totalIncome > 0 ? ((totalExpenses / totalIncome) * 100).toFixed(1) : 0
  };
};

// ---------------------------
// Generate AI response
// ---------------------------
const generateAIResponse = async (question, financialContext) => {
  try {
    const systemPrompt = `You are a professional financial advisor AI assistant for FinSight... (same system content)`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;

    let suggestions = [];
    const questionLower = question.toLowerCase();

    if (questionLower.includes('spending') || questionLower.includes('expense')) {
      suggestions = ['What are my top 3 expense categories?', 'How can I reduce my monthly expenses?', 'Show me my spending trends', 'Compare my expenses to last month'];
    } else if (questionLower.includes('income') || questionLower.includes('revenue')) {
      suggestions = ['How can I increase my income?', 'What\'s my income growth rate?', 'Show me my income sources', 'Analyze my profit margins'];
    } else if (questionLower.includes('budget') || questionLower.includes('save')) {
      suggestions = ['Create a monthly budget plan', 'What\'s the 50/30/20 rule?', 'How much should I save monthly?', 'Set up an emergency fund'];
    } else {
      suggestions = ['Analyze my spending patterns', 'How can I save more money?', 'Show me my financial health', 'Give me budgeting tips'];
    }

    return {
      response: aiResponse,
      suggestions,
      insights: {
        totalIncome: financialContext.totalIncome,
        totalExpenses: financialContext.totalExpenses,
        netProfit: financialContext.netProfit,
        topCategory: financialContext.topExpenseCategory,
        profitMargin: financialContext.profitMargin,
        expenseRatio: financialContext.expenseRatio
      }
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    return {
      response: `I'm having trouble connecting to AI services. You have ${financialContext.totalTransactions} transactions...`,
      suggestions: ['Analyze my spending patterns', 'How can I save more money?', 'Show me my income trends', 'Give me budgeting advice'],
      insights: {
        totalIncome: financialContext.totalIncome,
        totalExpenses: financialContext.totalExpenses,
        netProfit: financialContext.netProfit,
        topCategory: financialContext.topExpenseCategory
      }
    };
  }
};

// ---------------------------
// Routes
// ---------------------------
router.post('/chat', auth, [
  body('message').trim().isLength({ min: 1 }).withMessage('Message is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { message } = req.body;
    const userTransactions = await Transaction.find({ userId: req.userId });

    if (userTransactions.length === 0) {
      return res.json({
        message,
        response: "I'd love to help... (same fallback message)",
        suggestions: ['Add your first transaction', 'How do I track my expenses?', 'What categories should I use?', 'Tell me about budgeting basics'],
        insights: { totalTransactions: 0, totalIncome: 0, totalExpenses: 0, netProfit: 0 },
        timestamp: new Date().toISOString()
      });
    }

    const financialContext = generateFinancialContext(userTransactions);
    const aiResponse = await generateAIResponse(message, financialContext);

    res.json({
      message,
      response: aiResponse.response,
      suggestions: aiResponse.suggestions,
      insights: aiResponse.insights,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI Assistant error:', error);
    res.status(500).json({
      message: 'AI Assistant temporarily unavailable',
      response: 'I apologize... (same fallback response)',
      suggestions: ['Try asking again', 'Check your transaction data', 'Contact support if issues persist']
    });
  }
});

export default router;
