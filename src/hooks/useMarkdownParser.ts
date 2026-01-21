import { useState, useEffect, useRef, useMemo } from 'react'

interface Token {
  type: 'text' | 'code' | 'bold';
  content: string;
  language?: string;
}

const parseCache = new Map<string, Token[]>()
const MAX_CACHE_SIZE = 100

let worker: Worker | null = null

const getWorker = (): Worker => {
  if (!worker) {
    worker = new Worker(
      new URL('../workers/markdownParser.worker.js', import.meta.url),
      { type: 'module' }
    )
  }
  return worker
}

const updateCache = (text: string, tokens: Token[]) => {
  if (parseCache.size >= MAX_CACHE_SIZE) {
    parseCache.delete(parseCache.keys().next().value)
  }
  parseCache.set(text, tokens)
}

export const useMarkdownParser = (text: string, messageId: number) => {
  const [tokens, setTokens] = useState<Token[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const requestIdRef = useRef(0)
  const rafRef = useRef<number | null>(null)

  const cachedTokens = useMemo(() => {
    return text ? parseCache.get(text) ?? null : []
  }, [text])

  useEffect(() => {
    if (!text) {
      setTokens([])
      setIsLoading(false)
      return
    }

    if (cachedTokens) {
      setTokens(cachedTokens)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    const currentRequestId = ++requestIdRef.current
    
    const updateTokens = (newTokens: Token[]) => {
      if (currentRequestId === requestIdRef.current) {
        updateCache(text, newTokens)
        setTokens(newTokens)
        setIsLoading(false)
      }
    }

    if (text.length < 1000) {
      rafRef.current = requestAnimationFrame(() => {
        updateTokens(parseMarkdownSimple(text))
      })
      return
    }

    const worker = getWorker()
    const handleMessage = (e: MessageEvent) => {
      if (e.data.id === messageId && currentRequestId === requestIdRef.current) {
        rafRef.current = requestAnimationFrame(() => {
          updateTokens(e.data.success ? e.data.tokens : parseMarkdownSimple(text))
        })
      }
    }

    worker.addEventListener('message', handleMessage)
    worker.postMessage({ text, id: messageId })

    return () => {
      worker.removeEventListener('message', handleMessage)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [text, messageId, cachedTokens])

  return { tokens, isLoading }
}

const parseMarkdownSimple = (text: string): Token[] => {
  const tokens: Token[] = []
  let currentText = ''

  const addText = () => {
    if (currentText) {
      tokens.push({ type: 'text', content: currentText })
      currentText = ''
    }
  }

  for (let i = 0; i < text.length; i++) {
    if (text.slice(i, i + 3) === '```') {
      addText()
      const codeStart = i + 3
      const langMatch = text.slice(codeStart).match(/^(\w+)?\n/)
      const lang = langMatch?.[1] || ''
      const contentStart = codeStart + (langMatch?.[0].length || 0)
      const codeEnd = text.indexOf('```', contentStart)
      
      if (codeEnd !== -1) {
        tokens.push({ type: 'code', language: lang, content: text.slice(contentStart, codeEnd) })
        i = codeEnd + 2
        continue
      }
    }

    if (text.slice(i, i + 2) === '**') {
      addText()
      const boldEnd = text.indexOf('**', i + 2)
      
      if (boldEnd !== -1) {
        tokens.push({ type: 'bold', content: text.slice(i + 2, boldEnd) })
        i = boldEnd + 1
        continue
      }
    }

    currentText += text[i]
  }

  addText()
  return tokens
}
