# OneCall Health AI - Multi-Agent Network Architecture

This defines the full Google Cloud Native architectural mapping for all orchestrator and sub-agent modules in the **OneCall Health AI** system.

## 🎯 Architecture Overview

### API Gateway & Telephony (Entrypoint)
- **`/telephony_webhook`**: Cloud Run service exposing a Webhook for Twilio / Exotel. Routes raw voice to the Voice Intake Agent.

### 🧠 Core Orchestration
- **`/agents/orchestrator`**: The Main Brain. 
  - **Service**: Cloud Workflows & API Gateway.
  - **Function**: Manages agent-to-agent (A2A) handoffs, state holding via Firestore, and async event dispatching via Pub/Sub.

### 📞 Voice Intake Agent
- **`/agents/voice_intake`**: 
  - **Service**: Vertex AI Agent Builder / Dialogflow CX + Cloud Speech-to-Text & Text-to-Speech API.
  - **Function**: Captures user intention, streams raw speech, transcribes, and initiates the routing process.

### 🌍 Location Intelligence Agent
- **`/agents/location`**: 
  - **Service**: Google Maps API, Google Places API.
  - **Function**: Cross-references user location with local hospital data. Fallbacks intelligently (e.g., Abohar -> Bathinda).

### 🏥 Hospital Routing Agent
- **`/agents/hospital_routing`**: 
  - **Service**: AlloyDB (PostgreSQL) + BigQuery.
  - **Function**: Queries AlloyDB for hospital specs and checks BigQuery for current hospital load. 

### 🧠 Symptom Understanding & 🚨 Priority Decision Agents
- **`/agents/symptom_understanding`** & **`/agents/symptom_priority`**: 
  - **Service**: Vertex AI (Gemini 1.5 Pro) + Vertex AI Vector Search.
  - **Function**: Semantic search mapping spoken symptoms to structured medical domains. Outputs risk priority (🔴 emergency, 🟡 urgent, 🟢 normal).

### 🧑‍⚕️ Doctor Matching & 📅 Scheduling (MCP)
- **`/agents/doctor_matching`**: 
  - **Service**: Cloud Run, querying AlloyDB using Gemini 1.5 Flash for quick match ranking.
- **`/agents/scheduling_mcp`**: 
  - **Service**: Model Context Protocol (MCP) Server.
  - **Function**: Wraps Google Calendar API, bridging doctor availability checks directly into Vertex AI agent toolboxes.

### 💳 Booking & Insurance Agents
- **`/agents/booking`** & **`/agents/insurance`**: 
  - **Service**: Cloud Run + AlloyDB for transactional commits (ACID). Verification logic wrapped as microservices.

### 🚑 Emergency & Ambulance Agent
- **`/agents/emergency`**: 
  - **Service**: Pub/Sub (Real-time dispatch) + Firebase/Firestore + Google Maps API (Routing).
  - **Function**: Immediate push notifications to local EMS drivers. Overrides Queues.

### 📊 Queue Optimization & Prediction
- **`/agents/queue_prediction`**: 
  - **Service**: BigQuery ML + Vertex AI Forecasting.
  - **Function**: Continuously models hospital flows, predicting wait times and adjusting doctor workloads dynamically.

### 🔁 Follow-Up & Rescheduling
- **`/agents/reschedule`**: 
  - **Service**: Cloud Tasks + Dialogflow CX Outbound Call.
  - **Function**: Background jobs cronned for appointment days to confirm patient arrival or automatically reschedule via Calendar MCP.

## 🔗 Shared Resources
- **`/shared/database`**: ORMs (SQLAlchemy) and Firestore DB clients.
- **`/shared/messaging`**: Google Cloud Pub/Sub topic and subscription initializers.
- **`/shared/schema`**: Protobuf / Pydantic models standardizing Agent-to-Agent (A2A) payload contracts.

## 🛠️ Deploying
**Recommended approach:** Containerize each agent as a separate **Google Cloud Run** service for scale-to-zero capabilities, and string them together natively using **Google Cloud Workflows** or **Pub/Sub** for event-driven orchestration.
