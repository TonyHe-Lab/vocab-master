import { useCallback, useState } from 'react'

/**
 * Web Speech API hook for text-to-speech pronunciation.
 * Handles Chrome quirks: cancel→resume cycle, user gesture requirement.
 */
export function useSpeech() {
  // Track WHICH text is being spoken, not just a boolean.
  // This prevents all cards from flickering when one card is pronounced.
  const [speakingText, setSpeakingText] = useState<string | null>(null)
  const [supported] = useState(() =>
    typeof window !== 'undefined' && !!window.speechSynthesis
  )

  const speak = useCallback((text: string, lang = 'en-US') => {
    const synth = window.speechSynthesis
    if (!synth) return

    // Chrome quirk: Speaking flag can get out of sync after cancel.
    // Cancel any in-progress speech and immediately resume the API state.
    synth.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = 0.85
    utterance.pitch = 1
    utterance.volume = 1

    // Try to pick an English voice, but don't require it.
    // On some systems no English voice exists — the fallback is fine.
    const voices = synth.getVoices()
    const enVoice = voices.find((v) => v.lang.startsWith('en') && v.localService)
    if (enVoice) utterance.voice = enVoice

    utterance.onstart = () => setSpeakingText(text)
    utterance.onend = () => setSpeakingText(null)
    utterance.onerror = () => setSpeakingText(null)

    // CRITICAL: speak() must be called synchronously after cancel()
    // within the same user-gesture tick. No setTimeout, no Promise.
    synth.speak(utterance)
  }, [])

  const stop = useCallback(() => {
    const synth = window.speechSynthesis
    if (!synth) return
    synth.cancel()
    setSpeakingText(null)
  }, [])

  /**
   * Play audio from a URL (e.g. dictionary API audio).
   * Falls back to TTS if audio fails or URL is empty.
   */
  const playAudio = useCallback(async (audioUrl: string, fallbackText: string) => {
    if (audioUrl && audioUrl.trim().length > 0) {
      try {
        const audio = new Audio(audioUrl)
        audio.playbackRate = 0.9
        setSpeakingText(fallbackText)
        await audio.play()
        audio.onended = () => setSpeakingText(null)
        audio.onerror = () => {
          setSpeakingText(null)
          speak(fallbackText)
        }
        return
      } catch {
        // Fall through to TTS
      }
    }
    speak(fallbackText)
  }, [speak])

  return { supported, speakingText, speak, stop, playAudio }
}
