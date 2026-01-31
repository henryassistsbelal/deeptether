import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'placeholder',
})

export async function POST(request: NextRequest) {
  try {
    const { conversation, userId } = await request.json()

    if (!conversation || !Array.isArray(conversation)) {
      return NextResponse.json({ error: 'Conversation required' }, { status: 400 })
    }

    // Extract user answers from conversation
    const userAnswers = conversation
      .filter((m: any) => m.role === 'user')
      .map((m: any) => m.content)
      .join('\n\n')

    // Check if OpenAI is configured
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'placeholder') {
      // Return simulated synthesized preferences
      return NextResponse.json({
        preferences: {
          lifestyle: {
            preferred_activities: ['travel', 'cooking', 'hiking'],
            social_battery: 'balanced',
            weekend_style: 'adventurous',
          },
          values: {
            communication_style: 'direct',
            conflict_resolution: 'talk_through',
            relationship_priority: 'high',
          },
          interests: ['art', 'music', 'technology', 'outdoors'],
          relationship_goals: 'long_term',
        },
        vector_data: {
          lifestyle_vector: [0.8, 0.6, 0.9, 0.5],
          values_vector: [0.7, 0.8, 0.9],
          interests_vector: [0.9, 0.7, 0.6, 0.8],
        },
      })
    }

    // Synthesize conversation into structured preferences using OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `You are a relationship compatibility analyst. Analyze the following conversation and synthesize the user's preferences into structured data.

Output ONLY valid JSON with this structure:
{
  "preferences": {
    "lifestyle": {
      "preferred_activities": ["activity1", "activity2", "activity3"],
      "social_battery": "introvert" | "extrovert" | "balanced",
      "weekend_style": "relaxed" | "adventurous" | "social" | "productive"
    },
    "values": {
      "communication_style": "direct" | "gentle" | "analytical" | "emotional",
      "conflict_resolution": "talk_through" | "need_space" | "compromise",
      "relationship_priority": "high" | "medium" | "low"
    },
    "interests": ["interest1", "interest2", "interest3", "interest4", "interest5"],
    "relationship_goals": "casual" | "long_term" | "marriage" | "open"
  },
  "vector_data": {
    "lifestyle_vector": [0.0-1.0, 0.0-1.0, 0.0-1.0, 0.0-1.0],
    "values_vector": [0.0-1.0, 0.0-1.0, 0.0-1.0],
    "interests_vector": [0.0-1.0, 0.0-1.0, 0.0-1.0, 0.0-1.0, 0.0-1.0]
  }
}

Analyze the conversation and output ONLY the JSON object, no other text.`,
        },
        {
          role: 'user',
          content: `Analyze this conversation and synthesize preferences:\n\n${userAnswers}`,
        },
      ],
      max_tokens: 1000,
      temperature: 0.3,
    })

    const result = completion.choices[0]?.message?.content || '{}'
    
    // Parse and validate JSON
    let synthesized
    try {
      synthesized = JSON.parse(result)
    } catch {
      // If parsing fails, try to extract JSON from response
      const jsonMatch = result.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        synthesized = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Failed to parse synthesized preferences')
      }
    }

    return NextResponse.json(synthesized)
  } catch (error: any) {
    console.error('Synthesis error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
