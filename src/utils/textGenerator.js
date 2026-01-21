const LOREM_WORDS = [
  'Lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'ut', 'aliquip', 'ex', 'ea',
  'commodo', 'consequat', 'duis', 'aute', 'irure', 'dolor', 'in', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'dolore', 'eu', 'fugiat', 'nulla',
  'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident',
  'sunt', 'in', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id',
  'est', 'laborum'
];


const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateSentence = () => {
  const words = Array.from({ length: Math.floor(Math.random() * 15) + 5 }, () => getRandom(LOREM_WORDS))
  return words.join(' ') + '. '
}

const generateParagraph = () => {
  const sentences = Array.from({ length: Math.floor(Math.random() * 5) + 3 }, generateSentence)
  return sentences.join('') + '\n\n'
}


export const startTextGeneration = (onChunk, onComplete, targetWords = 10000) => {
  let stopped = false
  let generatedWords = 0
  let text = ''
  
  const processNext = () => {
    if (stopped) return
    
    if (generatedWords >= targetWords) {
      onComplete(text)
      return
    }
    
    const chunk = generateParagraph()
    text += chunk
    generatedWords += chunk.split(/\s+/).length
    
    onChunk(text)
    
    setTimeout(() => {
      if (!stopped) {
        requestAnimationFrame(() => {
          if (!stopped) processNext()
        })
      }
    }, Math.floor(Math.random() * 11) + 10)
  }
  
  requestAnimationFrame(() => {
    if (!stopped) processNext()
  })
  
  return () => { stopped = true }
}
