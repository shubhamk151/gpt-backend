import "dotenv/config";

const getOpenAIAPIResponse = async (message) => {
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "openai/gpt-4o-mini",
      messages: [{ role: "user", content: message }],
    }),
  };
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      options
    );
    const data = await response.json();

    if (!response.ok) {
      console.error("API Error:", data);
      throw new Error(data.error?.message || "API request failed");
    }

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error("Invalid API response format:", data);
      throw new Error("Invalid response format from API");
    }

    return data.choices[0].message.content;
  } catch (err) {
    console.error("Error in getOpenAIAPIResponse:", err.message);
    throw err;
  }
};

export default getOpenAIAPIResponse;
