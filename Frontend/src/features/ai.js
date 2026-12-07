// SSE Stream Client for AI Chat Service

export const streamAiChat = async ({
  projectId,
  message,
  history = [],
  onEvent,
  signal,
}) => {
  const baseUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:8000';
  
  const response = await fetch(`${baseUrl}/api/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      projectId,
      message,
      history,
    }),
    signal,
  });

  if (!response.ok) {
    let errorMsg = `Server error (${response.status})`;
    try {
      const rawText = await response.text();
      try {
        const errJson = JSON.parse(rawText);
        errorMsg = errJson.message || errJson.error || errorMsg;
      } catch {
        if (rawText && rawText.length < 300 && !rawText.trim().startsWith('<')) {
          errorMsg = rawText.trim();
        } else if (response.status === 502 || response.status === 503 || response.status === 504) {
          errorMsg = `AI service is currently unreachable (${response.status}). Please ensure the AI service is running on port 8004.`;
        }
      }
    } catch {
      // Body stream could not be read
    }
    throw new Error(errorMsg || 'Failed to connect to AI service');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Server-Sent Events are separated by \n\n
    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() || '';

    for (const block of blocks) {
      if (!block.trim()) continue;
      const lines = block.split('\n');
      let eventType = 'message';
      let eventData = null;

      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          const rawData = line.slice(5).trim();
          try {
            eventData = JSON.parse(rawData);
          } catch (e) {
            eventData = rawData;
          }
        }
      }

      if (onEvent) {
        onEvent({ type: eventType, data: eventData });
      }
    }
  }
};