from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):

    id: int
    filename: str
    file_type: str
    file_size: int
    document_type: str
    page_count: int
    status: str
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DocumentDetail(DocumentResponse):

    extracted_text: str
    sections: list[dict[str, Any]]
    tables: list[dict[str, Any]]
    document_metadata: dict[str, Any]