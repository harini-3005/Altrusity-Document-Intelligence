from app.services.vision_service import analyze_visual
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Document

from app.services.analysis_service import (
    analyze_document
)

from app.services.comparison_service import (
    compare_documents
)


router = APIRouter(
    prefix="/api/analysis",
    tags=["Advanced Document Analysis"]
)


class CompareRequest(BaseModel):

    document_ids: list[int] = Field(
        min_length=2,
        max_length=5
    )


@router.post("/summarize/{document_id}")
def summarize(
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

        return analyze_document(document)

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=f"Analysis failed: {error}"
        )


@router.post("/extract/{document_id}")
def extract(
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

        result = analyze_document(document)

        return {
            "document_id": document.id,
            "filename": document.filename,
            "extracted_information": result["analysis"]
        }

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=f"Extraction failed: {error}"
        )


@router.post("/compare")
def compare(
    request: CompareRequest,
    db: Session = Depends(get_db)
):

    if len(set(request.document_ids)) != len(
        request.document_ids
    ):
        raise HTTPException(
            status_code=400,
            detail="Select different documents"
        )

    documents = []

    for document_id in request.document_ids:

        document = db.get(Document, document_id)

        if not document:
            raise HTTPException(
                status_code=404,
                detail=f"Document {document_id} not found"
            )

        documents.append(document)

    try:

        return compare_documents(documents)

    except Exception as error:

        raise HTTPException(
            status_code=502,
            detail=f"Comparison failed: {error}"
        )

@router.post("/visual")
async def visual_analysis(file: UploadFile = File(...)):
    import tempfile
    import os

    suffix = os.path.splitext(file.filename)[1].lower()

    if suffix not in [".png", ".jpg", ".jpeg", ".webp", ".pdf"]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format"
        )

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=suffix
        ) as temp_file:
            temp_path = temp_file.name
            temp_file.write(await file.read())

        result = analyze_visual(temp_path)

        return {
            "filename": file.filename,
            "status": "success",
            "visual_analysis": result
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
