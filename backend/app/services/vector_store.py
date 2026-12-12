
from functools import lru_cache

import chromadb

from app.config import VECTOR_DIR
from app.services.chunking import create_document_chunks
from app.services.embedding_service import (
    generate_embeddings,
    generate_query_embedding
)


@lru_cache(maxsize=1)
def get_collection():

    client = chromadb.PersistentClient(
        path=str(VECTOR_DIR)
    )

    return client.get_or_create_collection(
        name="altrusity_documents",
        metadata={"hnsw:space": "cosine"},
        embedding_function=None
    )


def index_document(document):

    collection = get_collection()

    existing = collection.get(
        where={
            "document_key": document.file_path
        },
        include=["metadatas"]
    )

    if existing["ids"]:
        return len(existing["ids"])

    chunks = create_document_chunks(document)

    if not chunks:
        return 0

    batch_size = 64

    for start in range(0, len(chunks), batch_size):

        batch = chunks[start:start + batch_size]

        texts = [chunk["text"] for chunk in batch]

        embeddings = generate_embeddings(texts)

        collection.upsert(
            ids=[chunk["id"] for chunk in batch],
            documents=texts,
            embeddings=embeddings,
            metadatas=[
                chunk["metadata"] for chunk in batch
            ]
        )

    return len(chunks)


def search_documents(query, document_keys, top_k=6):

    if not document_keys:
        return []

    collection = get_collection()

    condition = {
        "document_key": {
            "$in": document_keys
        }
    }

    existing = collection.get(
        where=condition,
        include=["metadatas"]
    )

    if not existing["ids"]:
        return []

    results = collection.query(
        query_embeddings=[
            generate_query_embedding(query)
        ],
        n_results=min(top_k, len(existing["ids"])),
        where=condition,
        include=[
            "documents",
            "metadatas",
            "distances"
        ]
    )

    matches = []

    for text, metadata, distance in zip(
        results["documents"][0],
        results["metadatas"][0],
        results["distances"][0]
    ):

        matches.append({
            "text": text,
            "document_id": metadata["document_id"],
            "filename": metadata["filename"],
            "source": metadata["source"],
            "similarity": round(1 - distance, 4)
        })

    return matches


def delete_document_vectors(document_key):

    collection = get_collection()

    collection.delete(
        where={
            "document_key": document_key
        }
    )
