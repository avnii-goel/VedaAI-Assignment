import { IAssignment } from '../models/assignment.model';

export function buildAssignmentPrompt(assignment: IAssignment): string {
  return `You are an expert exam paper generator. Given the following assignment details, generate a question paper in the EXACT JSON format specified below. Do not include any explanations or extra text.

Assignment Details:
- Title: ${assignment.title}
- Subject: ${assignment.subject}
- Due Date: ${assignment.dueDate.toISOString().split('T')[0]}
- Question Types: ${assignment.questionTypes.join(', ')}
- Number of Questions: ${assignment.numberOfQuestions}
- Total Marks: ${assignment.totalMarks}
- Difficulty: ${assignment.difficulty}
${assignment.additionalInstructions ? `- Additional Instructions: ${assignment.additionalInstructions}` : ''}
${assignment.fileContent ? `- File Content: ${assignment.fileContent}` : ''}

Respond ONLY in this JSON format:
{
  "sections": [
    {
      "sectionTitle": "Section A",
      "instruction": "Attempt all questions",
      "questions": [
        {
          "questionText": "...",
          "type": "MCQ",
          "difficulty": "easy",
          "marks": 2,
          "answerText": "...",
          "diagramKeyword": "..."
        }
      ]
    }
  ]
}

For each question:
1. The "answerText" must be the actual, correct, and complete answer written in a structured, direct format to help the student learn/study (and not a teacher grading guide or explanation).
2. If the question is a diagram-based, graph-based, or would benefit heavily from a visual aid (e.g. 'Draw a diagram of...', 'Identify parts of the circuit...', 'Observe the chart...'), include a "diagramKeyword" property containing a precise 2-3 word search query for the educational diagram/illustration (e.g. 'plant cell structure', 'electric circuit diagram', 'refraction prism'). Otherwise, omit this property.`;
}
