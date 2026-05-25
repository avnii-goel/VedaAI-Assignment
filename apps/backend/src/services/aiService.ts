import { buildAssignmentPrompt } from './promptEngine';
import { IAssignment } from '../models/assignment.model';
import { z } from 'zod';
import axios from 'axios';

const SectionQuestionSchema = z.object({
  questionText: z.string(),
  type: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  marks: z.number(),
  answerText: z.string().optional(),
  diagramKeyword: z.string().optional(),
});

const SectionSchema = z.object({
  sectionTitle: z.string(),
  instruction: z.string(),
  questions: z.array(SectionQuestionSchema),
});

const PaperResponseSchema = z.object({
  sections: z.array(SectionSchema),
});

export type PaperResponse = z.infer<typeof PaperResponseSchema>;

export class AIServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIServiceError';
  }
}

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export async function generatePaperWithAI(assignment: IAssignment): Promise<PaperResponse> {
  const prompt = buildAssignmentPrompt(assignment);
  console.log('[DEBUG] GROQ KEY:', process.env.GROQ_API_KEY?.slice(0, 8));
  try {
    const response = await axios.post<OpenAIResponse>(
    'https://api.groq.com/openai/v1/chat/completions',
    {
        model: 'llama-3.3-70b-versatile',
        messages: [
        { role: 'system', content: 'You are an expert exam paper generator. Always respond with valid JSON only, no markdown, no explanation.' },
        { role: 'user', content: prompt },
        ],
        temperature: 0.2,
        max_tokens: 8192,
    },
    {
        headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
        },
    }
    );

    const data = response.data as OpenAIResponse;
    const text = data.choices[0].message.content.trim();
    let json: unknown;
    try {
      let cleaned = text;
      // Robust JSON extraction by scanning first '{' and last '}'
      const firstCurly = cleaned.indexOf('{');
      const lastCurly = cleaned.lastIndexOf('}');
      if (firstCurly !== -1 && lastCurly !== -1 && lastCurly > firstCurly) {
        cleaned = cleaned.slice(firstCurly, lastCurly + 1);
      } else {
        cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      }
      json = JSON.parse(cleaned);     
    } catch (err) {
      console.error('[ERROR] Failed to parse JSON. Content was:', text);
      throw new AIServiceError('Failed to parse LLM response as JSON');
    }
    const parsed = PaperResponseSchema.safeParse(json);
    if (!parsed.success) {
      console.error('[ERROR] SafeParse failed. Parsed JSON was:', json, 'Error:', parsed.error);
      throw new AIServiceError('LLM response JSON did not match expected schema');
    }
    return parsed.data;
  } catch (err: any) {
    if (err instanceof AIServiceError) throw err;
    throw new AIServiceError('AI service error: ' + (err?.message || 'Unknown error'));
  }
}
