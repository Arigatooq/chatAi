import React, { memo, useRef, useEffect, useLayoutEffect, useMemo, useCallback } from 'react'
import MessageItem from './MessageItem'

interface Message {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: number;
}

interface VirtualizedMessageListProps {
  messages: Message[];
  isGenerating: boolean;
  generatingMessageId: number | null;
  onScroll?: (scrollTop: number) => void;
}

const VirtualizedMessageList = memo(({
  messages,
  isGenerating,
  generatingMessageId,
  onScroll,
}: VirtualizedMessageListProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const userScrolledUpRef = useRef(false)
  const lastMessageCountRef = useRef(messages.length)
  const isUserScrollingRef = useRef(false)
  const scrollTimeoutRef = useRef<number | null>(null)
  const shouldAutoScrollRef = useRef(true)

  const generatingMessageText = useMemo(() => {
    const generatingMessage = messages.find(m => m.id === generatingMessageId)
    return generatingMessage?.text ?? ''
  }, [messages, generatingMessageId])
  
  const handleScroll = useCallback(() => {
    if (!containerRef.current) return

    const { scrollTop, scrollHeight, clientHeight } = containerRef.current
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    
    isUserScrollingRef.current = true
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current)
    scrollTimeoutRef.current = window.setTimeout(() => {
      isUserScrollingRef.current = false
    }, 150)
    
    const wasAtBottom = distanceFromBottom <= 50
    userScrolledUpRef.current = distanceFromBottom > 100
    shouldAutoScrollRef.current = wasAtBottom
    
    onScroll?.(scrollTop)
  }, [onScroll])

  useEffect(() => {
    if (messages.length === 0) return

    const newMessageAdded = messages.length > lastMessageCountRef.current
    lastMessageCountRef.current = messages.length

    if (shouldAutoScrollRef.current && (newMessageAdded || isGenerating)) {
      requestAnimationFrame(() => {
        if (containerRef.current && !isUserScrollingRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight
        }
      })
    }
  }, [messages.length, isGenerating])

  useLayoutEffect(() => {
    if (!isGenerating || !generatingMessageId) return
    if (!shouldAutoScrollRef.current) return
    if (isUserScrollingRef.current) return

    const container = containerRef.current
    if (!container) return

    container.scrollTop = container.scrollHeight
  }, [generatingMessageText, isGenerating, generatingMessageId])

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400 text-sm">
        Нет сообщений
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full overflow-y-auto"
      onScroll={handleScroll}
      style={{ willChange: 'scroll-position' }}
    >
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isGenerating={isGenerating && generatingMessageId === message.id}
        />
      ))}
    </div>
  )
})

VirtualizedMessageList.displayName = 'VirtualizedMessageList'

export default VirtualizedMessageList
