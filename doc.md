# OneCall Health AI - Multi-Agent Network Architecture

Your Google Cloud Native orchestrator system is scaffolded. Everything operates under a unified umbrella mapping the "Core Idea" you presented: Single number ⭢ Complete Health network orchestration.

## Key Sub-Agents Built Out:
- **`agents/orchestrator`**: The Main Brain using **Gemini 1.5 Pro**. Handles the state machine, hands off tasks, and makes complex priority determinations (e.g. emergency classification).
- **`agents/scheduling_mcp`**: **Model Context Protocol (MCP)** server implemented in TypeScript to interact directly with Google Calendar for doctor availability reading and real-time appointment booking.
- **`agents/voice_intake`** & **`telephony_webhook`**: Fast endpoints built with **Gemini Flash** configured for immediate low-latency TTS/STT loopbacks (via Vertex AI Agents or Dialogflow CX) so the caller isn't waiting on the orchestrator.
- **Data Layers (`shared/`)**: Scaffolding layout for AlloyDB (patient/hospital routing DB), Vertex Vector Search (symptom embeddings), and Pub/Sub Event definitions for real-time dispatch (Ambulance Agents).

Check `docs/services.md` and `agents/scheduling_mcp/src/index.ts` for detailed integrations.
