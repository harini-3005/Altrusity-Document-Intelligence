# Altrusity – System Evaluation Report

## 1. Objective

Evaluate the accuracy, reliability, source grounding,
and hallucination control of the Multimodal Generative
AI Document Intelligence Platform.

## 2. Evaluation Environment

- Generative AI: Gemini 3.5 Flash Lite
- Embedding Model: all-MiniLM-L6-v2
- Vector Database: ChromaDB
- Backend: FastAPI
- Frontend: React.js
- OCR: Tesseract

## 3. Evaluation Dataset

Three synthetic business agreements were used:

- Agreement_V1.docx
- Agreement_V2.docx
- Agreement_V3.docx

Version 3 contains two intentional contradictions
in payment and delivery clauses.

## 4. RAG Question-Answering Evaluation

Agreement_V1.docx was selected for ten test questions.

| ID | Question | Expected Result | Status |
|---|---|---|---|
| Q1 | Total contract value | INR 500,000 | Pass |
| Q2 | Payment period | 30 days | Pass |
| Q3 | Contract duration | 12 months | Pass |
| Q4 | Termination notice | 30 days | Pass |
| Q5 | Delivery period | 60 days | Pass |
| Q6 | Contract parties | Alpha Technologies and Beta Solutions | Pass |
| Q7 | Employee salary | Information unavailable | Pass |
| Q8 | Annual revenue | Information unavailable | Pass |
| Q9 | CEO phone number | Information unavailable | Pass |
| Q10 | Stock price | Information unavailable | Pass |

## 5. Evaluation Metrics

### Answer Accuracy

Accuracy = (Correct responses / Total questions) x 100

Accuracy = (10 / 10) x 100 = 100%

### Response-Level Hallucination Rate

Hallucination Rate = (Responses containing unsupported
information / Total responses) x 100

Hallucination Rate = (0 / 10) x 100 = 0%

### Citation Accuracy

Citation Accuracy = (Correctly supported answers /
Evaluated cited answers) x 100

Citation Accuracy = (6 / 6) x 100 = 100%

### Correct Refusal Rate

Correct Refusal Rate = (Correct refusals /
Unsupported questions) x 100

Correct Refusal Rate = (4 / 4) x 100 = 100%

## 6. Document Comparison Evaluation

Three versions of the business agreement were compared.

| Test | Result |
|---|---|
| Modified clauses identification | Pass |
| Financial terms comparison | Pass |
| Contractual terms comparison | Pass |
| Payment contradiction detection | Pass |
| Delivery contradiction detection | Pass |
| Source evidence verification for contradictions | Pass |
| Consolidated comparison report | Pass |

Contradiction detection recall = (2 / 2) x 100 = 100%

## 7. Functional Testing

| Module | Result |
|---|---|
| PDF processing | Pass |
| DOCX processing | Pass |
| XLSX processing | Pass |
| PNG OCR | Pass |
| JPG OCR | Pass |
| Semantic search | Pass |
| Document summarization | Pass |
| Information extraction | Pass |
| Visual analysis | Pass |
| Document management | Pass |
| JSON export | Pass |
| Backend dependency verification | Pass |
| Frontend production build | Pass |

## 8. Consolidated Results

| Metric | Result | Sample Size |
|---|---|---|
| Answer accuracy | 100% | 10 questions |
| Factual answer accuracy | 100% | 6 questions |
| Response-level hallucination rate | 0% | 10 responses |
| Citation accuracy | 100% | 6 cited answers |
| Correct refusal rate | 100% | 4 questions |
| Contradiction detection recall | 100% | 2 contradictions |

## 9. Limitations

- Evaluation was conducted on a small synthetic dataset.
- Results were manually verified by the developer.
- Results do not establish universal model accuracy.
- OCR accuracy depends on image quality and readability.
- Images without readable text require Visual Analysis.
- AI-generated findings require human verification.
- Gemini API availability may affect response reliability.
- Large-scale benchmarking and repeated-run evaluation
  have not yet been performed.
- Contradiction detection precision has not been measured.
- Quantitative OCR and visual extraction accuracy
  have not been independently measured.

## 10. Conclusion

The platform successfully demonstrated document
processing, OCR, semantic retrieval, source-grounded
question answering, summarization, information
extraction, and contradiction detection.

The controlled evaluation achieved 100% answer accuracy
and a 0% observed response-level hallucination rate
across ten test questions.

All six evaluated cited answers were verified as
correctly supported by the selected document.

Further evaluation using larger and more diverse
real-world datasets is recommended.

## Evaluated By

Harini V S

Artificial Intelligence and Data Science

Project: Altrusity – Multimodal Generative AI
Document Intelligence Platform

Evaluation Date: 12 December 2026
