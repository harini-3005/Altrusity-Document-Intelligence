
import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Stack,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  CircularProgress,
  Alert,
} from "@mui/material";

import {
  FileText,
  CheckCircle,
  Layers,
  HardDrive,
  UploadCloud,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const COLORS = [
  "#1D4ED8",
  "#4F46E5",
  "#60A5FA",
  "#A5B4FC",
  "#94A3B8",
];

export default function Dashboard() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocuments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/documents/");
      setDocuments(response.data);
    } catch {
      setError(
        "Unable to connect to the backend. Ensure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const processed = documents.filter(
    (doc) => doc.status === "processed"
  ).length;

  const totalSize = documents.reduce(
    (sum, doc) => sum + (doc.file_size || 0),
    0
  );

  const fileTypes = documents.reduce((acc, doc) => {
    const type = (doc.file_type || "Unknown").toUpperCase();
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const typeData = Object.entries(fileTypes).map(
    ([name, value]) => ({ name, value })
  );

  const activity = documents.reduce((acc, doc) => {
    const date = doc.uploaded_at?.slice(0, 10) || "Unknown";
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const activityData = Object.entries(activity)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({
      date,
      documents: count,
    }));

  const stats = [
    {
      title: "Total Documents",
      value: documents.length,
      icon: FileText,
      color: "#1D4ED8",
      bg: "#EFF6FF",
    },
    {
      title: "Processed",
      value: processed,
      icon: CheckCircle,
      color: "#15803D",
      bg: "#F0FDF4",
    },
    {
      title: "File Types",
      value: Object.keys(fileTypes).length,
      icon: Layers,
      color: "#4F46E5",
      bg: "#EEF2FF",
    },
    {
      title: "Total Storage",
      value: `${(totalSize / 1024 / 1024).toFixed(2)} MB`,
      icon: HardDrive,
      color: "#D97706",
      bg: "#FFFBEB",
    },
  ];

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>
          Loading workspace...
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="h4">
            Document Overview
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Manage, analyze and understand your documents.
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
            startIcon={<UploadCloud size={19} />}
            onClick={() => navigate("/upload")}
          >
            Upload Document
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title}>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {stat.title}
                  </Typography>

                  <Box
                    sx={{
                      bgcolor: stat.bg,
                      color: stat.color,
                      p: 1.2,
                      borderRadius: 2,
                      display: "flex",
                    }}
                  >
                    <Icon size={21} />
                  </Box>
                </Box>

                <Typography
                  variant="h4"
                  fontWeight={700}
                  sx={{ mt: 2 }}
                >
                  {error ? "—" : stat.value}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Charts */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "2fr 1fr",
          },
          gap: 3,
          mb: 3,
        }}
      >
        <Card>
          <CardContent>
            <Typography variant="h6">
              Document Activity
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 3 }}
            >
              Uploaded documents by date
            </Typography>

            {activityData.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={activityData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E7E5E4"
                  />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="documents"
                    fill="#1D4ED8"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Typography color="text.secondary">
                No document activity available.
              </Typography>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6">
              File Distribution
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Documents by file format
            </Typography>

            {typeData.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={typeData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {typeData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Typography color="text.secondary" sx={{ mt: 3 }}>
                No documents available.
              </Typography>
            )}
          </CardContent>
        </Card>
      </Box>

      {/* AI Assistant */}

      <Card
        sx={{
          mb: 3,
          bgcolor: "#EEF2FF",
          borderColor: "#C7D2FE",
        }}
      >
        <CardContent>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Sparkles size={32} color="#4F46E5" />

              <Box>
                <Typography variant="h6" color="secondary">
                  AI-Powered Document Intelligence
                </Typography>

                <Typography color="text.secondary" variant="body2">
                  Ask questions, extract insights and compare documents
                  using Gemini AI.
                </Typography>
              </Box>
            </Stack>

            <Button
              variant="contained"
              color="secondary"
              endIcon={<ArrowRight size={17} />}
              onClick={() => navigate("/assistant")}
            >
              Open AI Assistant
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Recent Documents */}

      <Card>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 2 }}
          >
            <Typography variant="h6">
              Recent Documents
            </Typography>

            <Button
              endIcon={<ArrowRight size={16} />}
              onClick={() => navigate("/documents")}
            >
              View All
            </Button>
          </Stack>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "#F5F5F4" }}>
                  <TableCell>Document Name</TableCell>
                  <TableCell>Format</TableCell>
                  <TableCell>Classification</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Uploaded</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {[...documents]
                  .sort((a, b) => b.id - a.id)
                  .slice(0, 5)
                  .map((doc) => (
                    <TableRow key={doc.id} hover>
                      <TableCell>
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                        >
                          <FileText size={18} color="#1D4ED8" />
                          <Typography variant="body2">
                            {doc.filename}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        {doc.file_type?.toUpperCase()}
                      </TableCell>

                      <TableCell>
                        {doc.document_type || "Unknown"}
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
                    </TableRow>
                  ))}

                {!documents.length && (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No documents available.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}
