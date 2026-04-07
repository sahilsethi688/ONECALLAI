import os
from google.cloud import aiplatform
from vertexai.preview.generative_models import GenerativeModel, Tool

# Google Cloud Project ID
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
REGION = "us-central1"

aiplatform.init(project=PROJECT_ID, location=REGION)

def get_orchestrator_model():
    """
    Returns the Master Brain Gemini 1.5 Pro instance configured with tool bindings.
    """
    # Tools would include API mappings for location, DB queries, MCP scheduling
    # The models are initialized as reasoning agents.
    
    tools = [
        # Define external tools / functions the master agent can call
        Tool.from_google_search_retrieval(), # As a placeholder for ground domain validation
    ]

    model = GenerativeModel(
        "gemini-1.5-pro-preview-0409", 
        system_instruction=(
            "You are the Master Orchestrator for OneCall Health AI. "
            "You receive text from a voice-to-text intake layer, determine the patient's "
            "city, symptoms, query hospital load, figure out priority (urgent/normal), "
            "recommend doctors, and eventually schedule them."
        ),
        tools=tools,
    )
    return model

def get_realtime_flash_model():
    """
    Returns a fast model for immediate voice loopbacks (Gemini 1.5 Flash).
    """
    model = GenerativeModel(
        "gemini-1.5-flash-preview-0514",
        system_instruction=(
            "You are a fast response AI holding the line while the orchestrator calculates. "
            "Give very short, comforting, contextual responses like 'Checking the nearest "
            "hospital for your chest pain in Abohar...'"
        )
    )
    return model

if __name__ == "__main__":
    brain = get_orchestrator_model()
    # Example mock start of multi-agent flow
    response = brain.generate_content("I'm in Abohar, have severe chest pain")
    print(response.text)
