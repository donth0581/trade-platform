const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const axios = require("axios");


/*
-----------------------------------
AI Price Intelligence (Mock)
GET /api/ai/price-intelligence?product=:name
-----------------------------------
*/

router.get("/price-intelligence", authMiddleware, async (req, res) => {
  try {
    const { product } = req.query;

    if (!product) {
      return res.status(400).json({ error: "Product name is required" });
    }

    console.log(`[AI] Generating Price Intelligence for: ${product}`);

    // Generate some mock price data based on the string length to have some determinism
    const baseValue = product.length * 15 + 100;
    const minPrice = baseValue * 0.8;
    const maxPrice = baseValue * 1.3;

    // A simple mock AI response
    const mockData = {
      product: product,
      currency: "USD",
      globalPriceRange: {
        min: minPrice.toFixed(2),
        max: maxPrice.toFixed(2)
      },
      trend: minPrice % 2 === 0 ? "Upward" : "Stable",
      confidenceScore: 85 + (product.length % 10), // Random confidence between 85-94
      lastUpdated: new Date().toISOString(),
      insights: [
        `High demand observed in North America and Europe.`,
        `Supply chain disruptions slightly affecting the price.`,
        `Expected to remain ${minPrice % 2 === 0 ? "bullish" : "stable"} over the next quarter.`
      ]
    };

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    res.json(mockData);

  } catch (error) {
    console.error("AI Price Intelligence Error:", error);
    res.status(500).json({ error: "Failed to fetch AI Price Intelligence" });
  }
});

/*
-----------------------------------
AI Trade Assistant (Mock)
POST /api/ai/trade-assistant
-----------------------------------
*/

router.post("/trade-assistant", authMiddleware, async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    console.log(`[AI] Processing Trade Assistant query: ${query}`);

    // --- Multi-AI Integration (Groq -> Gemini -> Knowledge Base) ---
    
    // 1. Try Groq AI
    if (process.env.GROQ_API_KEY) {
      const groqModels = ["llama-3.3-70b-versatile", "llama3-70b-8192", "llama3-8b-8192"];
      for (const model of groqModels) {
        try {
          const groqResponse = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
              model: model,
              messages: [
                {
                  role: "system",
                  content: "You are an expert Global Trade Assistant. Help importers and exporters with documentation, customs rules, logistics, and compliance."
                },
                { role: "user", content: query }
              ],
              temperature: 0.7,
              max_tokens: 500
            },
            {
              headers: {
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json"
              }
            }
          );

          if (groqResponse.data?.choices?.[0]?.message?.content) {
            return res.json({ reply: groqResponse.data.choices[0].message.content });
          }
        } catch (groqError) {
          console.log(`Groq failed with ${model}, trying next...`);
        }
      }
    }

    // 2. Try Gemini AI (Direct REST API with v1/v1beta fallback)
    if (process.env.GEMINI_API_KEY) {
      const geminiModels = ["gemini-1.5-flash", "gemini-1.5-pro"];
      const versions = ["v1beta", "v1"];
      
      outerGemini: for (const v of versions) {
        for (const mName of geminiModels) {
          try {
            const url = `https://generativelanguage.googleapis.com/${v}/models/${mName}:generateContent?key=${process.env.GEMINI_API_KEY}`;
            const response = await axios.post(url, {
              contents: [{ parts: [{ text: `You are an expert Global Trade Assistant. Query: ${query}` }] }]
            });

            if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
              return res.json({ reply: response.data.candidates[0].content.parts[0].text });
            }
          } catch (e) {
            // Only log significant errors, ignore discovery noise
            if (e.response?.status !== 404 && e.response?.status !== 429) {
              console.log(`Gemini REST failed with ${mName} on ${v}:`, e.message);
            }
          }
        }
      }
    }

    // 3. --- Enhanced Fallback Knowledge Base ---
    let reply = "";
    const lowerQuery = query.toLowerCase();

    const knowledgeBase = [
      {
        keywords: ["document", "paperwork", "invoice", "packing list"],
        response: "Essential documents for global trade include:\n- **Commercial Invoice**: Details the transaction between buyer and seller.\n- **Packing List**: Specifics of the cargo's contents and weight.\n- **Bill of Lading (B/L)**: The contract of carriage and title to the goods.\n- **Certificate of Origin**: Proves where the goods were manufactured.\n- **Insurance Certificate**: Protection against loss or damage."
      },
      {
        keywords: ["rule", "customs", "compliance", "regulation", "hs code"],
        response: "Trade compliance is critical. Always check:\n1. **HS Code**: Ensure correct classification to avoid tariff penalties.\n2. **Import Licenses**: Some products (chemicals, weapons, seeds) require special permits.\n3. **Incoterms**: Clearly define who is responsible for shipping, insurance, and duties (e.g., FOB, CIF, DDP).\n4. **Sanctions**: Verify that the destination and the partner are not on restricted lists."
      },
      {
        keywords: ["payment", "lc", "letter of credit", "transfer", "tt"],
        response: "Secure payment methods are vital in international trade:\n- **Letter of Credit (L/C)**: Banks guarantee payment upon document submission. Safest for both parties.\n- **Telegraphic Transfer (T/T)**: Direct bank transfer. Often 30% advance, 70% against documents.\n- **Escrow**: Using a third party to hold funds until delivery is confirmed."
      },
      {
        keywords: ["shipping", "freight", "logistics", "container", "port"],
        response: "Logistics considerations:\n- **FCL vs LCL**: Full Container Load vs Less than Container Load.\n- **Transit Time**: Sea freight is cheaper but takes 20-40 days; Air freight is fast (3-7 days) but expensive.\n- **Forwarders**: A good freight forwarder can manage the entire door-to-door process for you."
      },
      {
        keywords: ["hello", "hi", "hey", "who are you"],
        response: "Hello! I am your AI Trade Assistant. I can help you with questions about shipping documents, customs compliance, global trade rules, and payment terms. How can I assist your trade journey today?"
      }
    ];

    const match = knowledgeBase.find(item => 
      item.keywords.some(keyword => lowerQuery.includes(keyword))
    );

    if (match) {
      reply = match.response;
    } else if (lowerQuery.length < 10) {
      reply = "I'm here to help! Could you please provide more details about your trade query (e.g., 'What documents do I need for electronics?' or 'Explain Incoterms')?";
    } else {
      reply = `I've analyzed your query regarding "${query}". While I don't have a specific answer for that particular edge case, generally, trade involves strict adherence to bilateral agreements. I recommend checking the ICC (International Chamber of Commerce) guidelines for the most detailed rules. What else can I help with?`;
    }

    await new Promise(resolve => setTimeout(resolve, 800));
    res.json({ reply });

  } catch (error) {
    console.error("AI Assistant Error:", error);
    res.status(500).json({ error: "Failed to process AI Trade Assistant query" });
  }
});

module.exports = router;
