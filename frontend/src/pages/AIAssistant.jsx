
import { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  Card,
  Button,
  Stack,
  TextField,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  Avatar,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

import {
  Sparkles,
  Send,
  FileText,
  User,
  Bot,
  Trash2,
  ChevronDown,
  Database,
  BookOpen,
} from "lucide-react";

import api from "../api/axios";

const suggestions = [
  "Summarize the selected documents.",
  "What are the key requirements?",
  "Extract important dates and information.",
  "What are the potential risks?",
];

export default function AIAssistant() {
  const [documents, setDocuments] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [error, setError] = useState("");
  const [stage, setStage] = useState("");

  const bottomRef = useRef(null);
  const indexedIds = useRef(new Set());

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

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [messages, loading, stage]);

  const toggleDocument = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const askQuestion = async (text = question) => {
    const query = text.trim();

    if (!query || loading) return;

    if (!selectedIds.length) {
      setError("Please select at least one document.");
      return;
    }

    setError("");
    setQuestion("");
    setLoading(true);

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: query,
      },
    ]);

    try {
      // Index selected documents before retrieval
      setStage("Preparing document knowledge base...");

      for (const id of selectedIds) {
        if (!indexedIds.current.has(id)) {
          await api.post(`/intelligence/index/${id}`);
          indexedIds.current.add(id);
        }
      }

      setStage("Searching relevant document sections...");

      const response = await api.post(
        "/intelligence/ask",
        {
          question: query,
          document_ids: selectedIds,
        }
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.answer,
          answerFound: response.data.answer_found,
          citations: response.data.citations || [],
        },
      ]);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to generate an answer. Please try again."
      );

      setQuestion(query);
    } finally {
      setLoading(false);
      setStage("");
    }
  };

  return (
    <Box>
      <Typography variant="h4">
        AI Document Assistant
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1, mb: 3 }}
      >
        Ask questions and discover insights from your documents
        with source-backed AI answers.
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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "280px minmax(0, 1fr)",
          },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        {/* Document Selection */}

        <Card sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <Database size={20} color="#1D4ED8" />

            <Typography variant="h6">
              Knowledge Base
            </Typography>
          </Stack>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1, mb: 2 }}
          >
            Select documents for the AI to reference.
          </Typography>

          <Chip
            label={`${selectedIds.length} selected`}
            color="primary"
            size="small"
            sx={{ mb: 2 }}
          />

          <Divider sx={{ mb: 2 }} />

          {loadingDocs ? (
            <CircularProgress size={24} />
          ) : (
            <>
              <FormControlLabel
                label="Select all"
                control={
                  <Checkbox
                    disabled={loading || !documents.length}
                    checked={
                      documents.length > 0 &&
                      selectedIds.length === documents.length
                    }
                    indeterminate={
                      selectedIds.length > 0 &&
                      selectedIds.length < documents.length
                    }
                    onChange={(event) =>
                      setSelectedIds(
                        event.target.checked
                          ? documents.map((doc) => doc.id)
                          : []
                      )
                    }
                  />
                }
              />

              <Stack spacing={1} sx={{ mt: 1 }}>
                {documents.map((doc) => (
                  <Box
                    key={doc.id}
                    sx={{
                      border: "1px solid",
                      borderColor: selectedIds.includes(doc.id)
                        ? "#1D4ED8"
                        : "#E7E5E4",
                      bgcolor: selectedIds.includes(doc.id)
                        ? "#EFF6FF"
                        : "#FFFFFF",
                      borderRadius: 2,
                      p: 0.5,
                    }}
                  >
                    <FormControlLabel
                      sx={{ m: 0, width: "100%" }}
                      control={
                        <Checkbox
                          size="small"
                          disabled={loading}
                          checked={selectedIds.includes(doc.id)}
                          onChange={() => toggleDocument(doc.id)}
                        />
                      }
                      label={
                        <Box sx={{ py: 1, pr: 1 }}>
                          <Typography
                            variant="body2"
                            fontWeight={500}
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
                        </Box>
                      }
                    />
                  </Box>
                ))}

                {!documents.length && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Upload a document to get started.
                  </Typography>
                )}
              </Stack>
            </>
          )}
        </Card>

        {/* Chat Workspace */}

        <Card
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "calc(100vh - 210px)",
            minHeight: 520,
          }}
        >
          {/* Chat Header */}

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ p: 2.5 }}
          >
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
            >
              <Avatar
                sx={{
                  bgcolor: "#EEF2FF",
                  color: "#4F46E5",
                }}
              >
                <Sparkles size={22} />
              </Avatar>

              <Box>
                <Typography fontWeight={700}>
                  Altrusity AI
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Gemini-powered document assistant
                </Typography>
              </Box>
            </Stack>

            <Button
              color="inherit"
              size="small"
              disabled={loading || !messages.length}
              startIcon={<Trash2 size={16} />}
              onClick={() => {
                setMessages([]);
                setError("");
              }}
            >
              Clear Chat
            </Button>
          </Stack>

          <Divider />

          {/* Chat Messages */}

          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              p: 3,
              bgcolor: "#FAFAF9",
            }}
          >
            {!messages.length && (
              <Box
                sx={{
                  textAlign: "center",
                  maxWidth: 600,
                  mx: "auto",
                  py: 5,
                }}
              >
                <Sparkles size={48} color="#4F46E5" />

                <Typography variant="h5" sx={{ mt: 2 }}>
                  How can I help you today?
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{ mt: 1, mb: 4 }}
                >
                  Select your documents and ask a question
                  to uncover meaningful insights.
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "1fr 1fr",
                    },
                    gap: 1.5,
                  }}
                >
                  {suggestions.map((item) => (
                    <Button
                      key={item}
                      variant="outlined"
                      onClick={() => setQuestion(item)}
                      sx={{
                        bgcolor: "#FFFFFF",
                        borderColor: "#E7E5E4",
                        color: "#57534E",
                        textAlign: "left",
                        justifyContent: "flex-start",
                      }}
                    >
                      {item}
                    </Button>
                  ))}
                </Box>
              </Box>
            )}

            <Stack spacing={3}>
              {messages.map((message, index) => {
                const isUser = message.role === "user";

                return (
                  <Stack
                    key={index}
                    direction={isUser ? "row-reverse" : "row"}
                    spacing={1.5}
                    alignItems="flex-start"
                  >
                    <Avatar
                      sx={{
                        width: 35,
                        height: 35,
                        bgcolor: isUser
                          ? "#1D4ED8"
                          : "#EEF2FF",
                        color: isUser
                          ? "#FFFFFF"
                          : "#4F46E5",
                      }}
                    >
                      {isUser ? (
                        <User size={19} />
                      ) : (
                        <Bot size={21} />
                      )}
                    </Avatar>

                    <Box
                      sx={{
                        maxWidth: "88%",
                        minWidth: 0,
                        p: 2,
                        borderRadius: 3,
                        bgcolor: isUser
                          ? "#1D4ED8"
                          : "#FFFFFF",
                        color: isUser
                          ? "#FFFFFF"
                          : "#1C1917",
                        border: isUser
                          ? "none"
                          : "1px solid #E7E5E4",
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        sx={{
                          display: "block",
                          mb: 1,
                          color: isUser
                            ? "#DBEAFE"
                            : "#4F46E5",
                        }}
                      >
                        {isUser ? "You" : "Altrusity AI"}
                      </Typography>

                      {!isUser &&
                        message.answerFound === false && (
                          <Alert severity="warning" sx={{ mb: 2 }}>
                            Answer not found in the selected
                            documents.
                          </Alert>
                        )}

                      <Typography
                        variant="body2"
                        sx={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          lineHeight: 1.9,
                        }}
                      >
                        {message.content}
                      </Typography>

                      {/* Source Citations */}

                      {message.citations?.length > 0 && (
                        <Box sx={{ mt: 3 }}>
                          <Divider sx={{ mb: 2 }} />

                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{ mb: 1.5 }}
                          >
                            <BookOpen
                              size={17}
                              color="#4F46E5"
                            />

                            <Typography
                              variant="subtitle2"
                              color="secondary"
                            >
                              Sources ({message.citations.length})
                            </Typography>
                          </Stack>

                          {message.citations.map((citation, i) => (
                            <Accordion
                              key={i}
                              disableGutters
                              elevation={0}
                              sx={{
                                border: "1px solid #E7E5E4",
                                borderRadius: 2,
                                mb: 1,
                                "&:before": {
                                  display: "none",
                                },
                              }}
                            >
                              <AccordionSummary
                                expandIcon={<ChevronDown size={18} />}
                              >
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                >
                                  <FileText
                                    size={18}
                                    color="#1D4ED8"
                                    style={{ flexShrink: 0 }}
                                  />

                                  <Box sx={{ minWidth: 0 }}>
                                    <Typography
                                      variant="body2"
                                      fontWeight={600}
                                      sx={{
                                        overflowWrap: "anywhere",
                                      }}
                                    >
                                      {citation.filename}
                                    </Typography>

                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {citation.source}
                                    </Typography>
                                  </Box>
                                </Stack>
                              </AccordionSummary>

                              <AccordionDetails>
                                <Box
                                  sx={{
                                    bgcolor: "#F5F5F4",
                                    borderLeft: "3px solid #4F46E5",
                                    p: 2,
                                    borderRadius: 1,
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      whiteSpace: "pre-wrap",
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {citation.quote}
                                  </Typography>
                                </Box>

                                {typeof citation.similarity ===
                                  "number" && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: "block", mt: 1 }}
                                  >
                                    Retrieval similarity:{" "}
                                    {citation.similarity.toFixed(4)}
                                  </Typography>
                                )}
                              </AccordionDetails>
                            </Accordion>
                          ))}
                        </Box>
                      )}
                    </Box>
                  </Stack>
                );
              })}

              {loading && (
                <Stack
                  direction="row"
                  spacing={2}
                  alignItems="center"
                >
                  <Avatar
                    sx={{
                      bgcolor: "#EEF2FF",
                      color: "#4F46E5",
                    }}
                  >
                    <Bot size={21} />
                  </Avatar>

                  <CircularProgress
                    size={20}
                    color="secondary"
                  />

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {stage}
                  </Typography>
                </Stack>
              )}
            </Stack>

            <div ref={bottomRef} />
          </Box>

          <Divider />

          {/* Question Input */}

          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              askQuestion();
            }}
            sx={{ p: 2 }}
          >
            <Stack direction="row" spacing={1.5}>
              <TextField
                fullWidth
                multiline
                maxRows={4}
                size="small"
                placeholder="Ask anything about your documents..."
                value={question}
                disabled={loading}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    askQuestion();
                  }
                }}
              />

              <Button
                type="submit"
                variant="contained"
                color="secondary"
                disabled={loading || !question.trim()}
                sx={{ minWidth: 56 }}
                aria-label="Send question"
              >
                <Send size={21} />
              </Button>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: "block",
                textAlign: "center",
                mt: 1,
              }}
            >
              AI-generated answers may contain errors.
              Verify important information using the sources.
            </Typography>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}
