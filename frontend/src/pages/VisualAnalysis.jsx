
import { useEffect, useRef, useState } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  Alert,
  Chip,
  CircularProgress,
  Divider,
} from "@mui/material";

import {
  ScanEye,
  UploadCloud,
  Image as ImageIcon,
  Sparkles,
  FileText,
  Download,
  Copy,
  X,
  Eye,
} from "lucide-react";

import api from "../api/axios";

function formatLabel(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function ResultValue({ value }) {
  if (
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "")
)  {
    return (
      <Typography color="text.secondary">
        No information identified.
      </Typography>
    );
  }

  if (Array.isArray(value)) {
    return (
      <Stack spacing={1.5}>
        {value.length === 0 && (
          <Typography color="text.secondary">
            No information identified.
          </Typography>
        )}

        {value.map((item, index) => (
          <Box
            key={index}
            sx={{
              p: 2,
              bgcolor: "#FAFAF9",
              border: "1px solid #E7E5E4",
              borderRadius: 2,
            }}
          >
            <ResultValue value={item} />
          </Box>
        ))}
      </Stack>
    );
  }

  if (typeof value === "object") {
    return (
      <Stack spacing={2}>
        {Object.entries(value).map(([key, item]) => (
          <Box key={key}>
            <Typography
              variant="subtitle2"
              color="primary"
              sx={{ mb: 0.5 }}
            >
              {formatLabel(key)}
            </Typography>

            <ResultValue value={item} />
          </Box>
        ))}
      </Stack>
    );
  }

  return (
    <Typography
      variant="body2"
      sx={{
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        lineHeight: 1.8,
      }}
    >
      {String(value)}
    </Typography>
  );
}

