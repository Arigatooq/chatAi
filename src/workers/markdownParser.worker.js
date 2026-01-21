const parseMarkdown = (text) => {
  if (!text) return []
  
  const tokens = []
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

self.onmessage = (e) => {
  const { text, id } = e.data
  try {
    self.postMessage({ id, tokens: parseMarkdown(text), success: true })
  } catch (error) {
    self.postMessage({ id, error: error.message, success: false })
  }
}
