"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import {
  ArrowRight,
  FileText,
  GitFork,
  Link2,
  Lock,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const EDGE_COLORS = {
  manual: "#1557E8",
  vehicle: "#0F766E",
  reference: "#7C3AED",
  holder: "#2563EB",
  category: "#64748B",
  folder: "#94A3B8",
};

const EDGE_LABELS = {
  manual: "Manual link",
  vehicle: "Same vehicle",
  reference: "Shared ID",
  holder: "Same holder",
  category: "Related topic",
  folder: "Same folder",
};

function computeNodePositions(nodes) {
  const width = 760;
  const height = 440;
  const cx = width / 2;
  const cy = height / 2;
  const count = nodes.length;
  if (count === 0) return { width, height, positions: new Map() };
  if (count === 1) {
    return {
      width,
      height,
      positions: new Map([[nodes[0].id, { x: cx, y: cy }]]),
    };
  }

  const positions = new Map();
  const rx = Math.min(280, 175 + count * 14);
  const ry = Math.min(165, 115 + count * 8);

  nodes.forEach((node, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    positions.set(node.id, {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    });
  });

  return { width, height, positions };
}

export function DocumentRelationshipGraph({
  allowed,
  onUpgrade,
  onOpenDocument,
  onBanner,
}) {
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [edgeFilter, setEdgeFilter] = useState("all");
  const [linkTargetId, setLinkTargetId] = useState("");
  const [linking, setLinking] = useState(false);

  const loadGraph = useCallback(async () => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/documents/relationship-graph");
      const nodes = data.nodes || [];
      setGraph({ nodes, edges: data.edges || [] });
      setSelectedId((prev) =>
        prev && nodes.some((n) => n.id === prev) ? prev : nodes[0]?.id || null
      );
    } catch (err) {
      setError(err.message || "Could not load document relationship graph.");
    } finally {
      setLoading(false);
    }
  }, [allowed]);

  useEffect(() => {
    if (!allowed) return undefined;
    const timer = window.setTimeout(() => {
      loadGraph();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [allowed, loadGraph]);

  const filteredEdges = useMemo(() => {
    if (edgeFilter === "all") return graph.edges;
    return graph.edges.filter((e) => e.kind === edgeFilter);
  }, [graph.edges, edgeFilter]);

  const { width, height, positions } = useMemo(
    () => computeNodePositions(graph.nodes),
    [graph.nodes]
  );

  const selectedNode = useMemo(
    () => graph.nodes.find((n) => n.id === selectedId) || null,
    [graph.nodes, selectedId]
  );

  const connectedEdges = useMemo(() => {
    if (!selectedId) return [];
    return filteredEdges.filter(
      (e) => e.source === selectedId || e.target === selectedId
    );
  }, [filteredEdges, selectedId]);

  const neighborIds = useMemo(() => {
    const ids = new Set();
    for (const e of connectedEdges) {
      ids.add(e.source === selectedId ? e.target : e.source);
    }
    return ids;
  }, [connectedEdges, selectedId]);

  const linkableTargets = useMemo(() => {
    if (!selectedNode) return [];
    const manualLinked = new Set(
      graph.edges
        .filter(
          (e) =>
            e.kind === "manual" &&
            (e.source === selectedNode.id || e.target === selectedNode.id)
        )
        .map((e) => (e.source === selectedNode.id ? e.target : e.source))
    );
    return graph.nodes.filter(
      (n) => n.id !== selectedNode.id && !manualLinked.has(n.id)
    );
  }, [graph.nodes, graph.edges, selectedNode]);

  async function handleAddLink() {
    if (!selectedNode || !linkTargetId) return;
    setLinking(true);
    try {
      await apiFetch(`/api/documents/${selectedNode.id}/links`, {
        method: "POST",
        body: JSON.stringify({ targetDocumentId: linkTargetId }),
      });
      setLinkTargetId("");
      await loadGraph();
      onBanner?.({ type: "success", text: "Documents linked in your graph." });
    } catch (err) {
      onBanner?.({ type: "error", text: err.message });
    } finally {
      setLinking(false);
    }
  }

  async function handleRemoveLink(targetId) {
    if (!selectedNode) return;
    setLinking(true);
    try {
      await apiFetch(`/api/documents/${selectedNode.id}/links/${targetId}`, {
        method: "DELETE",
      });
      await loadGraph();
      onBanner?.({ type: "info", text: "Manual link removed." });
    } catch (err) {
      onBanner?.({ type: "error", text: err.message });
    } finally {
      setLinking(false);
    }
  }

  if (!allowed) {
    return (
      <Paper
        elevation={0}
        sx={{
          border: "1px solid #E7EAF0",
          borderRadius: 3,
          p: { xs: 3, sm: 5 },
          textAlign: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3FF] text-[#1557E8]">
          <Lock className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-[#071A42]">
          Document Relationship Graph
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#747B89]">
          Connect related records automatically—such as Vehicle RC, Insurance,
          Driving Licence, and Passport—and add custom links on the Premium Plan.
        </p>
        <Button
          variant="contained"
          onClick={onUpgrade}
          endIcon={<ArrowRight className="h-4 w-4" />}
          sx={{
            mt: 3,
            textTransform: "none",
            borderRadius: 2.5,
            backgroundColor: "#1557E8",
            boxShadow: "none",
            "&:hover": { backgroundColor: "#0F3A96", boxShadow: "none" },
          }}
        >
          View Premium Plan
        </Button>
      </Paper>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#071A42]">
            Document Relationship Graph
          </h2>
          <p className="mt-0.5 text-sm text-[#747B89]">
            Explore how your saved papers connect by vehicle, holder, folder, or manual links.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TextField
            select
            size="small"
            value={edgeFilter}
            onChange={(e) => setEdgeFilter(e.target.value)}
            sx={{
              minWidth: 160,
              "& .MuiOutlinedInput-root": {
                backgroundColor: "#FFFFFF",
                borderRadius: 2,
                fontSize: "0.8125rem",
              },
            }}
          >
            <MenuItem value="all">All connections</MenuItem>
            <MenuItem value="manual">Manual links</MenuItem>
            <MenuItem value="vehicle">Same vehicle</MenuItem>
            <MenuItem value="holder">Same holder</MenuItem>
            <MenuItem value="reference">Shared ID</MenuItem>
            <MenuItem value="category">Related topic</MenuItem>
            <MenuItem value="folder">Same folder</MenuItem>
          </TextField>
          <Button
            variant="outlined"
            size="small"
            onClick={loadGraph}
            disabled={loading}
            startIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: "#E7EAF0",
              backgroundColor: "#FFFFFF",
              color: "#071A42",
            }}
          >
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #FECACA",
            backgroundColor: "#FEF2F2",
            borderRadius: 2.5,
            p: 2,
            color: "#991B1B",
            fontSize: "0.875rem",
          }}
        >
          {error}
        </Paper>
      )}

      {loading && graph.nodes.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #E7EAF0",
            borderRadius: 3,
            p: 6,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CircularProgress size={20} />
          <span className="text-sm text-[#747B89]">Building relationship graph…</span>
        </Paper>
      ) : graph.nodes.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            border: "1px solid #E7EAF0",
            borderRadius: 3,
            p: 5,
            textAlign: "center",
          }}
        >
          <GitFork className="mx-auto h-7 w-7 text-[#747B89]" strokeWidth={1.5} />
          <p className="mt-3 text-base font-semibold text-[#071A42]">
            No active documents yet
          </p>
          <p className="mt-1 text-sm text-[#747B89]">
            Upload two or more documents to see automatic and manual connections here.
          </p>
        </Paper>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
          {/* Graph Canvas */}
          <Paper
            elevation={0}
            sx={{
              border: "1px solid #E7EAF0",
              borderRadius: 3,
              backgroundColor: "#FFFFFF",
              overflow: "hidden",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7EAF0] bg-[#F8F9FC] px-4 py-2.5 text-xs text-[#747B89]">
              <span>
                {graph.nodes.length} records · {filteredEdges.length} connections
              </span>
              <span>Click any node to inspect or link</span>
            </div>

            <div className="overflow-x-auto p-3">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-auto w-full min-w-[540px]"
                role="img"
                aria-label="Document relationship graph"
              >
                {/* Edges */}
                {filteredEdges.map((edge) => {
                  const p1 = positions.get(edge.source);
                  const p2 = positions.get(edge.target);
                  if (!p1 || !p2) return null;
                  const isHighlighted =
                    selectedId &&
                    (edge.source === selectedId || edge.target === selectedId);
                  const dimmed = selectedId && !isHighlighted;
                  const color = EDGE_COLORS[edge.kind] || "#94A3B8";
                  const mx = (p1.x + p2.x) / 2;
                  const my = (p1.y + p2.y) / 2 - 18;
                  return (
                    <g key={edge.id} opacity={dimmed ? 0.2 : isHighlighted ? 1 : 0.65}>
                      <path
                        d={`M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`}
                        fill="none"
                        stroke={color}
                        strokeWidth={isHighlighted ? 2.5 : 1.5}
                        strokeDasharray={edge.kind === "folder" || edge.kind === "category" ? "4 4" : undefined}
                      />
                    </g>
                  );
                })}

                {/* Nodes */}
                {graph.nodes.map((node) => {
                  const pos = positions.get(node.id);
                  if (!pos) return null;
                  const isSelected = node.id === selectedId;
                  const isNeighbor = neighborIds.has(node.id);
                  const dimmed = Boolean(selectedId && !isSelected && !isNeighbor);
                  const shortTitle =
                    node.title.length > 18
                      ? `${node.title.slice(0, 17)}…`
                      : node.title;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onClick={() => setSelectedId(node.id)}
                      className="cursor-pointer"
                      opacity={dimmed ? 0.45 : 1}
                    >
                      <rect
                        x={-72}
                        y={-26}
                        width={144}
                        height={52}
                        rx={12}
                        fill={isSelected ? "#EEF3FF" : "#FFFFFF"}
                        stroke={
                          isSelected
                            ? "#1557E8"
                            : isNeighbor
                            ? "#60A5FA"
                            : "#CBD5E1"
                        }
                        strokeWidth={isSelected ? 2 : 1.25}
                      />
                      <text
                        x={0}
                        y={-4}
                        textAnchor="middle"
                        fill="#071A42"
                        fontSize="12"
                        fontWeight={isSelected ? "600" : "500"}
                      >
                        {shortTitle}
                      </text>
                      <text
                        x={0}
                        y={14}
                        textAnchor="middle"
                        fill="#747B89"
                        fontSize="10"
                      >
                        {node.docType}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </Paper>

          {/* Inspector Panel */}
          <Paper
            elevation={0}
            sx={{
              border: "1px solid #E7EAF0",
              borderRadius: 3,
              backgroundColor: "#FFFFFF",
              p: 3,
            }}
          >
            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Chip
                      label={selectedNode.docType}
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: "0.75rem",
                        backgroundColor: "#EEF3FF",
                        color: "#1557E8",
                        fontWeight: 500,
                      }}
                    />
                    <h3 className="mt-2 truncate text-base font-semibold text-[#071A42]">
                      {selectedNode.title}
                    </h3>
                    <p className="text-xs text-[#747B89]">
                      Folder: {selectedNode.folderName}
                      {selectedNode.expiryDate ? ` · Expiry: ${selectedNode.expiryDate}` : ""}
                    </p>
                  </div>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => onOpenDocument?.(selectedNode.id)}
                    sx={{
                      textTransform: "none",
                      borderRadius: 2,
                      borderColor: "#E7EAF0",
                      color: "#071A42",
                      flexShrink: 0,
                    }}
                  >
                    Open
                  </Button>
                </div>

                <div className="border-t border-[#E7EAF0] pt-3">
                  <p className="text-xs font-semibold text-[#071A42]">
                    Connected records ({connectedEdges.length})
                  </p>
                  {connectedEdges.length === 0 ? (
                    <p className="mt-2 text-xs text-[#747B89]">
                      No connections match the current filter. Link another record below.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {connectedEdges.map((edge) => {
                        const otherId =
                          edge.source === selectedNode.id ? edge.target : edge.source;
                        const other = graph.nodes.find((n) => n.id === otherId);
                        if (!other) return null;
                        return (
                          <div
                            key={edge.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#E7EAF0] bg-[#F8F9FC] px-3 py-2"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedId(other.id)}
                              className="min-w-0 flex-1 text-left"
                            >
                              <span className="flex items-center gap-1.5 truncate text-xs font-semibold text-[#071A42]">
                                <FileText className="h-3.5 w-3.5 shrink-0 text-[#1557E8]" />
                                {other.title}
                              </span>
                              <span className="mt-0.5 block truncate text-[11px] text-[#747B89]">
                                {EDGE_LABELS[edge.kind] || edge.kind}: {edge.reason}
                              </span>
                            </button>
                            {edge.kind === "manual" && (
                              <button
                                type="button"
                                disabled={linking}
                                onClick={() => handleRemoveLink(other.id)}
                                aria-label={`Unlink ${other.title}`}
                                className="rounded-lg p-1.5 text-[#747B89] hover:bg-red-50 hover:text-red-700"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {linkableTargets.length > 0 && (
                  <div className="border-t border-[#E7EAF0] pt-3">
                    <p className="mb-2 text-xs font-semibold text-[#071A42]">
                      Link another record manually
                    </p>
                    <div className="flex gap-2">
                      <TextField
                        select
                        size="small"
                        fullWidth
                        value={linkTargetId}
                        onChange={(e) => setLinkTargetId(e.target.value)}
                        slotProps={{ select: { displayEmpty: true } }}
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: 2,
                            fontSize: "0.8125rem",
                          },
                        }}
                      >
                        <MenuItem value="">Select document…</MenuItem>
                        {linkableTargets.map((t) => (
                          <MenuItem key={t.id} value={t.id}>
                            {t.title} ({t.docType})
                          </MenuItem>
                        ))}
                      </TextField>
                      <Button
                        variant="contained"
                        size="small"
                        disabled={!linkTargetId || linking}
                        onClick={handleAddLink}
                        startIcon={<Link2 className="h-3.5 w-3.5" />}
                        sx={{
                          textTransform: "none",
                          borderRadius: 2,
                          backgroundColor: "#1557E8",
                          boxShadow: "none",
                          flexShrink: 0,
                          "&:hover": { backgroundColor: "#0F3A96", boxShadow: "none" },
                        }}
                      >
                        Link
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#747B89]">Select a node to view details.</p>
            )}
          </Paper>
        </div>
      )}
    </div>
  );
}

