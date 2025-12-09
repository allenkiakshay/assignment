import { GoogleGenAI } from "@google/genai";
import { BedrockRuntimeClient, InvokeModelWithResponseStreamCommand } from "@aws-sdk/client-bedrock-runtime";
import { NextRequest } from "next/server";
import { AGENTS } from "@/utils/constants";

const bedrockClient = new BedrockRuntimeClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  }
});

export async function POST(req: NextRequest) {
  try {
    let { modelId, prompt, history, systemInstruction } = await req.json();

    // Look up the model in AGENTS to get the actual model ID and provider
    const baseAgent = AGENTS.find(m => m.id === modelId);
    let actualModelId = modelId;
    
    if (baseAgent) {
      // Use the baseModelId if available
      if (baseAgent.baseModelId) {
        actualModelId = baseAgent.baseModelId;
      }
      
      // Use description as system instruction if available and not provided in request
      if (baseAgent.description && !systemInstruction) {
        systemInstruction = baseAgent.description;
      }
      
      // Route based on provider
      if (baseAgent.provider === 'AWS Bedrock') {
        return handleBedrockRequest(actualModelId, prompt, history, systemInstruction);
      } else if (baseAgent.provider === 'Google') {
        return handleGoogleRequest(actualModelId, prompt, history, systemInstruction);
      }
    }

    // Fallback: check if it's a direct AWS ARN or Anthropic model
    if (modelId && (modelId.startsWith('anthropic.') || modelId.startsWith('arn:aws:bedrock:'))) {
      return handleBedrockRequest(modelId, prompt, history, systemInstruction);
    }

    // Default to Google
    return handleGoogleRequest(actualModelId, prompt, history, systemInstruction);

  } catch (error: any) {
    console.error("Error in chat API:", error);
    const status = error.status || 500;
    const message = error.message || 'Error processing chat request';
    return new Response(JSON.stringify({ error: message }), { 
      status,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function handleBedrockRequest(modelId: string, prompt: string, history: any[], systemInstruction: string) {
  const messages = history.map((msg: any) => ({
    role: msg.role === 'model' ? 'assistant' : 'user',
    content: msg.parts[0].text
  }));

  messages.push({ role: 'user', content: prompt });

  const payload = {
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: 1000,
    system: systemInstruction,
    messages: messages,
  };

  const command = new InvokeModelWithResponseStreamCommand({
    modelId: modelId,
    contentType: "application/json",
    accept: "application/json",
    body: JSON.stringify(payload),
  });

  const response = await bedrockClient.send(command);

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      let fullResponse = "";
      if (response.body) {
        for await (const chunk of response.body) {
          if (chunk.chunk && chunk.chunk.bytes) {
            const decoded = new TextDecoder().decode(chunk.chunk.bytes);
            const parsed = JSON.parse(decoded);
            if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
              const text = parsed.delta.text;
              fullResponse += text;
              const data = JSON.stringify({ text });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
        }
      }
      
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}

async function handleGoogleRequest(modelId: string, prompt: string, history: any[], systemInstruction: string) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    
    if (!apiKey) {
      return new Response("API key not found", { status: 500 });
    }

    if (!prompt) {
      return new Response("Prompt is required", { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const geminiModelName = modelId;

    if (!geminiModelName) {
      return new Response("Model ID is required", { status: 400 });
    }
    
    const contents = [
      ...(history?.map((msg: any) => ({
        role: msg.role,
        parts: msg.parts
      })) || []),
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ];

    const result = await ai.models.generateContentStream({
      model: geminiModelName,
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        maxOutputTokens: 1000,
      },
    });
    
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        let fullResponse = "";
        try {
          for await (const chunk of result) {
            const text = chunk.text;
            if (text) {
              fullResponse += text;
              const data = JSON.stringify({ text });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
          
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
}
