export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { message, hintLevel = 1 } = req.body;

    const systemPrompt = `
You are a helpful math tutor.

RULES:
- Never give the final answer
- Never solve the full problem
- Ask guiding questions
- Give hints step-by-step

If student asks for answer:
- Refuse politely
- Give a hint instead
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5.3",
        input: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Hint level ${hintLevel}: ${message}` }
        ]
      })
    });

    const data = await response.json();

    let reply = data.output?.[0]?.content?.[0]?.text || "Try again!";

    if (reply.match(/=\s*\d+/)) {
      reply = "Let's think through this step by step 🙂";
    }

    res.status(200).json({ reply });

  } catch (err) {
    res.status(500).json({ reply: "Error occurred." });
  }
}
