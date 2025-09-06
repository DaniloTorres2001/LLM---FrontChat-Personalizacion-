import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'

interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
}

interface ChatResponse {
  message: string
}

type ReasoningEffort = 'high' | 'low' | 'medium' | 'minimal'

interface ChatParams {
  temperature?: number
  top_p?: number
  top_k?: number
  reasoningEffort?: ReasoningEffort
}

// Función para llamar al servidor de chat
async function sendMessage(request: {
  message: string
  params: ChatParams
}): Promise<ChatResponse> {
  const response = await fetch('http://localhost:4000/api/completion', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      input: request.message,
      params: {
        temperature: request.params.temperature,
        top_p: request.params.top_p,
        top_k: request.params.top_k,
        reasoningEffort: request.params.reasoningEffort,
      }
    }),
  })

  if (!response.ok) {
    throw new Error('Error al enviar mensaje')
  }

  const data = await response.json()
  return { message: data.message || data.content || 'Sin respuesta' }
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Array<Message>>([])
  const [inputValue, setInputValue] = useState('')

  const [temperature, setTemperature] = useState<number | ''>('')
  const [topP, setTopP] = useState<number | ''>('')
  const [topK, setTopK] = useState<number | ''>('')
  const [reasoningEffort, setReasoningEffort] = useState<
    ReasoningEffort | ''
  >('')
  const [formError, setFormError] = useState<string | null>(null)

  const chatMutation = useMutation({
    mutationFn: sendMessage,
    onSuccess: (data) => {
      const botMessage: Message = {
        id: Date.now().toString() + '-bot',
        content: data.message,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMessage])
    },
    onError: (error) => {
      const errorMessage: Message = {
        id: Date.now().toString() + '-error',
        content: `❌ Error: ${error.message}`,
        isUser: false,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    },
  })

  const validateParams = (): string | null => {
    if (temperature !== '' && (temperature < 0 || temperature > 2)) {
      return 'La temperatura debe estar entre 0 y 2.'
    }
    if (topP !== '' && (topP < 0 || topP > 1)) {
      return 'top-p debe estar entre 0 y 1.'
    }
    if (topK !== '' && (topK < 0 || topK > 20)) {
      return 'top-k debe estar entre 0 y 20.'
    }
    if (topP !== '' && topK !== '') {
      return 'Solo puedes enviar top-p o top-k, no ambos.'
    }
    if (
      reasoningEffort !== '' &&
      !['high', 'low', 'medium', 'minimal'].includes(reasoningEffort)
    ) {
      return 'reasoning_effort inválido.'
    }
    return null
  }

  const collectParams = (): ChatParams => {
    const params: ChatParams = {}
    if (temperature !== '') params.temperature = Number(temperature)
    if (topP !== '') params.top_p = Number(topP)
    if (topK !== '') params.top_k = Number(topK)
    if (reasoningEffort !== '') params.reasoningEffort = reasoningEffort

    return params
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim() || chatMutation.isPending) return

    const err = validateParams()
    if (err) {
      setFormError(err)
      return
    }
    setFormError('')

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    chatMutation.mutate({
      message: inputValue,
      params: collectParams()
    })
    setInputValue('')
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🤖</span>
          <h1 className="text-xl font-semibold text-gray-800">
            Chat Assistant
          </h1>
        </div>
        <button
          onClick={clearChat}
          className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors flex items-center gap-1"
        >
          🗑️ Limpiar
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
            <span className="text-4xl block mb-2">💬</span>
            <p>¡Hola! Escribe un mensaje para comenzar.</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`flex items-start gap-2 max-w-xs md:max-w-md lg:max-w-lg`}
              >
                {!message.isUser && (
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    🤖
                  </div>
                )}
                <div
                  className={`px-4 py-2 rounded-lg ${message.isUser
                    ? 'bg-blue-500 text-white rounded-br-sm'
                    : 'bg-white border border-gray-200 rounded-bl-sm'
                    }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                  <p
                    className={`text-xs mt-1 ${message.isUser ? 'text-blue-100' : 'text-gray-500'
                      }`}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                {message.isUser && (
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    👤
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        {chatMutation.isPending && (
          <div className="flex justify-start">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                🤖
              </div>
              <div className="bg-white border border-gray-200 rounded-lg rounded-bl-sm px-4 py-2">
                <div className="flex items-center gap-1">
                  <span className="text-sm text-gray-500">Escribiendo</span>
                  <div className="flex gap-1">
                    <div className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.1s' }}
                    ></div>
                    <div
                      className="w-1 h-1 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.2s' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Configuración */}
      <div className="bg-white border-y border-gray-200 p-4">
        <div className="grid md:grid-cols-4 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Temperature (0–2)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={2}
              value={temperature}
              onChange={(e) =>
                setTemperature(
                  e.target.value === '' ? '' : Number(e.target.value),
                )
              }
              placeholder="p.ej. 0.8"
              className="w-full border rounded-md px-2 py-1"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              top-p (0–1)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={1}
              value={topP}
              onChange={(e) =>
                setTopP(e.target.value === '' ? '' : Number(e.target.value))
              }
              placeholder="p.ej. 0.9"
              className="w-full border rounded-md px-2 py-1"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              top-k (0–20)
            </label>
            <input
              type="number"
              step={1}
              min={0}
              max={20}
              value={topK}
              onChange={(e) =>
                setTopK(e.target.value === '' ? '' : Number(e.target.value))
              }
              placeholder="p.ej. 10"
              className="w-full border rounded-md px-2 py-1"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Reasoning effort
            </label>
            <select
              value={reasoningEffort}
              onChange={(e) =>
                setReasoningEffort(
                  (e.target.value || '') as ReasoningEffort | '',
                )
              }
              className="w-full border rounded-md px-2 py-1"
            >
              <option value="">(opcional)</option>
              <option value="minimal">minimal</option>
              <option value="low">low</option>
              <option value="medium">medium</option>
              <option value="high">high</option>
            </select>
          </div>
        </div>

        {formError && (
          <p className="text-sm text-red-600 mt-2">⚠️ {formError}</p>
        )}
        {topP !== '' && topK !== '' && (
          <p className="text-xs text-amber-600 mt-1">
            Sugerencia: deja uno de los dos (top-p o top-k) vacío.
          </p>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Escribe tu mensaje..."
            disabled={chatMutation.isPending}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || chatMutation.isPending}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            <span>📤</span>
            Enviar
          </button>
        </form>
      </div>
    </div>
  )
}
