
import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Divider,
} from "@mui/material";

import {
  BrainCircuit,
  FileText,
  Sparkles,
  Download,
  Copy,
  CalendarDays,
  Users,
  IndianRupee,
  ShieldAlert,
  ClipboardList,
  ListChecks,
  Database,
} from "lucide-react";

import api from "../api/axios";

function formatValue(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  if (typeof value === "object") {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
}

function InformationCard({
  title,
  icon: Icon,
  items,
  color = "#1D4ED8",
}) {
  const values = Array.isArray(items)
    ? items
    : items && typeof items === "object"
    ? Object.entries(items).map(
        ([key, value]) => `${key}: ${formatValue(value)}`
      )
    : items
    ? [items]
    : [];

  return (
    <Card>
      <CardContent>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Box
            sx={{
              p: 1,
              display: "flex",
              bgcolor: "#F5F5F4",
              borderRadius: 2,
              color,
            }}
          >
            <Icon size={21} />
          </Box>

          <Typography variant="h6">
            {title}
          </Typography>
        </Stack>

        {values.length > 0 ? (
          <Stack spacing={1.5}>
            {values.map((item, index) => (
              <Box
                key={index}
                sx={{
                  p: 1.5,
                  bgcolor: "#FAFAF9",
                  border: "1px solid #E7E5E4",
                  borderRadius: 2,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {formatValue(item)}
                </Typography>
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
          >
            No information identified.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

export default function Intelligence() {
  const [documents, setDocuments] = useState([]);
  const [documentId, setDocumentId] = useState("");
  const [result, setResult] = useState(null);
  const [rawResult, setRawResult] = useState(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await api.get("/documents/");

        setDocuments(
          response.data.filter(
            (doc) => doc.status === "processed"
          )
        );
      } catch {
        setError("Unable to load documents.");
      } finally {
        setLoadingDocs(false);
      }
    };

    fetchDocuments();
  }, []);

  const selectedDocument = documents.find(
    (doc) => String(doc.id) === String(documentId)
  );

  const analyzeDocument = async (action) => {
    if (!documentId || loading) return;

    setLoading(true);
    setMode(action);
    setError("");
    setSuccess("");
    setResult(null);
    setRawResult(null);

    try {
      const response = await api.post(
        `/analysis/${action}/${documentId}`
      );

      const data = response.data;

      setRawResult(data);

      const analysis =
        data.analysis ??
        data.extraction ??
        data.result ??
        data.summary ??
        data;

      setResult(
        typeof analysis === "string"
          ? { ...data, summary: analysis }
          : analysis
      );

      setSuccess(
        action === "summarize"
          ? "Document summarized successfully."
          : "Information extracted successfully."
      );
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Document analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const exportResult = () => {
    if (!rawResult) return;

    const blob = new Blob(
      [JSON.stringify(rawResult, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `document_${documentId}_${mode}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(rawResult, null, 2)
      );

      setSuccess("Analysis copied to clipboard.");
    } catch {
      setError("Unable to copy analysis.");
    }
  };

  const fields = Array.isArray(result?.extracted_fields)
    ? result.extracted_fields
    : [];

  return (
    <Box>
      {/* Page Header */}

      <Typography variant="h4">
        Document Intelligence
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1, mb: 4 }}
      >
        Transform unstructured documents into meaningful,
        structured business insights.
      </Typography>

      {error && (
        <Alert
          severity="error"
          onClose={() => setError("")}
          sx={{ mb: 2 }}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess("")}
          sx={{ mb: 2 }}
        >
          {success}
        </Alert>
      )}

      {/* Document Selection */}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ mb: 3 }}
          >
            <BrainCircuit size={27} color="#4F46E5" />

            <Typography variant="h6">
              AI Document Analysis
            </Typography>
          </Stack>

          <TextField
            select
            fullWidth
            label="Select Document"
            value={documentId}
            disabled={loading || loadingDocs}
            onChange={(event) => {
              setDocumentId(event.target.value);
              setResult(null);
              setRawResult(null);
              setSuccess("");
              setError("");
            }}
          >
            <MenuItem value="">
              Choose a processed document
            </MenuItem>

            {documents.map((doc) => (
              <MenuItem key={doc.id} value={doc.id}>
                {doc.filename}
              </MenuItem>
            ))}
          </TextField>

          {selectedDocument && (
            <Stack
              direction="row"
              spacing={1}
              sx={{ mt: 2 }}
            >
              <Chip
                icon={<FileText size={15} />}
                label={selectedDocument.file_type?.toUpperCase()}
                size="small"
                variant="outlined"
              />

              <Chip
                label={selectedDocument.status}
                color="success"
                size="small"
                variant="outlined"
              />
            </Stack>
          )}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mt: 3 }}
          >
            <Button
              variant="contained"
              color="secondary"
              startIcon={<Sparkles size={19} />}
              disabled={!documentId || loading}
              onClick={() => analyzeDocument("summarize")}
            >
              Generate Summary
            </Button>

            <Button
              variant="contained"
              startIcon={<Database size={19} />}
              disabled={!documentId || loading}
              onClick={() => analyzeDocument("extract")}
            >
              Extract Information
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Loading State */}

      {loading && (
        <Card sx={{ textAlign: "center", py: 7 }}>
          <CircularProgress color="secondary" />

          <Typography variant="h6" sx={{ mt: 3 }}>
            {mode === "summarize"
              ? "Generating document summary..."
              : "Extracting structured information..."}
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Gemini AI is analyzing your document.
          </Typography>
        </Card>
      )}

      {/* Empty State */}

      {!result && !loading && (
        <Card sx={{ textAlign: "center", py: 7, px: 3 }}>
          <BrainCircuit size={55} color="#A5B4FC" />

          <Typography variant="h6" sx={{ mt: 2 }}>
            Unlock your document insights
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Select a document and choose an analysis operation
            to get started.
          </Typography>
        </Card>
      )}

      {/* Analysis Results */}

      {result && !loading && (
        <Box>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Typography variant="h5">
              Analysis Results
            </Typography>

            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<Copy size={17} />}
                onClick={copyResult}
              >
                Copy
              </Button>

              <Button
                variant="contained"
                startIcon={<Download size={17} />}
                onClick={exportResult}
              >
                Export JSON
              </Button>
            </Stack>
          </Stack>

          {/* Summary */}

          <Card
            sx={{
              mb: 3,
              borderTop: "4px solid #4F46E5",
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Sparkles size={24} color="#4F46E5" />

                <Typography
                  variant="h6"
                  color="secondary"
                >
                  AI Document Summary
                </Typography>
              </Stack>

              <Typography variant="h5" sx={{ mb: 1 }}>
                {result.title ||
                  result.document_title ||
                  selectedDocument?.filename}
              </Typography>

              <Chip
                label={
                  result.document_type ||
                  result.type ||
                  result.classification ||
                  selectedDocument?.document_type ||
                  "Document"
                }
                color="primary"
                variant="outlined"
                size="small"
              />

              <Divider sx={{ my: 2 }} />

              <Typography
                sx={{
                  lineHeight: 1.9,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {formatValue(result.summary)}
              </Typography>
            </CardContent>
          </Card>

          {/* Key Information Cards */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "repeat(2, minmax(0, 1fr))",
              },
              gap: 3,
              mb: 3,
            }}
          >
            <InformationCard
              title="Key Points"
              icon={ListChecks}
              items={result.key_points}
            />

            <InformationCard
              title="Named Entities"
              icon={Users}
              items={result.entities}
              color="#4F46E5"
            />

            <InformationCard
              title="Important Dates"
              icon={CalendarDays}
              items={result.dates}
            />

            <InformationCard
              title="Financial Details"
              icon={IndianRupee}
              items={result.financial_details}
              color="#15803D"
            />

            <InformationCard
              title="Obligations"
              icon={ClipboardList}
              items={result.obligations}
            />

            <InformationCard
              title="Potential Risks"
              icon={ShieldAlert}
              items={result.risks}
              color="#DC2626"
            />
          </Box>

          {/* Extracted Fields */}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 3 }}
              >
                <Database size={23} color="#1D4ED8" />

                <Typography variant="h6">
                  Structured Information
                </Typography>

                <Chip
                  label={`${fields.length} fields`}
                  size="small"
                  color="primary"
                />
              </Stack>

              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F5F5F4" }}>
                      <TableCell>Field Name</TableCell>
                      <TableCell>Extracted Value</TableCell>
                      <TableCell>Source Reference</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={index} hover>
                        <TableCell>
                          <Typography fontWeight={600}>
                            {formatValue(field.field || field.name)}
                          </Typography>
                        </TableCell>

                        <TableCell
                          sx={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                          }}
                        >
                          {formatValue(field.value)}
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={formatValue(field.source)}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        </TableCell>
                      </TableRow>
                    ))}

                    {!fields.length && (
                      <TableRow>
                        <TableCell colSpan={3} align="center">
                          No structured fields available.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          <Alert severity="info">
            AI-generated information should be verified against
            the original document before making important decisions.
          </Alert>
        </Box>
      )}
    </Box>
  );
}
