import React, { useState, useCallback, useRef, useEffect } from "react"
import { useChatStore } from "../store/useChatStore"
import { Button } from "antd"
import VirtualizedMessageList from "../components/VirtualizedMessageList"
import { startTextGeneration } from "../utils/textGenerator"

export const ChatBox = () => {
  const [inputValue, setInputValue] = useState("")
  
  const {
    messages,
    isGenerating,
    generatingMessageId,
    addMessage,
    appendToMessage,
    startGeneration,
    stopGenerating,
    setGeneratingMessageId,
    clearMessages,
  } = useChatStore()

  const stopGenerationRef = useRef<(() => void) | null>(null)

  const handleGenerate = useCallback(() => {
    if (isGenerating) {
      stopGenerating()
      stopGenerationRef.current?.()
      stopGenerationRef.current = null
      return
    }

    const messageId = addMessage("", false)
    setGeneratingMessageId(messageId)

    let currentText = ""
    let pendingChunks = ''
    let rafScheduled = false
    
    const flushChunks = () => {
      if (pendingChunks) {
        appendToMessage(messageId, pendingChunks)
        pendingChunks = ''
      }
      rafScheduled = false
    }
    
    const onChunk = (chunk: string) => {
      pendingChunks += chunk.slice(currentText.length)
      currentText = chunk
      
      if (!rafScheduled) {
        rafScheduled = true
        requestAnimationFrame(flushChunks)
      }
    }

    const onComplete = () => {
      stopGenerating()
      stopGenerationRef.current = null
    }

    const stopFn = startTextGeneration(onChunk, onComplete, 5000)
    stopGenerationRef.current = stopFn
    startGeneration(stopFn)
  }, [isGenerating, addMessage, appendToMessage, startGeneration, stopGenerating, setGeneratingMessageId])

  const handleSendMessage = useCallback(() => {
    if (!inputValue.trim()) return

    addMessage(inputValue.trim(), true)
    setInputValue("")
    setTimeout(() => handleGenerate(), 100)
  }, [inputValue, addMessage, handleGenerate])

  const handleKeyPress = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (isGenerating) {
        stopGenerating()
        stopGenerationRef.current?.()
      } else {
        handleSendMessage()
      }
    }
  }, [isGenerating, handleSendMessage, stopGenerating])

  useEffect(() => () => {
    stopGenerationRef.current?.()
  }, [])

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg p-6 flex flex-col h-[90vh]">
        
        {/* Заголовок */}
        <div className="mb-4 border-b pb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">
            High-Performance AI Chat Interface
          </h2>
          <div className="flex items-center gap-2">
            <Button
              size="small"
              onClick={clearMessages}
              disabled={isGenerating}
            >
              Очистить
            </Button>
          </div>
        </div>

        {/* Виртуализированный список сообщений */}
        <div className="flex-1 mb-4 overflow-hidden">
          <VirtualizedMessageList
            messages={messages}
            isGenerating={isGenerating}
            generatingMessageId={generatingMessageId}
          />
        </div>

        {/* Инпут и кнопки */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Введите сообщение... (Enter для отправки)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isGenerating}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2
                     focus:outline-none focus:ring-2 focus:ring-indigo-500
                     disabled:bg-slate-100 disabled:cursor-not-allowed"
          />
          <Button
            onClick={handleSendMessage}
            disabled={isGenerating || !inputValue.trim()}
            className="px-6"
          >
            Отправить
          </Button>
          <Button
            onClick={handleGenerate}
            type={isGenerating ? "default" : "primary"}
            danger={isGenerating}
            className="px-6"
          >
            {isGenerating ? "Stop Generating" : "Generate"}
          </Button>
        </div>

        {/* Статус генерации */}
        {isGenerating && (
          <div className="mt-2 text-sm text-slate-500 text-center">
            Генерация в процессе... ({messages.find(m => m.id === generatingMessageId)?.text.length || 0} символов)
          </div>
        )}
      </div>
    </div>
  )
}
