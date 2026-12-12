from functools import lru_cache
from pathlib import Path
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = (
    BASE_DIR / "ai_models" / "all-MiniLM-L6-v2"
)


@lru_cache(maxsize=1)
def get_embedding_model():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Embedding model not found: {MODEL_PATH}"
        )

    return SentenceTransformer(
        str(MODEL_PATH),
        device="cpu",
        local_files_only=True
    )


def generate_embeddings(texts):

    if not texts:
        return []

    model = get_embedding_model()

    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        show_progress_bar=False
    )

    return embeddings.tolist()


def generate_query_embedding(query):

    return generate_embeddings([query])[0]