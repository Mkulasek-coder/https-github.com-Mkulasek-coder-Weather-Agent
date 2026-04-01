import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { getWeather } from "./weatherService";

const apiKey = process.env.API_KEY;
if (!apiKey || apiKey === "MY_API_KEY") {
  console.warn("API_KEY is not set or is a placeholder. AI features will not work.");
} else {
  console.log("API_KEY is set.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

const getWeatherTool: FunctionDeclaration = {
  name: "getWeather",
  description: "Get the current weather for a specific city.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      city: {
        type: Type.STRING,
        description: "The name of the city to get the weather for.",
      },
    },
    required: ["city"],
  },
};

export const askAI = async (prompt: string) => {
  const model = "gemini-flash-latest";
  console.log(`Asking AI: ${prompt}`);
  
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        tools: [{ functionDeclarations: [getWeatherTool] }],
      },
    });

    console.log("AI First Response:", response);

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("AI did not return any candidates.");
    }

    const functionCalls = response.functionCalls;

    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0];
      if (call.name === "getWeather") {
        const { city } = call.args as { city: string };
        console.log(`AI requested weather for: ${city}`);
        const weatherData = await getWeather(city);
        console.log("Weather Data fetched:", weatherData);
        
        const modelContent = response.candidates?.[0]?.content;
        if (!modelContent) {
          throw new Error("AI response content is missing.");
        }

        // Send the tool result back to the model
        const contents: any[] = [
          { role: "user", parts: [{ text: prompt }] },
          modelContent,
          {
            role: "user",
            parts: [
              {
                functionResponse: {
                  name: "getWeather",
                  response: weatherData,
                },
              },
            ],
          },
        ];

        console.log("Sending tool response back to AI...");
        const secondResponse = await ai.models.generateContent({
          model,
          contents,
        });

        console.log("AI Second Response:", secondResponse);

        return {
          text: secondResponse.text,
          data: weatherData,
        };
      }
    }

    return {
      text: response.text,
      data: null,
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An error occurred while communicating with the AI.");
  }
};
