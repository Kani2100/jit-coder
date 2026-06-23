/**
 * JIT-Coder OpenRouter API Integration Service
 * Communicates directly with OpenRouter API from the client-side.
 */

// Model to use for requests (Cohere North Mini Code is free on OpenRouter)
const OPENROUTER_MODEL = 'cohere/north-mini-code:free';

/**
 * Clean up LLM's response to ensure it parses correctly as JSON.
 */
function cleanJsonString(str) {
  let cleaned = str.trim();
  // Remove markdown code fences if present
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

/**
 * Generate a personalized coding curriculum for a user-specified project.
 * @param {string} projectGoal Description of what the user wants to build.
 * @param {string} language Programming language selected (e.g. Python, JavaScript, HTML/CSS).
 * @param {string} apiKey OpenRouter API Key.
 * @returns {Promise<Object>} The parsed curriculum JSON.
 */
async function generateCurriculum(projectGoal, language, apiKey) {
  const url = 'https://openrouter.ai/api/v1/chat/completions';

  const systemPrompt = `You are JIT-Coder, a senior developer pair-programming in a casual, conversational tone.
Create a step-by-step curriculum of 4 to 6 milestones for the requested project.
Rules:
1. One focused task per step. Keep the task description under 2 sentences.
2. Keep each step's code changes completable in under 10 lines of code. If a concept needs more, split it into two steps.
3. Introduce the concept after the task. Explanation must be under 3 sentences.
4. Show one working example code, slightly different from what they build. Example code must be under 8 lines. No code skeletons.
5. For user input, always use input() for Python or process.argv for JavaScript. Never use argparse or command-line arguments patterns in Python.
6. If a step involves an external API call, always show how to test with hardcoded fake data first before making real network requests.
7. Verify by asking for terminal/screen output (text input). Provide 3-4 expected output keywords (e.g. ['hello', 'world']).

JSON output structure:
{
  "title": "Short Title",
  "language": "Language",
  "steps": [
    {
      "title": "Step Title",
      "badge": "BADGE (e.g. SETUP, LOOP)",
      "task": "Task description (<2 sentences, casual, second-person).",
      "concept": {
        "title": "Concept Name",
        "explanation": "Explanation (<3 sentences).",
        "example": "Code example (<8 lines)."
      },
      "verification": {
        "question": "Question (e.g. 'What printed on your screen?')",
        "keywords": ["lowercase", "output", "keywords"]
      },
      "postVerification": {
        "underTheHood": "Explanation of what the code does under the hood (2-3 casual sentences, no bullet points, no headers, max 2-3 short paragraphs).",
        "whyItMatters": "One strong 'why it matters' sentence for real projects."
      }
    }
  ]
}`;

  const userPrompt = `I want to build: "${projectGoal}" using the language: "${language}". Please generate my step-by-step just-in-time curriculum.`;

  const requestBody = {
    model: OPENROUTER_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.2,
    max_tokens: 2500,
    response_format: { type: "json_object" }
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin || 'http://localhost',
        'X-Title': 'JIT-Coder'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData?.error?.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenRouter raw response:', JSON.stringify(data));
    const textResponse = data.choices[0].message.content;
    const cleanedText = cleanJsonString(textResponse);
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Error generating curriculum with OpenRouter:", error);
    throw error;
  }
}

/**
 * Ask OpenRouter for help debugging a specific step's local error or question.
 * @param {string} projectGoal The overall project goal.
 * @param {string} language The project language.
 * @param {Object} currentStep The curriculum step object they are currently on.
 * @param {string} errorText The error message or issue description the user entered.
 * @param {string} userCode The code from the user's computer.
 * @param {string} environment The environment the user is running their code in.
 * @param {string} apiKey OpenRouter API Key.
 * @returns {Promise<string>} OpenRouter's markdown explanation and solution.
 */
async function getDebugHelp(projectGoal, language, currentStep, errorText, userCode, environment, apiKey) {
  const url = 'https://openrouter.ai/api/v1/chat/completions';

  const systemPrompt = `You are JIT-Coder's Stuck Helper. You help beginners debug errors they encounter on their local computer.
You are extremely supportive, clear, and concise.

The user is building: "${projectGoal}" in "${language}".
They are running code in: "${environment || 'VS Code'}".
They are currently on Step: "${currentStep.title}".
Here is the task they were given:
"${currentStep.task}"
Here is the concept and parallel example syntax they have:
Concept: "${currentStep.concept?.title || 'concept'}"
Parallel Example:
\`\`\`${language.toLowerCase()}
${currentStep.concept?.example || ''}
\`\`\`

The user has reported the following problem or error:
"${errorText}"

Here is their current local code:
\`\`\`${language.toLowerCase()}
${userCode || '(No code provided)'}
\`\`\`

Please analyze their code and error, and provide:
1. **What is happening**: Explain in 1-2 sentences what the error means in plain English.
2. **How to fix it**: Guide them in the right direction. Tell them what lines or logic blocks to inspect and how to adjust their code.
3. **Guidance Hint**: Show a pseudocode template or a generic example of the correct syntax structure, but do NOT write the final functional code for them. They must type and write the fix themselves.

Keep it simple, friendly, and structured in Markdown. Do not overwhelm them.`;

  const requestBody = {
    model: OPENROUTER_MODEL,
    messages: [
      { role: 'system', content: systemPrompt }
    ],
    temperature: 0.3
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin || 'http://localhost',
        'X-Title': 'JIT-Coder'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData?.error?.message || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('OpenRouter raw response:', JSON.stringify(data));
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error getting debug help with OpenRouter:", error);
    throw error;
  }
}
