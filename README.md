# Altrusity – Multimodal Generative AI Document Intelligence Platform

## Overview

Altrusity is an AI-powered document intelligence platform designed to transform unstructured documents into meaningful, searchable, and actionable insights.

The platform combines Generative AI, Optical Character Recognition (OCR), Retrieval-Augmented Generation (RAG), semantic search, and multimodal analysis to enable intelligent document processing and decision-making.

## Key Features

- **Multimodal Document Upload:** Supports PDF, DOCX, XLSX, PNG, JPG, and WEBP documents.
- **OCR Processing:** Extracts readable text from scanned documents and images using Tesseract OCR.
- **Structured Information Extraction:** Extracts text, tables, entities, dates, financial information, and metadata.
- **Document Classification:** Identifies document types and relevant information.
- **Semantic Search:** Retrieves relevant document content using vector embeddings.
- **RAG-Based AI Assistant:** Answers questions using uploaded documents with source citations.
- **Document Summarization:** Generates structured summaries and key insights.
- **Document Comparison:** Identifies similarities, differences, missing information, and contradictions.
- **Visual Intelligence:** Analyzes images, charts, tables, and diagrams using multimodal AI.
- **Document Management:** Provides searchable document storage, filtering, pagination, and deletion.
- **Interactive Dashboard:** Displays dynamic document statistics and processing information.
- **Export Functionality:** Supports exporting AI-generated analysis results in JSON format.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Material UI |
| Backend | Python, FastAPI, Uvicorn |
| Generative AI | Google Gemini |
| Embedding Model | all-MiniLM-L6-v2 |
| Vector Database | ChromaDB |
| Database | SQLite |
| OCR | Tesseract OCR, Pytesseract |
| Document Processing | PyMuPDF, python-docx, OpenPyXL, Pillow |
| Data Visualization | Recharts |
| API Communication | Axios |
| Icons | Lucide React |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React + Material UI]
    B --> C[FastAPI Backend]
    C --> D[Document Processing]
    C --> E[Visual Analysis]
    D --> F[PDF / DOCX / XLSX / Images]
    F --> G[Text, Tables and Metadata]
    F --> H[Tesseract OCR]
    H --> G
    G --> I[(SQLite Database)]
    G --> J[Semantic Chunking]
    J --> K[MiniLM Embedding Model]
    K --> L[(ChromaDB)]
    C --> M[RAG Engine]
    L --> M
    M --> N[Gemini AI]
    E --> N
    C --> O[Summarization and Comparison]
    I --> O
    O --> N
    N --> P[Structured Insights and Citations]
    P --> B
```
The platform follows a modular client-server architecture.

1. Users upload documents through the React frontend.
2. FastAPI receives and validates the uploaded files.
3. Document processing services extract text, tables, and metadata.
4. OCR extracts text from scanned documents.
5. Extracted content is divided into semantic chunks.
6. The embedding model generates vector representations.
7. ChromaDB stores and retrieves relevant document chunks.
8. Gemini generates contextual responses and structured insights.
9. Results are displayed through the interactive dashboard.

## Project Structure

```
Altrusity/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   └── main.py
│   ├── ai_models/
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── theme/
│   │   └── App.jsx
│   └── package.json
├── sample_documents/
└── README.md
```

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Tesseract OCR
- Google Gemini API key
- Git

### Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and configure your Gemini API key.

Download the sentence-transformers/all-MiniLM-L6-v2 embedding model and place it inside:

```text
backend/ai_models/all-MiniLM-L6-v2/
```

Ensure Tesseract OCR is installed and configured.

Copy `.env.example` to `.env` and enter your own Gemini API key.

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000

Swagger API: http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

### Production Build

```bash
npm run build
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/documents/upload | Upload documents |
| GET | /api/documents/ | List documents |
| GET | /api/documents/{document_id} | Document details |
| DELETE | /api/documents/{document_id} | Delete document |
| POST | /api/intelligence/ask | RAG question answering |
| POST | /api/analysis/summarize/{document_id} | Summarization |
| POST | /api/analysis/extract/{document_id} | Information extraction |
| POST | /api/analysis/compare | Document comparison |
| POST | /api/analysis/visual | Visual analysis |

## Application Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Document Upload
![Upload](screenshots/upload.png)

### Document Library
![Documents](screenshots/documents.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)

### Document Intelligence
![Intelligence](screenshots/intelligence.png)

### Document Comparison
![Comparison](screenshots/comparison.png)

### Visual Analysis
![Visual Analysis](screenshots/visual-analysis.png)

### Swagger API
![Swagger](screenshots/swagger.png)

## Testing and Validation

- [x] PDF, DOCX and XLSX processing
- [x] PNG and JPG OCR processing
- [x] Semantic search
- [x] RAG-based question answering
- [x] Source citation generation
- [x] Document summarization
- [x] Structured information extraction
- [x] Multi-document comparison
- [x] Contradiction detection
- [x] Multimodal visual analysis
- [x] Document management
- [x] JSON export
- [x] Dependency verification
- [x] Frontend production build

## Sample Testing Scenario

Three synthetic agreement documents are included in the sample_documents folder.

| Parameter | Version 1 | Version 2 | Version 3 |
|---|---|---|---|
| Contract Value | INR 500,000 | INR 650,000 | INR 700,000 |
| Payment Period | 30 days | 45 days | 15 days |
| Contract Duration | 12 months | 18 months | 24 months |
| Notice Period | 30 days | 60 days | 90 days |
| Delivery Period | 60 days | 45 days | 30 days |

Version 3 contains two intentional contradictions involving payment and delivery terms. Both contradictions were successfully detected during testing.

## Current Limitations

- OCR accuracy depends on image quality.
- Images without readable text require the Visual Analysis module.
- AI-generated findings require human verification.
- Gemini API availability affects AI functionality.
- Frontend bundle size can be optimized using code splitting.
- The application is designed primarily for local demonstration.

## Future Enhancements

- User authentication
- Role-based access control
- Cloud deployment
- Multilingual OCR
- Automated report generation
- Enterprise-level security

## Security

- API keys are stored in private environment files.
- Local databases and uploaded documents are excluded from Git.
- The environment template contains placeholder credentials.
- Sensitive documents should only be processed with appropriate authorization.

## Developer

**Harini V S**

Artificial Intelligence and Data Science

GitHub: https://github.com/harini-3005

## Acknowledgements

- Google Gemini
- FastAPI
- React.js
- ChromaDB
- Sentence Transformers
- Tesseract OCR
- Material UI

---

Developed as a technical assessment project for Altrusity, demonstrating Multimodal Generative AI and intelligent document processing.
