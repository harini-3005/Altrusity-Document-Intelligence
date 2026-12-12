
import re
from uuid import uuid5, NAMESPACE_URL


def split_text(text, chunk_size=180, overlap=30):

    words = text.split()

    if not words:
        return []

    chunks = []
    start = 0

    while start < len(words):

        end = min(start + chunk_size, len(words))

        # Prefer ending at a sentence boundary.
        if end < len(words):
            for position in range(
                end - 1,
                max(start + 90, end - 40),
                -1
            ):
                if re.search(r"[.!?;]$", words[position]):
                    end = position + 1
                    break

        chunks.append(" ".join(words[start:end]))

        if end == len(words):
            break

        start = max(start + 1, end - overlap)

    return chunks


def create_document_chunks(document):

    chunks = []

    sections = list(document.sections or [])

    for table in document.tables or []:

        rows = table.get("rows", [])

        table_text = "\n".join(
            " | ".join(
                str(cell) if cell is not None else ""
                for cell in row
            )
            for row in rows
        )

        if table.get("page"):
            source = (
                f"Page {table['page']}, "
                f"Table {table.get('table_number', 1)}"
            )
        elif table.get("sheet"):
            source = f"Sheet {table['sheet']}"
        else:
            source = f"Table {table.get('table_number', 1)}"

        sections.append({
            "source": source,
            "text": table_text
        })

    for section_index, section in enumerate(sections):

        text = section.get("text", "")

        if not text.strip():
            continue

        source = section.get("source", "Document")

        for chunk_index, content in enumerate(split_text(text)):

            chunk_id = str(uuid5(
                NAMESPACE_URL,
                f"{document.file_path}:{section_index}:{chunk_index}"
            ))

            chunks.append({
                "id": chunk_id,
                "text": content,
                "metadata": {
                    "document_id": document.id,
                    "document_key": document.file_path,
                    "filename": document.filename,
                    "source": source,
                    "chunk_index": chunk_index
                }
            })

    return chunks
