
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel

from app.config import GEMINI_API_KEY, GEMINI_MODEL
from app.database import Base, engine
from app import models
from app.routers import documents, intelligence, analysis


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Altrusity Document Intelligence API",
    description="Multimodal Generative AI Document Intelligence Platform",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


client = genai.Client(api_key=GEMINI_API_KEY)

app.include_router(documents.router)
app.include_router(intelligence.router)
app.include_router(analysis.router)

class AIRequest(BaseModel):
    prompt: str


@app.get("/")
def home():

    return {
        "project": "Altrusity",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health_check():

    return {
        "backend": "healthy",
        "ai_model": GEMINI_MODEL
    }


@app.post("/api/ai/test")
def test_ai(request: AIRequest):

    if not request.prompt.strip():
        raise HTTPException(
            status_code=400,
            detail="Prompt cannot be empty"
        )

    try:

        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=request.prompt
        )

        return {
            "success": True,
            "model": GEMINI_MODEL,
            "response": response.text
        }

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )
