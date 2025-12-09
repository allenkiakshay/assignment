import { Agent } from '@/types';

export const AGENTS: Agent[] = [
  { 
    id: 'gemini-2.0-flash-exp', 
    name: 'General Assistant (Gemini 2.0 Flash)', 
    provider: 'Google', 
    description: 'Fast and versatile multimodal model for general tasks', 
    baseModelId: 'gemini-2.0-flash-exp' 
  },
  { 
    id: 'gemini-1.5-pro', 
    name: 'Complex Reasoning (Gemini 1.5 Pro)', 
    provider: 'Google', 
    description: 'Mid-size multimodal model for complex reasoning and analysis', 
    baseModelId: 'gemini-1.5-pro' 
  },
  { 
    id: 'gemini-1.5-flash', 
    name: 'Fast Tasks (Gemini 1.5 Flash)', 
    provider: 'Google', 
    description: 'Fast and cost-effective model for simple tasks', 
    baseModelId: 'gemini-1.5-flash' 
  },
  { 
    id: 'claude-sonnet-4.5', 
    name: 'Coding Expert (Claude 4.5 Sonnet)', 
    provider: 'AWS Bedrock', 
    description: 'Top-tier model for coding and complex problem solving', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/global.anthropic.claude-sonnet-4-5-20250929-v1:0' 
  },
  { 
    id: 'claude-sonnet-4', 
    name: 'Advanced Reasoning (Claude 4 Sonnet)', 
    provider: 'AWS Bedrock', 
    description: 'High capability model for reasoning and analysis', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-sonnet-4-20250514-v1:0' 
  },
  { 
    id: 'claude-haiku-4.5', 
    name: 'Quick Chat (Claude 4.5 Haiku)', 
    provider: 'AWS Bedrock', 
    description: 'Fast and efficient model for quick interactions', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/global.anthropic.claude-haiku-4-5-20251001-v1:0' 
  },
  { 
    id: 'claude-3.7-sonnet', 
    name: 'Balanced Assistant (Claude 3.7 Sonnet)', 
    provider: 'AWS Bedrock', 
    description: 'Balanced performance for a wide range of tasks', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-7-sonnet-20250219-v1:0' 
  },
  { 
    id: 'claude-3.5-sonnet-v2', 
    name: 'Coding Assistant (Claude 3.5 Sonnet v2)', 
    provider: 'AWS Bedrock', 
    description: 'Excellent for coding and technical tasks', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-5-sonnet-20241022-v2:0' 
  },
  { 
    id: 'claude-3.5-sonnet-v1', 
    name: 'Legacy Coding (Claude 3.5 Sonnet v1)', 
    provider: 'AWS Bedrock', 
    description: 'Previous version of Claude 3.5 Sonnet', 
    baseModelId: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-5-sonnet-20240222-v1:0' 
  },
  { 
    id: 'gpt-4-turbo', 
    name: 'GPT-4 Turbo', 
    provider: 'AWS Bedrock', 
    description: 'OpenAI GPT-4 Turbo via AWS Bedrock', 
    baseModelId: 'openai.gpt-oss-120b-1:0' 
  },
  { 
    id: 'deepseek-v3', 
    name: 'Deepseek V3', 
    provider: 'AWS Bedrock', 
    description: 'Deepseek V3 via AWS Bedrock', 
    baseModelId: 'deepseek.v3-v1:0' 
  },
];

export const AVAILABLE_MODELS = {
  'Google': [
    { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' },
  ],
  'AWS Bedrock': [
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/global.anthropic.claude-sonnet-4-5-20250929-v1:0', name: 'Claude 4.5 Sonnet' },
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-sonnet-4-20250514-v1:0', name: 'Claude 4 Sonnet' },
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/global.anthropic.claude-haiku-4-5-20251001-v1:0', name: 'Claude 4.5 Haiku' },
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-7-sonnet-20250219-v1:0', name: 'Claude 3.7 Sonnet' },
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-5-sonnet-20241022-v2:0', name: 'Claude 3.5 Sonnet v2' },
    { id: 'arn:aws:bedrock:ap-south-1:302382313747:inference-profile/apac.anthropic.claude-3-5-sonnet-20240222-v1:0', name: 'Claude 3.5 Sonnet v1' },
    { id: 'openai.gpt-oss-120b-1:0', name: 'GPT-4 Turbo' },
    { id: 'deepseek.v3-v1:0', name: 'Deepseek V3' },
  ]
};

export const PROVIDER_ICONS: Record<string, string> = {
  'Google': 'M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z', // Lightning bolt
  'AWS Bedrock': 'M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9', // Cube
  'default': 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z'
};
