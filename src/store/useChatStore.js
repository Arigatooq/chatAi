import { create } from "zustand"

export const useChatStore = create((set, get) => ({
    messages: [],
    isGenerating: false,
    generatingMessageId: null,
    stopGeneration: null,

    addMessage: (text, isUser = false) => {
        const newMessage = {
            id: Date.now() + Math.random(),
            text,
            isUser,
            timestamp: Date.now(),
        }
        set((state) => ({ messages: [...state.messages, newMessage] }))
        return newMessage.id
    },

    appendToMessage: (messageId, chunk) => {
        set((state) => {
            const index = state.messages.findIndex(msg => msg.id === messageId)
            if (index === -1) return state
            
            const newMessages = [...state.messages]
            newMessages[index] = { ...newMessages[index], text: newMessages[index].text + chunk }
            return { messages: newMessages }
        })
    },

    startGeneration: (onStop) => {
        set({ isGenerating: true, stopGeneration: onStop })
    },

    stopGenerating: () => {
        get().stopGeneration?.()
        set({ isGenerating: false, generatingMessageId: null, stopGeneration: null })
    },

    setGeneratingMessageId: (id) => {
        set({ generatingMessageId: id })
    },

    clearMessages: () => set({ messages: [], isGenerating: false, generatingMessageId: null }),
}))