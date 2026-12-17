export function buildUnauthenticatedAssistantReply(question) {
  return {
    id: `chat-${Date.now()}`,
    q: String(question || ""),
    answer:
      "Please sign in to use Smart Helper. Preview mode cannot read saved document details or open document sources.",
    sources: [],
  };
}
