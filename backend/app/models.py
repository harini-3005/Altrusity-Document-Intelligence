from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    JSON
)

from app.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String, nullable=False)

    file_path = Column(String, nullable=False)

    file_type = Column(String, nullable=False)

    file_size = Column(Integer, default=0)

    document_type = Column(String, default="Unclassified")

    page_count = Column(Integer, default=0)

    extracted_text = Column(Text, default="")

    sections = Column(JSON, default=list)

    tables = Column(JSON, default=list)

    document_metadata = Column(JSON, default=dict)

    status = Column(String, default="processing")

    uploaded_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )