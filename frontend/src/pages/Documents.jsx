
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  Button,
  Stack,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TablePagination,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Tooltip,
} from "@mui/material";

import {
  FileText,
  Search,
  Eye,
  Trash2,
  RefreshCw,
  UploadCloud,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Documents() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [format, setFormat] = useState("all");

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [selected, setSelected] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDocuments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/documents/");
      setDocuments(response.data);
    } catch {
      setError("Unable to load documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const viewDocument = async (id) => {
    setViewOpen(true);
    setViewLoading(true);
    setSelected(null);
    setViewError("");

    try {
      const response = await api.get(`/documents/${id}`);
      setSelected(response.data);
    } catch {
      setViewError("Unable to retrieve document details.");
    } finally {
      setViewLoading(false);
    }
  };

  const deleteDocument = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/documents/${deleteTarget.id}`);

      setSuccess("Document deleted successfully.");
      setDeleteTarget(null);
      setPage(0);

      await fetchDocuments();
    } catch {
      setError("Unable to delete document.");
    } finally {
      setDeleting(false);
    }
  };

  const formats = [
    ...new Set(documents.map((doc) => doc.file_type)),
  ].filter(Boolean);

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.filename
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFormat =
      format === "all" || doc.file_type === format;

    return matchesSearch && matchesFormat;
  });

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems="center"
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h4">
            Document Library
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Browse, search and manage your processed documents.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={17} />}
            onClick={fetchDocuments}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<UploadCloud size={18} />}
            onClick={() => navigate("/upload")}
          >
            Upload Document
          </Button>
        </Stack>
      </Stack>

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

      <Card>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ p: 3 }}
        >
          <TextField
            placeholder="Search documents..."
            size="small"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <Search
                    size={18}
                    color="#57534E"
                    style={{ marginRight: 10 }}
                  />
                ),
              },
            }}
            sx={{ flex: 1 }}
          />

          <TextField
            select
            size="small"
            label="File Format"
            value={format}
            onChange={(event) => {
              setFormat(event.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 170 }}
          >
            <MenuItem value="all">All Formats</MenuItem>

            {formats.map((type) => (
              <MenuItem key={type} value={type}>
                {type.toUpperCase()}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {loading ? (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "#F5F5F4" }}>
                    <TableCell>Document Name</TableCell>
                    <TableCell>Format</TableCell>
                    <TableCell>Classification</TableCell>
                    <TableCell>Size</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Uploaded</TableCell>
                    <TableCell align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredDocuments
                    .slice(
                      page * rowsPerPage,
                      page * rowsPerPage + rowsPerPage
                    )
                    .map((doc) => (
                      <TableRow key={doc.id} hover>
                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                          >
                            <FileText
                              size={22}
                              color="#1D4ED8"
                              style={{ flexShrink: 0 }}
                            />

                            <Typography
                              variant="body2"
                              fontWeight={600}
                              sx={{
                                maxWidth: 260,
                                overflowWrap: "anywhere",
                              }}
                            >
                              {doc.filename}
                            </Typography>
                          </Stack>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={doc.file_type?.toUpperCase()}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          {doc.document_type || "Unknown"}
                        </TableCell>

                        <TableCell>
                          {((doc.file_size || 0) / 1024).toFixed(1)} KB
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={doc.status}
                            size="small"
                            color={
                              doc.status === "processed"
                                ? "success"
                                : "default"
                            }
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          {doc.uploaded_at?.slice(0, 10)}
                        </TableCell>

                        <TableCell>
                          <Stack
                            direction="row"
                            justifyContent="center"
                          >
                            <Tooltip title="View Document">
                              <IconButton
                                color="primary"
                                onClick={() => viewDocument(doc.id)}
                              >
                                <Eye size={19} />
                              </IconButton>
                            </Tooltip>

                            <Tooltip title="Delete Document">
                              <IconButton
                                color="error"
                                onClick={() => setDeleteTarget(doc)}
                              >
                                <Trash2 size={18} />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}

                  {!filteredDocuments.length && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No matching documents found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={filteredDocuments.length}
              page={page}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
              onPageChange={(_, newPage) =>
                setPage(newPage)
              }
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
            />
          </>
        )}
      </Card>

      {/* View Document */}

      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Document Details</DialogTitle>

        <DialogContent dividers>
          {viewLoading ? (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <CircularProgress />
            </Box>
          ) : viewError ? (
            <Alert severity="error">{viewError}</Alert>
          ) : selected ? (
            <Box>
              <Typography variant="h6">
                {selected.filename}
              </Typography>

              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {selected.document_type || "Document"}
              </Typography>

              <Typography
                variant="subtitle1"
                fontWeight={600}
                sx={{ mb: 2 }}
              >
                Extracted Document Content
              </Typography>

              {Array.isArray(selected.sections) &&
              selected.sections.length > 0 ? (
                selected.sections.map((section, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 2,
                      mb: 2,
                      bgcolor: "#F5F5F4",
                      border: "1px solid #E7E5E4",
                      borderRadius: 2,
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="primary"
                      fontWeight={700}
                    >
                      {section.source || `Section ${index + 1}`}
                    </Typography>

                    <Typography
                      variant="body2"
                      sx={{
                        mt: 1,
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {section.text}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Box
                  component="pre"
                  sx={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    fontSize: 13,
                  }}
                >
                  {JSON.stringify(selected, null, 2)}
                </Box>
              )}
            </Box>
          ) : null}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setViewOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      >
        <DialogTitle>Delete Document?</DialogTitle>

        <DialogContent>
          <Typography>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.filename}</strong>?
            This action cannot be undone.
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            disabled={deleting}
            onClick={() => setDeleteTarget(null)}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={deleteDocument}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
