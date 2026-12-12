
from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Document
from app.services.rag_service import ask_documents
from app.services.vector_store import (
    index_document,
    search_documents
)


router = APIRouter(
    prefix="/api/intelligence",
    tags=["Document Intelligence"]
)


class QuestionRequest(BaseModel):

    question: str = Field(
        min_length=1,
        max_length=3000
    )

    document_ids: list[int] = Field(
        default_factory=list
    )


def get_selected_documents(db, document_ids):

    query = db.query(Document).filter(
        Document.status == "processed"
    )

    if document_ids:

        query = query.filter(
            Document.id.in_(document_ids)
        )

    documents = query.all()

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="No processed documents found"
        )

    if document_ids:

        found_ids = {
            document.id for document in documents
        }

        missing_ids = set(document_ids) - found_ids

        if missing_ids:
            raise HTTPException(
                status_code=404,
                detail=f"Documents not found: {sorted(missing_ids)}"
            )

    return documents


@router.post("/index/{document_id}")
def index(
    document_id: int,
    db: Session = Depends(get_db)
):

    document = db.get(Document, document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    try:

        count = index_document(document)

        return {
            "success": True,
            "document_id": document.id,
            "filename": document.filename,
            "indexed_chunks": count
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Indexing failed: {error}"
        )


@router.post("/ask")
def ask(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    documents = get_selected_documents(
        db,
        request.document_ids
    )

    try:

        return ask_documents(
            request.question,
            documents
        )

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=f"Question answering failed: {error}"
        )


@router.post("/search")
def semantic_search(
    request: QuestionRequest,
    db: Session = Depends(get_db)
):

    documents = get_selected_documents(
        db,
        request.document_ids
    )

    try:

        for document in documents:
            index_document(document)

        matches = search_documents(
            request.question,
            [
                document.file_path
                for document in documents
            ],
            top_k=10
        )

        return {
            "query": request.question,
            "total_results": len(matches),
            "results": matches
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Search failed: {error}"
        )
