
from docx import Document
from pathlib import Path

output = Path(__file__).parent / "sample_documents"
output.mkdir(exist_ok=True)

agreements = [
    {
        "version": 1,
        "date": "01 January 2026",
        "amount": "INR 5,00,000",
        "payment": "30 days",
        "duration": "12 months",
        "notice": "30 days",
        "delivery": "60 days"
    },
    {
        "version": 2,
        "date": "01 February 2026",
        "amount": "INR 6,50,000",
        "payment": "45 days",
        "duration": "18 months",
        "notice": "60 days",
        "delivery": "45 days"
    },
    {
        "version": 3,
        "date": "01 March 2026",
        "amount": "INR 7,00,000",
        "payment": "15 days",
        "duration": "24 months",
        "notice": "90 days",
        "delivery": "30 days"
    }
]

for data in agreements:

    doc = Document()

    doc.add_heading(
        f"Business Service Agreement - Version {data['version']}",
        0
    )

    doc.add_paragraph("Synthetic test document")
    doc.add_paragraph(f"Effective Date: {data['date']}")

    doc.add_heading("1. Parties", level=1)
    doc.add_paragraph(
        "This agreement is between Alpha Technologies "
        "and Beta Solutions."
    )

    doc.add_heading("2. Scope of Services", level=1)
    doc.add_paragraph(
        "Beta Solutions shall provide software development, "
        "maintenance and technical support services."
    )

    doc.add_heading("3. Contract Value", level=1)
    doc.add_paragraph(
        f"The total contract value is {data['amount']}."
    )

    doc.add_heading("4. Payment Terms", level=1)
    doc.add_paragraph(
        f"All invoices must be paid within {data['payment']}."
    )

    doc.add_heading("5. Contract Duration", level=1)
    doc.add_paragraph(
        f"The agreement remains valid for {data['duration']}."
    )

    doc.add_heading("6. Delivery Timeline", level=1)
    doc.add_paragraph(
        f"The software must be delivered within {data['delivery']}."
    )

    doc.add_heading("7. Termination", level=1)
    doc.add_paragraph(
        f"Either party may terminate the agreement "
        f"with {data['notice']} written notice."
    )

    doc.add_heading("8. Confidentiality", level=1)
    doc.add_paragraph(
        "Both parties must protect confidential business information."
    )

    if data["version"] >= 2:
        doc.add_heading("9. Data Security", level=1)
        doc.add_paragraph(
            "All customer data must be encrypted."
        )

    if data["version"] == 3:
        doc.add_heading("10. Additional Payment Conditions", level=1)
        doc.add_paragraph(
            "All invoices must be paid within 60 days."
        )

        doc.add_heading("11. Additional Delivery Conditions", level=1)
        doc.add_paragraph(
            "The software must be delivered within 90 days."
        )

    filename = output / f"Agreement_V{data['version']}.docx"

    doc.save(filename)

    print(f"Created: {filename.name}")

print("All three sample agreements created successfully.")
