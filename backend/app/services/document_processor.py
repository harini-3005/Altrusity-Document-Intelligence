
from pathlib import Path
import io

import fitz
import pytesseract

from PIL import Image
from docx import Document as WordDocument
from openpyxl import load_workbook


WINDOWS_TESSERACT = Path(
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

if WINDOWS_TESSERACT.exists():
    pytesseract.pytesseract.tesseract_cmd = str(
        WINDOWS_TESSERACT
    )


def perform_ocr(image):

    return pytesseract.image_to_string(image).strip()


def classify_document(text):

    text = text.lower()

    categories = {
        "Business Agreement": [
            "agreement", "clause", "party",
            "contract", "termination"
        ],
        "Invoice": [
            "invoice", "tax", "amount due",
            "billing", "subtotal"
        ],
        "Resume": [
            "education", "skills", "experience",
            "career objective"
        ],
        "Financial Report": [
            "revenue", "profit", "balance sheet",
            "financial statement"
        ],
        "Research Paper": [
            "abstract", "methodology",
            "references", "literature review"
        ]
    }

    scores = {
        category: sum(word in text for word in keywords)
        for category, keywords in categories.items()
    }

    best_category = max(scores, key=scores.get)

    if scores[best_category] == 0:
        return "General Document"

    return best_category


def process_pdf(file_path):

    sections = []
    tables = []
    warnings = []

    with fitz.open(file_path) as pdf:

        metadata = dict(pdf.metadata or {})
        page_count = len(pdf)

        for index, page in enumerate(pdf):

            text = page.get_text().strip()
            method = "text"

            if len(text) < 20:

                try:
                    pixmap = page.get_pixmap(dpi=200)

                    image = Image.open(
                        io.BytesIO(pixmap.tobytes("png"))
                    )

                    text = perform_ocr(image)
                    method = "ocr"

                except Exception as error:
                    warnings.append(
                        f"Page {index + 1} OCR failed: {error}"
                    )

            sections.append({
                "page": index + 1,
                "source": f"Page {index + 1}",
                "text": text,
                "method": method
            })

            try:
                detected_tables = page.find_tables()

                for table_index, table in enumerate(
                    detected_tables.tables
                ):
                    tables.append({
                        "page": index + 1,
                        "table_number": table_index + 1,
                        "rows": table.extract()
                    })

            except Exception as error:
                warnings.append(
                    f"Page {index + 1} table extraction failed: {error}"
                )

    metadata["warnings"] = warnings

    return sections, tables, metadata, page_count


def process_docx(file_path):

    document = WordDocument(file_path)

    sections = []
    tables = []

    for index, paragraph in enumerate(
        document.paragraphs
    ):

        if paragraph.text.strip():

            sections.append({
                "source": f"Paragraph {index + 1}",
                "text": paragraph.text,
                "method": "text"
            })

    for index, table in enumerate(document.tables):

        rows = [
            [cell.text for cell in row.cells]
            for row in table.rows
        ]

        tables.append({
            "table_number": index + 1,
            "rows": rows
        })

        sections.append({
            "source": f"Table {index + 1}",
            "text": "\n".join(
                " | ".join(row) for row in rows
            ),
            "method": "table"
        })

    metadata = {
        "title": document.core_properties.title,
        "author": document.core_properties.author,
        "paragraph_count": len(document.paragraphs)
    }

    # DOCX pagination depends on rendering.
    return sections, tables, metadata, 0


def process_xlsx(file_path):

    workbook = load_workbook(
        file_path,
        data_only=True,
        read_only=True
    )

    sections = []
    tables = []

    try:

        for sheet in workbook.worksheets:

            rows = []

            for row_number, row in enumerate(
                sheet.iter_rows(values_only=True),
                start=1
            ):

                values = [
                    str(value) if value is not None else ""
                    for value in row
                ]

                if any(values):

                    rows.append(values)

                    sections.append({
                        "source": (
                            f"Sheet {sheet.title}, "
                            f"Row {row_number}"
                        ),
                        "text": " | ".join(values),
                        "method": "table"
                    })

            tables.append({
                "sheet": sheet.title,
                "rows": rows
            })

        metadata = {
            "sheet_names": workbook.sheetnames,
            "sheet_count": len(workbook.sheetnames)
        }

        return sections, tables, metadata, 0

    finally:
        workbook.close()


def process_image(file_path):

    with Image.open(file_path) as image:

        text = perform_ocr(image)

        metadata = {
            "width": image.width,
            "height": image.height,
            "format": image.format
        }

    sections = [{
        "page": 1,
        "source": "Image 1",
        "text": text,
        "method": "ocr"
    }]

    return sections, [], metadata, 1


def process_document(file_path):

    extension = Path(file_path).suffix.lower()

    processors = {
        ".pdf": process_pdf,
        ".docx": process_docx,
        ".xlsx": process_xlsx,
        ".png": process_image,
        ".jpg": process_image,
        ".jpeg": process_image,
        ".webp": process_image
    }

    if extension not in processors:
        raise ValueError("Unsupported file format")

    sections, tables, metadata, page_count = (
        processors[extension](file_path)
    )

    extracted_text = "\n\n".join(
        section["text"] for section in sections
    )

    if not extracted_text.strip() and not tables:
        raise ValueError(
            "No readable content found. Check OCR installation."
        )

    return {
        "extracted_text": extracted_text,
        "sections": sections,
        "tables": tables,
        "document_metadata": metadata,
        "page_count": page_count,
        "document_type": classify_document(extracted_text)
    }
