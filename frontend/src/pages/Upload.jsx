
import { useRef, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  IconButton,
  LinearProgress,
  Alert,
  Chip,
} from "@mui/material";

import {
  UploadCloud,
  FileText,
  X,
  CheckCircle,
  Files,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const allowedFormats = [
  "pdf", "docx", "xlsx",
  "png", "jpg", "jpeg", "webp",
];

export default function Upload() {
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const addFiles = (selectedFiles) => {
    setError("");
    setSuccess("");

    const incoming = Array.from(selectedFiles);
    const valid = incoming.filter((file) =>
      allowedFormats.includes(
        file.name.split(".").pop().toLowerCase()
      )
    );

    if (valid.length !== incoming.length) {
      setError("Some files have unsupported formats.");
    }

    setFiles((previous) => [
      ...previous,
      ...valid.map((file) => ({
        file,
        status: "Pending",
        progress: 0,
      })),
    ]);
  };

  const updateFile = (index, changes) => {
    setFiles((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, ...changes } : item
      )
    );
  };

  const removeFile = (index) => {
    setFiles((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const uploadFiles = async () => {
    setUploading(true);
    setError("");
    setSuccess("");

    let completed = 0;
    let failed = 0;

    for (let i = 0; i < files.length; i++) {
      if (files[i].status === "Completed") continue;

      const formData = new FormData();
      formData.append("file", files[i].file);

      updateFile(i, {
        status: "Uploading",
        progress: 0,
      });

      try {
        await api.post("/documents/upload", formData, {
          onUploadProgress: (event) => {
            const progress = event.total
              ? Math.round(
                  (event.loaded / event.total) * 100
                )
              : 0;

            updateFile(i, {
              progress,
              status:
                progress === 100
                  ? "Processing"
                  : "Uploading",
            });
          },
        });

        updateFile(i, {
          status: "Completed",
          progress: 100,
        });

        completed++;
      } catch {
        updateFile(i, {
          status: "Failed",
          progress: 0,
        });

        failed++;
      }
    }

    if (completed > 0) {
      setSuccess(
        `${completed} document(s) uploaded successfully.`
      );
    }

    if (failed > 0) {
      setError(
        `${failed} document(s) failed. You can retry.`
      );
    }

    setUploading(false);
  };

  return (
    <Box>
      <Typography variant="h4">
        Upload Documents
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 4 }}>
        Upload documents for AI-powered extraction and analysis.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box
            onDragOver={(event) => {
              event.preventDefault();
              if (!uploading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);

              if (!uploading) {
                addFiles(event.dataTransfer.files);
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
              py: 7,
              px: 2,
            }}
          >
            <UploadCloud size={52} color="#1D4ED8" />

            <Typography variant="h6" sx={{ mt: 2 }}>
              Drag and drop your documents here
            </Typography>

            <Typography
              color="text.secondary"
              sx={{ mt: 1, mb: 3 }}
            >
              or browse files from your device
            </Typography>

            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg,.webp"
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />

            <Button
              variant="contained"
              disabled={uploading}
              onClick={() => inputRef.current.click()}
            >
              Browse Files
            </Button>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mt: 3 }}
            >
              Supported formats: PDF, DOCX, XLSX, PNG,
              JPG, WEBP
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Selected Documents ({files.length})
            </Typography>

            <Stack spacing={2}>
              {files.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    border: "1px solid #E7E5E4",
                    borderRadius: 2,
                    p: 2,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={2}
                  >
                    <FileText size={28} color="#1D4ED8" />

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        fontWeight={600}
                        sx={{ overflowWrap: "anywhere" }}
                      >
                        {item.file.name}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {(item.file.size / 1024).toFixed(2)} KB
                      </Typography>
                    </Box>

                    <Chip
                      label={item.status}
                      size="small"
                      color={
                        item.status === "Completed"
                          ? "success"
                          : item.status === "Failed"
                          ? "error"
                          : "default"
                      }
                    />

                    {item.status === "Completed" ? (
                      <CheckCircle size={20} color="#15803D" />
                    ) : (
                      <IconButton
                        disabled={uploading}
                        onClick={() => removeFile(index)}
                        aria-label="Remove file"
                      >
                        <X size={19} />
                      </IconButton>
                    )}
                  </Stack>

                  {["Uploading", "Processing"].includes(
                    item.status
                  ) && (
                    <LinearProgress
                      variant={
                        item.status === "Processing"
                          ? "indeterminate"
                          : "determinate"
                      }
                      value={item.progress}
                      sx={{ mt: 2, borderRadius: 3 }}
                    />
                  )}
                </Box>
              ))}
            </Stack>

            <Stack
              direction="row"
              spacing={2}
              sx={{ mt: 3 }}
            >
              <Button
                variant="contained"
                startIcon={<UploadCloud size={19} />}
                disabled={
                  uploading ||
                  files.every(
                    (item) => item.status === "Completed"
                  )
                }
                onClick={uploadFiles}
              >
                {uploading
                  ? "Processing Documents..."
                  : "Upload & Process"}
              </Button>

              <Button
                variant="outlined"
                startIcon={<Files size={18} />}
                onClick={() => navigate("/documents")}
                disabled={uploading}
              >
                Document Library
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
