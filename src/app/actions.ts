'use server'

import {
  suggestFiles,
  type IntelligentFileSuggestionInput,
} from '@/ai/flows/intelligent-file-suggestion'

export async function getSuggestions(input: IntelligentFileSuggestionInput) {
  try {
    const result = await suggestFiles(input)
    return result
  } catch (error) {
    console.error('AI suggestion failed:', error)
    return { suggestedFiles: [] }
  }
}
