
import os
import json
import mimetypes

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

MODEL = "gemini-3.5-flash-lite"


def analyze_visual(file_path: str):

    mime_type, _ = mimetypes.guess_type(file_path)

    if mime_type not in [
        "image/png",
        "image/jpeg",
        "image/webp",
        "application/pdf"
    ]:
        raise ValueError("Unsupported visual file format")

    with open(file_path, "rb") as file:
        file_bytes = file.read()

    prompt = """
    Analyze the uploaded document or image visually.

    Identify:
    1. Visual type
    2. Overall summary
    3. Visible text
    4. Charts and graphs
    5. Tables and their contents
    6. Diagrams and relationships
    7. Key insights
    8. Important observations

    Return a JSON object with these keys:

    visual_type
    summary
    visible_text
    charts
    tables
    diagrams
    key_insights
    observations

    Do not invent information.
    Return empty lists for absent visual elements.
    Clearly indicate unreadable or uncertain content.
    """

    response = client.models.generate_content(
        model=MODEL,
        contents=[
            types.Part.from_bytes(
                data=file_bytes,
                mime_type=mime_type
            ),
            prompt
        ],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1
        )
    )

    return json.loads(response.text)
