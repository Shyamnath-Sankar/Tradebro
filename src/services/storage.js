import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'

const KEYS = {
  analyses: 'tradebro_analyses',
  prompts: 'tradebro_prompt_templates',
  settings: 'tradebro_settings',
}

const defaultSettings = {
  model: 'tradebro AI',
  analysisType: 'Full Analysis',
  language: 'English',
  showConfidence: true,
  autoSave: true,
  analysisComplete: true,
  marketAlerts: false,
  weeklySummary: true,
  chartTheme: 'Dark',
  compactMode: false,
}

async function readJson(key, fallback) {
  if (Capacitor.isNativePlatform()) {
    const { value } = await Preferences.get({ key })
    return value ? JSON.parse(value) : fallback
  }
  const value = localStorage.getItem(key)
  return value ? JSON.parse(value) : fallback
}

async function writeJson(key, value) {
  const serialized = JSON.stringify(value)
  if (Capacitor.isNativePlatform()) {
    await Preferences.set({ key, value: serialized })
    return
  }
  localStorage.setItem(key, serialized)
}

export async function saveAnalysis(analysis) {
  const analyses = await getAnalyses()
  const item = {
    ...analysis,
    id: analysis.id || crypto.randomUUID(),
    timestamp: analysis.timestamp || new Date().toISOString(),
  }
  await writeJson(KEYS.analyses, [item, ...analyses.filter((entry) => entry.id !== item.id)])
  return item
}

export async function getAnalyses() {
  const analyses = await readJson(KEYS.analyses, [])
  return analyses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
}

export async function updateAnalysis(id, updates) {
  const analyses = await getAnalyses()
  const updated = analyses.map((a) => (a.id === id ? { ...a, ...updates } : a))
  await writeJson(KEYS.analyses, updated)
  return updated.find((a) => a.id === id)
}

export async function deleteAnalysis(id) {
  const analyses = await getAnalyses()
  await writeJson(KEYS.analyses, analyses.filter((analysis) => analysis.id !== id))
}

export async function savePromptTemplate(template) {
  const templates = await getPromptTemplates()
  const item = { ...template, id: template.id || crypto.randomUUID() }
  await writeJson(KEYS.prompts, [item, ...templates.filter((entry) => entry.id !== item.id)])
  return item
}

export function getPromptTemplates() {
  return readJson(KEYS.prompts, [
    { id: 'swing', name: 'Swing Setup', prompt: 'Find swing trading setup, invalidation, targets, and timeframe.' },
    { id: 'risk', name: 'Risk First', prompt: 'Prioritize risk, stop loss placement, and reasons not to take the trade.' },
  ])
}

export async function deletePromptTemplate(id) {
  const templates = await getPromptTemplates()
  await writeJson(KEYS.prompts, templates.filter((template) => template.id !== id))
}

export async function getSettings() {
  return { ...defaultSettings, ...(await readJson(KEYS.settings, {})) }
}

export async function saveSettings(settings) {
  const merged = { ...(await getSettings()), ...settings }
  await writeJson(KEYS.settings, merged)
  return merged
}
