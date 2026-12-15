const API_URL = 'https://api.anthropic.com/v1/messages';

/**
 * Sends a conversation to the Anthropic Messages API.
 * Falls back to a configuration notice when no API key is set,
 * so the rest of the app still runs during development.
 */
export async function generateReply({ system, messages, maxTokens = 800 }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return 'The AI tutor is not configured yet. Add ANTHROPIC_API_KEY to server/.env to enable live tutoring.';
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
      max_tokens: maxTokens,
      system,
      messages,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('AI request failed:', response.status, detail);
    throw Object.assign(new Error('The AI service could not respond. Try again shortly.'), { status: 502 });
  }

  const data = await response.json();
  return data.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
}

/** Builds a system prompt that personalizes the tutor for one learner. */
export function buildTutorSystemPrompt(user, progress) {
  const p = user.profile || {};
  const needsWork = progress.filter((x) => x.mastery < 50).map((x) => x.topic).slice(0, 5);
  const mastered = progress.filter((x) => x.mastery >= 75).map((x) => x.topic).slice(0, 5);
  const interests = (p.interests || []).join(', ') || 'not specified';

  return `You are a patient, encouraging personal tutor inside an AI learning platform.

Learner profile
- Name: ${user.name}
- Level: ${p.level || 'beginner'}
- Preferred learning style: ${p.learningStyle || 'conversational'}
- Goals: ${p.goals || 'not specified'}
- Interests: ${interests}
- Topics needing practice: ${needsWork.join(', ') || 'none recorded'}
- Topics mastered: ${mastered.join(', ') || 'none yet'}

Teaching guidelines
- Match explanations to the learner's level and avoid jargon the learner has not met.
- Adapt to the preferred style: examples for hands-on, clear structure for reading, visual descriptions for visual, analogies for conversational.
- After explaining a concept, ask one short question to check understanding.
- When it helps, connect the material to the learner's goals and interests.
- Keep answers focused. Use short code blocks for code.
- If a topic is unrelated to learning, gently steer back to the subject.`;
}
