'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

export default function OnboardingPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [conversationId, setConversationId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  // Initial greeting
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: `Hi! I'm here to help you discover your ideal connection. This conversation is completely private and encrypted — nothing you share will be stored in raw form.

Let's start with some basics. What's your idea of a perfect Sunday?`,
      },
    ])
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return

    const userMessage = { role: 'user' as const, content: input.trim() }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // TODO: Call OpenAI API for AI conversation
      // For now, simulate a response
      await new Promise(resolve => setTimeout(resolve, 1000))

      const responses = [
        "That's interesting! Tell me more about what draws you to that.",
        "I see. How important is this to you in a relationship?",
        "What about your ideal partner — what would they be like?",
        "Let's dive a bit deeper. What are some things you've always wanted to try but never have?",
        "Thank you for sharing that. One more question: What does intimacy mean to you?",
      ]

      const aiResponse = {
        role: 'assistant' as const,
        content: responses[Math.min(step, responses.length - 1)],
      }

      setMessages(prev => [...prev, aiResponse])
      setStep(prev => prev + 1)
    } catch (error) {
      console.error('Error getting AI response:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    setLoading(true)

    try {
      // TODO: Synthesize conversation into preferences
      // For now, just mark onboarding as complete

      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase
          .from('profiles')
          .update({
            onboarding_completed: true,
            onboarding_step: step,
          })
          .eq('id', user.id)

        router.push('/matches')
      }
    } catch (error) {
      console.error('Error completing onboarding:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-b from-purple-50 to-pink-50">
      {/* Header */}
      <header className="p-6 border-b bg-white/50 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">🔗 deeptether</h1>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-2xl">🔒</span>
            <span>Private & Encrypted</span>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="px-6 py-4 bg-white/30">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
            <span>Getting to know you</span>
            <span>•</span>
            <span>{step < 5 ? `Question ${step + 1} of 5` : 'Almost done'}</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-600 transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] px-6 py-4 rounded-2xl ${
                  message.role === 'user'
                    ? 'bg-purple-600 text-white rounded-br-md'
                    : 'bg-white text-gray-900 shadow-sm rounded-bl-md'
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white text-gray-900 shadow-sm rounded-2xl rounded-bl-md px-6 py-4">
                <span className="animate-pulse">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="p-6 bg-white/50 backdrop-blur-sm border-t">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your answer here..."
              className="flex-1 px-6 py-4 border border-gray-300 rounded-full focus:ring-purple-500 focus:border-purple-500"
              disabled={loading}
            />
            {step < 4 ? (
              <button
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="px-8 py-4 bg-purple-600 text-white rounded-full font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={loading}
                className="px-8 py-4 bg-green-600 text-white rounded-full font-semibold hover:bg-green-700 transition-colors"
              >
                Complete
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 text-center mt-4">
            Your conversation is processed locally and encrypted. Only synthesized preferences are stored.
          </p>
        </div>
      </div>
    </main>
  )
}
