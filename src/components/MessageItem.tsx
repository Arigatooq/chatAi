import React from 'react'
import { memo } from 'react'
import { useMarkdownParser } from '../hooks/useMarkdownParser'

interface MessageItemProps {
  message: {
    id: number;
    text: string;
    isUser: boolean;
    timestamp: number;
  };
  isGenerating?: boolean;
}

const MessageItem = memo(({ message, isGenerating }: MessageItemProps) => {
  const { tokens, isLoading } = useMarkdownParser(message.text, message.id)

  const renderToken = (token: typeof tokens[0], index: number) => {
    switch (token.type) {
      case 'code':
        return (
          <pre key={index} className="bg-slate-800 text-slate-100 p-3 rounded overflow-x-auto my-2">
            <code className={`language-${token.language || 'text'}`}>{token.content}</code>
          </pre>
        )
      case 'bold':
        return <strong key={index} className="font-semibold text-slate-900">{token.content}</strong>
      default:
        return <span key={index} className="whitespace-pre-wrap">{token.content}</span>
    }
  }

  return (
    <div className={`mb-4 p-3 rounded-lg ${
      message.isUser ? 'bg-indigo-100 ml-auto max-w-[80%]' : 'bg-slate-100 mr-auto max-w-[80%]'
    }`}>
      <div className="text-sm text-slate-600 mb-1">
        {message.isUser ? 'Вы' : 'AI'} • {new Date(message.timestamp).toLocaleTimeString()}
      </div>
      <div className="prose prose-sm max-w-none">
        {isLoading ? (
          <div className="text-slate-500">Парсинг...</div>
        ) : (
          tokens.map(renderToken)
        )}
        {isGenerating && <span className="inline-block w-2 h-4 bg-indigo-600 ml-1 animate-pulse" />}
      </div>
    </div>
  )
})

MessageItem.displayName = 'MessageItem'

export default MessageItem
