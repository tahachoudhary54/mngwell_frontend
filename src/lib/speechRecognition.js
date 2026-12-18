export function getSpeechRecognitionConstructor(scope = globalThis) {
  return scope?.SpeechRecognition || scope?.webkitSpeechRecognition || null;
}

export function appendSpeechTranscript(currentText, transcript) {
  const current = String(currentText ?? "");
  const spoken = String(transcript ?? "").trim();
  if (!spoken) return current;
  if (!current) return spoken;
  return `${current}${/\s$/.test(current) ? "" : " "}${spoken}`;
}

export function speechRecognitionErrorMessage(error) {
  const code = typeof error === "string" ? error : error?.error || error?.name;
  if (code === "not-allowed" || code === "service-not-allowed" || code === "NotAllowedError" || code === "SecurityError") {
    return "Microphone access was denied. Allow microphone access in your browser settings and try again.";
  }
  if (code === "no-speech") return "No speech was detected. Try speaking closer to your microphone.";
  if (code === "audio-capture") return "No microphone was found. Connect a microphone and try again.";
  if (code === "network") return "Speech recognition could not connect. Check your connection and try again.";
  if (code === "aborted") return "Voice input was stopped.";
  return "Voice input could not start. Please try again.";
}

export function createSpeechRecognitionSession(Recognition, {
  language = "en-IN",
  onTranscript = () => {},
  onListeningChange = () => {},
  onError = () => {},
} = {}) {
  if (typeof Recognition !== "function") return null;

  const recognition = new Recognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = language;

  let listening = false;
  let disposed = false;
  let receivedTranscript = false;

  recognition.onresult = (event) => {
    if (disposed) return;
    const results = event.results || [];
    const firstResult = Number.isInteger(event.resultIndex) ? event.resultIndex : 0;
    for (let index = firstResult; index < results.length; index += 1) {
      const result = results[index];
      const transcript = result?.[0]?.transcript;
      if (result?.isFinal && transcript?.trim()) {
        receivedTranscript = true;
        onTranscript(transcript.trim());
      }
    }
  };

  recognition.onerror = (event) => {
    if (disposed) return;
    listening = false;
    onListeningChange(false);
    if (event?.error !== "aborted") onError(speechRecognitionErrorMessage(event));
  };

  recognition.onend = () => {
    if (disposed) return;
    const endedWithoutSpeech = listening && !receivedTranscript;
    listening = false;
    onListeningChange(false);
    if (endedWithoutSpeech) onError(speechRecognitionErrorMessage("no-speech"));
  };

  return {
    start() {
      if (disposed || listening) return false;
      receivedTranscript = false;
      try {
        recognition.start();
        listening = true;
        onListeningChange(true);
        return true;
      } catch (error) {
        listening = false;
        onListeningChange(false);
        onError(speechRecognitionErrorMessage(error));
        return false;
      }
    },
    stop() {
      if (!listening || disposed) return;
      listening = false;
      try {
        recognition.stop();
      } catch {
        // The browser may have already stopped recognition.
      }
      onListeningChange(false);
      if (!receivedTranscript) onError(speechRecognitionErrorMessage("no-speech"));
    },
    cleanup() {
      if (disposed) return;
      disposed = true;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      if (listening) {
        try {
          recognition.abort();
        } catch {
          // The browser may have already stopped recognition.
        }
      }
      listening = false;
    },
  };
}
