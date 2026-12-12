
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.config import UPLOAD_DIR
from app.database import get_db
from app.models import Document
from app.schemas import DocumentResponse, DocumentDetail
from app.services.document_processor import process_document


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

ALLOWED_EXTENSIONS = {
    ".pdf", ".docx", ".xlsx",
    ".png", ".jpg", ".jpeg", ".webp"
}

MAX_FILE_SIZE = 20 * 1024 * 1024


@router.post("/upload", response_model=DocumentDetail)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format"
        )

    content = file.file.read(MAX_FILE_SIZE + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Empty file"
        )

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 20 MB"
        )

    file_path = UPLOAD_DIR / f"{uuid4().hex}{extension}"

    try:

        file_path.write_bytes(content)

        result = process_document(file_path)

        document = Document(
            filename=filename,
            file_path=str(file_path),
            file_type=extension.lstrip("."),
            file_size=len(content),
            document_type=result["document_type"],
            page_count=result["page_count"],
            extracted_text=result["extracted_text"],
            sections=result["sections"],
            tables=result["tables"],
            document_metadata=result["document_metadata"],
            status="processed"
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        return document

    except Exception as error:

        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=422,
            detail=f"Document processing failed: {error}"
        )


@router.get("/", response_model=list[DocumentResponse])
def get_documents(db: Session = Depends(get_db)):

    return db.query(Document).order_by(
        Document.uploaded_at.desc()
    ).all()


@router.get("/{document_id}", response_model=DocumentDetail)
def get_document(
    document_id: int,
    db: Session = Depends(get_db)
):

    document = db.get(Document, document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db)
):

    document = db.get(Document, document_id)

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    file_path = Path(document.file_path)

    db.delete(document)
    db.commit()

    file_path.unlink(missing_ok=True)

    return {
        "success": True,
        "message": "Document deleted successfully"
    }