export default function VisualAnalysis() {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  const selectFile = (selectedFile) => {
    if (!selectedFile || loading) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/png",
      "image/jpeg",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload a PNG or JPG image.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    setFile(selectedFile);
    setResult(null);
  };

  const removeFile = () => {
    setFile(null);
    setResult(null);
    setError("");
    setSuccess("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const analyzeImage = async () => {
    if (!file || loading) return;

    setLoading(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post(
        "/analysis/visual",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResult(response.data);
      setSuccess("Visual analysis completed successfully.");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Visual analysis failed. Please try again."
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
    link.download = "visual_analysis.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(result, null, 2)
      );

      setSuccess("Analysis copied to clipboard.");
    } catch {
      setError("Unable to copy analysis.");
    }
  };

  const analysis = result?.visual_analysis;

  const additionalFields =
    analysis && typeof analysis === "object"
      ? Object.entries(analysis).filter(
          ([key]) =>
            !["visual_type", "summary", "visible_text"].includes(key)
        )
      : [];

  return (
    <Box>
      <Typography variant="h4">
        Visual Analysis
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1, mb: 4 }}
      >
        Understand images, scanned documents, charts and
        visual information using multimodal Gemini AI.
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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(0, 1fr) minmax(0, 1fr)",
          },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Image Upload */}

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{ mb: 3 }}
            >
              <UploadCloud size={25} color="#1D4ED8" />

              <Typography variant="h6">
                Upload Image
              </Typography>
            </Stack>

            <input
              ref={inputRef}
              type="file"
              accept=".png,.jpg,.jpeg"
              hidden
              onChange={(event) => {
                selectFile(event.target.files?.[0]);
                event.target.value = "";
              }}
            />

            <Box
              onDragOver={(event) => {
                event.preventDefault();
                if (!loading) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);

                if (!loading) {
                  selectFile(event.dataTransfer.files?.[0]);
                }
              }}
              sx={{
                border: "2px dashed",
                borderColor: dragging
                  ? "#1D4ED8"
                  : "#D6D3D1",
                bgcolor: dragging
                  ? "#EFF6FF"
                  : "#FAFAF9",
                borderRadius: 3,
                textAlign: "center",
                py: 6,
                px: 2,
              }}
            >
              <ImageIcon size={48} color="#1D4ED8" />

              <Typography variant="h6" sx={{ mt: 2 }}>
                Drag and drop your image
              </Typography>

              <Typography
                color="text.secondary"
                variant="body2"
                sx={{ mt: 1, mb: 3 }}
              >
                PNG, JPG or JPEG — Maximum 10 MB
              </Typography>

              <Button
                variant="outlined"
                disabled={loading}
                onClick={() => inputRef.current?.click()}
              >
                Browse Files
              </Button>
            </Box>

            {file && (
              <Box
                sx={{
                  mt: 3,
                  p: 2,
                  border: "1px solid #E7E5E4",
                  borderRadius: 2,
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{ minWidth: 0 }}
                  >
                    <ImageIcon size={24} color="#1D4ED8" />

                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        fontWeight={600}
                        variant="body2"
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {file.name}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {(file.size / 1024).toFixed(2)} KB
                      </Typography>
                    </Box>
                  </Stack>

                  <Button
                    color="error"
                    disabled={loading}
                    onClick={removeFile}
                    aria-label="Remove image"
                  >
                    <X size={20} />
                  </Button>
                </Stack>
              </Box>
            )}

            <Button
              fullWidth
              variant="contained"
              color="secondary"
              disabled={!file || loading}
              startIcon={
                loading ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <Sparkles size={20} />
                )
              }
              onClick={analyzeImage}
              sx={{ mt: 3, py: 1.5 }}
            >
              {loading ? "Analyzing Image..." : "Analyze Image"}
            </Button>
          </CardContent>
        </Card>

        {/* Image Preview */}

        <Card>
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              sx={{ mb: 3 }}
            >
              <Eye size={24} color="#1D4ED8" />

              <Typography variant="h6">
                Image Preview
              </Typography>
            </Stack>

            {preview ? (
              <Box
                sx={{
                  bgcolor: "#F5F5F4",
                  borderRadius: 2,
                  p: 2,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Box
                  component="img"
                  src={preview}
                  alt="Uploaded image preview"
                  sx={{
                    maxWidth: "100%",
                    maxHeight: 450,
                    objectFit: "contain",
                    borderRadius: 1,
                  }}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  minHeight: 280,
                  bgcolor: "#FAFAF9",
                  borderRadius: 2,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ImageIcon size={55} color="#D6D3D1" />

                <Typography
                  color="text.secondary"
                  sx={{ mt: 2 }}
                >
                  Image preview will appear here
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* Loading State */}

      {loading && (
        <Card sx={{ mt: 3, textAlign: "center", py: 7 }}>
          <CircularProgress color="secondary" />

          <Typography variant="h6" sx={{ mt: 3 }}>
            Understanding visual content...
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Gemini AI is extracting text and visual insights.
          </Typography>
        </Card>
      )}

      {/* Empty State */}

      {!result && !loading && (
        <Card sx={{ mt: 3, textAlign: "center", py: 7 }}>
          <ScanEye size={55} color="#A5B4FC" />

          <Typography variant="h6" sx={{ mt: 2 }}>
            Discover insights from visual content
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Upload an image and start AI-powered analysis.
          </Typography>
        </Card>
      )}

      {/* Analysis Results */}

      {result && !loading && (
        <Box sx={{ mt: 4 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Typography variant="h5">
              Visual Analysis Results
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

          {analysis && typeof analysis === "object" ? (
            <>
              {/* AI Summary */}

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
                    <Sparkles size={25} color="#4F46E5" />

                    <Typography variant="h6">
                      AI Visual Summary
                    </Typography>
                  </Stack>

                  <Chip
                    label={analysis.visual_type || "Image"}
                    color="primary"
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />

                  <ResultValue value={analysis.summary} />
                </CardContent>
              </Card>

              {/* Extracted Text */}

              <Card sx={{ mb: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    spacing={1.5}
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <FileText size={24} color="#1D4ED8" />

                    <Typography variant="h6">
                      Extracted Text
                    </Typography>
                  </Stack>

                  <Divider sx={{ mb: 2 }} />

                  <Box
                    sx={{
                      p: 3,
                      bgcolor: "#FAFAF9",
                      border: "1px solid #E7E5E4",
                      borderRadius: 2,
                      maxHeight: 450,
                      overflowY: "auto",
                    }}
                  >
                    <ResultValue value={analysis.visible_text} />
                  </Box>
                </CardContent>
              </Card>

              {/* Additional Visual Insights */}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    lg: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 3,
                }}
              >
                {additionalFields.map(([key, value]) => (
                  <Card key={key}>
                    <CardContent sx={{ p: 3 }}>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        sx={{ mb: 2 }}
                      >
                        <ScanEye size={23} color="#4F46E5" />

                        <Typography variant="h6">
                          {formatLabel(key)}
                        </Typography>
                      </Stack>

                      <ResultValue value={value} />
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </>
          ) : (
            <Card>
              <CardContent>
                <ResultValue value={result} />
              </CardContent>
            </Card>
          )}

          <Alert severity="info" sx={{ mt: 3 }}>
            AI-generated visual interpretations may contain
            errors. Verify important information against the
            original image.
          </Alert>
        </Box>
      )}
    </Box>
  );
}
