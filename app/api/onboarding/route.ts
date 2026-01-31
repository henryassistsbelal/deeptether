import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

// Initialize OpenAI (will use env var when available)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'placeholder',
})

// Onboarding conversation questions (progressive disclosure)
const ONBOARDING_QUESTIONS = [
  {
    id: 1,
    question: "What's your idea of a perfect Sunday?",
    category: "lifestyle",
  },
  {
    id: 2,
    question: "What are your top 3 hobbies or interests?",
    category: "interests",
  },
  {
    id: 3,
    question: "What's most important to you in a partner?",
    category: "values",
  },
  {
    id: 4,
    question: "What does quality time together look like to you?",
    category: "lifestyle",
  },
  {
    id: 5,
    question: "What are you looking for in a relationship?",
    category: "goals",
  },
]

export async function POST(request: NextRequest) {
  try {
    const { messages, step, userId } = await request.json()

    // Validate input
    if (!Array.isArray(messages) || typeof step !== 'number') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }

    // Check if OpenAI is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'placeholder') {
      // Return simulated response for development
      const responses = [
        "That's interesting! Tell me more about what draws you to that.",
        "I appreciate you sharing that. How important is this to you in a relationship?",
        "I see. What would your ideal partner be like in this regard?",
        "Thank you for being open. Let's explore a bit deeper — what are some things you've always wanted to try but never have?",
        "One more question: What does intimacy mean to you in a relationship?",
        "Great! Based on our conversation, I think I have a good understanding of you. Let me synthesize this into your preferences.",
      ]

      return NextResponse.json({
        message: responses[Math.min(step, responses.length - 1)],
        nextStep: step + 1,
        isComplete: step >= responses.length - 1,
      })
    }

    // Build conversation context for OpenAI
    const systemPrompt = `You are a thoughtful, empathetic AI assistant helping someone discover their relationship preferences. 
Your goal is to understand their lifestyle, values, interests, and what they're looking for in a connection.

Guidelines:
- Ask one question at a time
- Be warm and non-judgmental
- Listen actively to their answers and follow up naturally
- Progress from light topics (hobbies, weekends) to deeper (values, intimacy)
- Never store or repeat back sensitive personal information
- Keep responses conversational and natural

Current step: ${step + 1} of ${ONBOARDING_QUESTIONS.length}`

    // Get the last user message
    const lastUserMessage = messages[messages.length - 1]?.content || ''

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m: any) => ({ role: m.role, content: m.content })),
      ],
      max_tokens: 500,
      temperature: 0.7,
    })

    const aiResponse = completion.choices[0]?.message?.content || "I'm having trouble responding. Let's continue."

    return NextResponse.json({
      message: aiResponse,
      nextStep: step + 1,
      isComplete: step >= ONBOARDING_QUESTIONS.length - 1,
    })
  } catch (error: any) {
    console.error('Onboarding API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function GET() {
  // Return onboarding questions metadata
  return NextResponse.json({
    totalSteps: ONBOARDING_QUESTIONS.length,
    questions: ONBOARDING_QUESTIONS,
  })
}
