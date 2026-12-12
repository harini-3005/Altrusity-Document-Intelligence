
import { useEffect, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  Checkbox,
  FormControlLabel,
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

import {
  GitCompare,
  FileText,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Download,
  Sparkles,
  ListChecks,
  Lightbulb,
} from "lucide-react";

import api from "../api/axios";

function SeverityChip({ severity }) {
  const level = String(severity || "Unknown").toLowerCase();

  return (
    <Chip
      label={severity || "Unknown"}
      size="small"
      color={
        level === "high" || level === "critical"
          ? "error"
          : level === "medium"
          ? "warning"
          : level === "low"
          ? "success"
          : "default"
      }
      variant="outlined"
    />
  );
}

function EvidencePanel({ evidence = [], verified }) {
  return (
    <Accordion
      disableGutters
      elevation={0}
      sx={{
        border: "1px solid #E7E5E4",
        borderRadius: 2,
        mt: 1.5,
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ChevronDown size={18} />}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
        >
          <Typography variant="body2" fontWeight={600}>
            Source Evidence ({evidence.length})
          </Typography>

          <Chip
            size="small"
            label={
              verified
                ? "Evidence Verified"
                : "Not Verified"
            }
            color={verified ? "success" : "warning"}
            variant="outlined"
          />
        </Stack>
      </AccordionSummary>

      <AccordionDetails>
        <Stack spacing={2}>
          {evidence.map((item, index) => (
            <Box
              key={index}
              sx={{
                p: 2,
                bgcolor: "#F5F5F4",
                borderLeft: "3px solid #4F46E5",
                borderRadius: 1,
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
              >
                <FileText size={17} color="#1D4ED8" />

                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ overflowWrap: "anywhere" }}
                >
                  {item.filename}
                </Typography>
              </Stack>

              <Typography
                variant="caption"
                color="primary"
              >
                {item.source}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  mt: 1,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                “{item.quote}”
              </Typography>
            </Box>
          ))}

          {!evidence.length && (
            <Typography color="text.secondary">
              No source evidence available.
            </Typography>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

function ListCard({ title, icon: Icon, items = [], color }) {
  return (
    <Card>
      <CardContent>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Icon size={23} color={color} />

          <Typography variant="h6">
            {title}
          </Typography>
        </Stack>

        <Stack spacing={1.5}>
          {items.map((item, index) => (
            <Box
              key={index}
              sx={{
                p: 2,
                bgcolor: "#FAFAF9",
                border: "1px solid #E7E5E4",
                borderRadius: 2,
              }}
            >
              <Typography variant="body2">
                {item}
              </Typography>
            </Box>
          ))}

          {!items.length && (
            <Typography color="text.secondary">
              No information identified.
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function Comparison() {
  const [documents, setDocuments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [result, setResult] = useState(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

  const toggleDocument = (id) => {
    setError("");
    setResult(null);

    if (selectedIds.includes(id)) {
      setSelectedIds((previous) =>
        previous.filter((item) => item !== id)
      );
      return;
    }

    if (selectedIds.length >= 5) {
      setError("You can compare a maximum of 5 documents.");
      return;
    }

    setSelectedIds((previous) => [...previous, id]);
  };

  const compareDocuments = async () => {
    if (selectedIds.length < 2) {
      setError("Select at least two documents.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await api.post(
        "/analysis/compare",
        {
          document_ids: selectedIds,
        }
      );

      setResult(response.data);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Document comparison failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const exportResult = () => {
    if (!result) return;

    const blob = new Blob(
      [JSON.stringify(result, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "document_comparison.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const comparison = result?.comparison;

  const differences = comparison?.differences || [];
  const contradictions = comparison?.contradictions || [];
  const similarities = comparison?.similarities || [];

  const stats = [
    {
      label: "Compared Documents",
      value: result?.total_documents || 0,
      icon: FileText,
      color: "#1D4ED8",
    },
    {
      label: "Differences",
      value: differences.length,
      icon: GitCompare,
      color: "#4F46E5",
    },
    {
      label: "Contradictions",
      value: contradictions.length,
      icon: AlertTriangle,
      color: "#DC2626",
    },
    {
      label: "Similarities",
      value: similarities.length,
      icon: CheckCircle2,
      color: "#15803D",
    },
  ];

  return (
    <Box>
      <Typography variant="h4">
        Document Comparison
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1, mb: 4 }}
      >
        Compare document versions, identify changes and
        detect conflicting information using AI.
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

      {/* Document Selection */}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
          >
            <GitCompare size={25} color="#4F46E5" />

            <Typography variant="h6">
              Select Documents to Compare
            </Typography>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, mb: 2 }}
          >
            Select between 2 and 5 documents. The first
            selected document is used as the baseline.
          </Typography>

          <Chip
            label={`${selectedIds.length} / 5 selected`}
            color="primary"
            size="small"
            sx={{ mb: 3 }}
          />

          {loadingDocs ? (
            <CircularProgress size={25} />
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, minmax(0, 1fr))",
                  xl: "repeat(3, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              {documents.map((doc) => {
                const position = selectedIds.indexOf(doc.id);
                const selected = position !== -1;

                return (
                  <Box
                    key={doc.id}
                    sx={{
                      p: 1.5,
                      border: "1px solid",
                      borderColor: selected
                        ? "#1D4ED8"
                        : "#E7E5E4",
                      bgcolor: selected
                        ? "#EFF6FF"
                        : "#FFFFFF",
                      borderRadius: 2,
                    }}
                  >
                    <FormControlLabel
                      sx={{ m: 0, width: "100%" }}
                      control={
                        <Checkbox
                          checked={selected}
                          disabled={loading}
                          onChange={() =>
                            toggleDocument(doc.id)
                          }
                        />
                      }
                      label={
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{ overflowWrap: "anywhere" }}
                          >
                            {doc.filename}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {doc.file_type?.toUpperCase()}
                          </Typography>

                          {selected && (
                            <Box sx={{ mt: 1 }}>
                              <Chip
                                size="small"
                                color="primary"
                                label={
                                  position === 0
                                    ? "Baseline"
                                    : `Document ${position + 1}`
                                }
                              />
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </Box>
                );
              })}

              {!documents.length && (
                <Typography color="text.secondary">
                  Upload at least two documents first.
                </Typography>
              )}
            </Box>
          )}

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mt: 3 }}
          >
            <Button
              variant="contained"
              color="secondary"
              startIcon={<GitCompare size={19} />}
              disabled={selectedIds.length < 2 || loading}
              onClick={compareDocuments}
            >
              Compare Documents
            </Button>

            <Button
              variant="outlined"
              disabled={loading || !selectedIds.length}
              onClick={() => {
                setSelectedIds([]);
                setResult(null);
                setError("");
              }}
            >
              Clear Selection
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Loading */}

      {loading && (
        <Card sx={{ textAlign: "center", py: 8 }}>
          <CircularProgress color="secondary" />

          <Typography variant="h6" sx={{ mt: 3 }}>
            Comparing your documents...
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Gemini AI is identifying changes,
            contradictions and source evidence.
          </Typography>
        </Card>
      )}

      {/* Empty State */}

      {!comparison && !loading && (
        <Card sx={{ textAlign: "center", py: 7 }}>
          <GitCompare size={55} color="#A5B4FC" />

          <Typography variant="h6" sx={{ mt: 2 }}>
            Discover differences between documents
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Select documents and start an AI-powered comparison.
          </Typography>
        </Card>
      )}

      {/* Results */}

      {comparison && !loading && (
        <Box>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Typography variant="h5">
              Comparison Results
            </Typography>

            <Button
              variant="contained"
              startIcon={<Download size={18} />}
              onClick={exportResult}
            >
              Export JSON
            </Button>
          </Stack>

          {/* Statistics */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(4, minmax(0, 1fr))",
              },
              gap: 2,
              mb: 3,
            }}
          >
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.label}>
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {item.label}
                      </Typography>

                      <Icon size={23} color={item.color} />
                    </Stack>

                    <Typography
                      variant="h4"
                      sx={{ mt: 2, fontWeight: 700 }}
                    >
                      {item.value}
                    </Typography>
                  </CardContent>
                </Card>
              );
            })}
          </Box>

          {/* Executive Summary */}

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

                <Typography variant="h6">
                  Executive Summary
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography fontWeight={600}>
                  Overall Risk Level:
                </Typography>

                <SeverityChip
                  severity={comparison.risk_level}
                />
              </Stack>

              <Typography sx={{ lineHeight: 1.9 }}>
                {comparison.executive_summary}
              </Typography>
            </CardContent>
          </Card>

          {/* Differences */}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 3 }}
              >
                <GitCompare size={23} color="#1D4ED8" />

                <Typography variant="h6">
                  Identified Differences
                </Typography>

                <Chip
                  label={differences.length}
                  size="small"
                  color="primary"
                />
              </Stack>

              <TableContainer>
                <Table sx={{ minWidth: 650 }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F5F5F4" }}>
                      <TableCell>Topic</TableCell>
                      <TableCell>Change</TableCell>
                      <TableCell>Previous Value</TableCell>
                      <TableCell>Updated Value</TableCell>
                      <TableCell>Severity</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {differences.map((item, index) => (
                      <TableRow key={index} hover>
                        <TableCell>
                          <Typography fontWeight={600}>
                            {item.topic}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={item.change_type}
                            color={
                              item.change_type === "Added"
                                ? "success"
                                : item.change_type === "Removed"
                                ? "error"
                                : "primary"
                            }
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          {item.previous_value}
                        </TableCell>

                        <TableCell>
                          <Typography
                            color="primary"
                            fontWeight={600}
                          >
                            {item.updated_value}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <SeverityChip
                            severity={item.severity}
                          />
                        </TableCell>
                      </TableRow>
                    ))}

                    {!differences.length && (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No differences identified.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Detailed Changes */}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3 }}>
                Detailed Change Analysis
              </Typography>

              <Stack spacing={2}>
                {differences.map((item, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 2,
                      border: "1px solid #E7E5E4",
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      spacing={1}
                    >
                      <Typography fontWeight={600}>
                        {item.topic}
                      </Typography>

                      <SeverityChip
                        severity={item.severity}
                      />
                    </Stack>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1 }}
                    >
                      {item.explanation}
                    </Typography>

                    <EvidencePanel
                      evidence={item.evidence}
                      verified={item.evidence_verified}
                    />
                  </Box>
                ))}

                {!differences.length && (
                  <Typography color="text.secondary">
                    No changes to display.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Contradiction Detection */}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ mb: 3 }}
              >
                <ShieldAlert size={25} color="#DC2626" />

                <Typography variant="h6">
                  Contradiction Detection
                </Typography>

                <Chip
                  label={contradictions.length}
                  color={
                    contradictions.length
                      ? "error"
                      : "success"
                  }
                  size="small"
                />
              </Stack>

              {!contradictions.length ? (
                <Alert severity="success">
                  No contradictions were identified by the AI.
                </Alert>
              ) : (
                <Stack spacing={2}>
                  {contradictions.map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        p: 3,
                        bgcolor: "#FFFFFF",
                        border: "1px solid #FECACA",
                        borderLeft: "4px solid #DC2626",
                        borderRadius: 2,
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                      >
                        <Typography
                          fontWeight={700}
                          color="error"
                        >
                          {item.topic}
                        </Typography>

                        <SeverityChip
                          severity={item.severity}
                        />
                      </Stack>

                      <Typography
                        variant="body2"
                        sx={{ mt: 2, lineHeight: 1.8 }}
                      >
                        {item.description}
                      </Typography>

                      <EvidencePanel
                        evidence={item.evidence}
                        verified={item.evidence_verified}
                      />
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>

          {/* Similarities and Missing Information */}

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
            <ListCard
              title="Similarities"
              icon={CheckCircle2}
              items={similarities}
              color="#15803D"
            />

            <ListCard
              title="Missing Information"
              icon={ListChecks}
              items={comparison.missing_information}
              color="#D97706"
            />
          </Box>

          {/* Recommendations */}

          <ListCard
            title="AI Recommendations"
            icon={Lightbulb}
            items={comparison.recommendations}
            color="#4F46E5"
          />

          <Alert severity="info" sx={{ mt: 3 }}>
            AI-generated comparisons may contain errors.
            Verified evidence confirms source quotations,
            not the correctness of every AI interpretation.
          </Alert>
        </Box>
      )}
    </Box>
  );
}
