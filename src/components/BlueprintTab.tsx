"use client";

import { useMemo, useRef, useState } from "react";
import { Download, GitBranch, Quote } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import {
  BlueprintNode,
  generateProjectBlueprint,
} from "@/lib/blueprint-generator";
import { BriefAnalysisResult } from "@/lib/types";

interface BlueprintTabProps {
  analysis: BriefAnalysisResult;
}

export function BlueprintTab({ analysis }: BlueprintTabProps) {
  const { toast } = useApp();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [filter, setFilter] = useState<"all" | "confirmed" | "tbc">("all");
  const [selectedNode, setSelectedNode] = useState<BlueprintNode | null>(null);

  const blueprint = useMemo(
    () => generateProjectBlueprint(analysis),
    [analysis]
  );

  const visibleNodes = blueprint.nodes.filter(
    (n) => filter === "all" || n.status === filter
  );

  // Position nodes in 3 horizontal layers: entry (y=45), core (y=155), infra (y=265)
  const positions = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    const layers: Array<"entry" | "core" | "infra"> = ["entry", "core", "infra"];
    const layerY = { entry: 48, core: 156, infra: 264 };
    const width = 640;

    for (const layer of layers) {
      const group = visibleNodes.filter((n) => n.layer === layer);
      const count = group.length;
      group.forEach((node, idx) => {
        const x = ((idx + 1) * width) / (count + 1);
        map.set(node.id, { x, y: layerY[layer] });
      });
    }
    return map;
  }, [visibleNodes]);

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgString], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "briefready-blueprint.svg";
    a.click();
    URL.revokeObjectURL(url);
    toast("Downloaded Blueprint SVG", "success");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h3 className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <GitBranch className="h-4 w-4 text-blue-600" />
            Visual Sitemap &amp; User-Flow Blueprint
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Solid nodes are verbatim-confirmed; dashed amber nodes are
            unconfirmed essentials. Click any node to inspect evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-950">
            {(["all", "confirmed", "tbc"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilter(mode)}
                className={`rounded-md px-2.5 py-1 font-semibold capitalize transition ${
                  filter === mode
                    ? "bg-white text-blue-600 shadow-2xs dark:bg-slate-800 dark:text-blue-400"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {mode === "tbc" ? "TBC Gaps" : mode}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-indigo-600" />
            Export .svg
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60">
        <svg
          ref={svgRef}
          viewBox="0 0 640 315"
          className="mx-auto h-72 w-full min-w-[540px]"
          role="img"
          aria-label="Visual sitemap and user-flow blueprint"
        >
          {/* Edges */}
          {blueprint.edges.map((edge, idx) => {
            const from = positions.get(edge.from);
            const to = positions.get(edge.to);
            if (!from || !to) return null;
            return (
              <line
                key={idx}
                x1={from.x}
                y1={from.y + 20}
                x2={to.x}
                y2={to.y - 20}
                stroke="#94a3b8"
                strokeWidth="1.75"
                strokeDasharray="4 3"
              />
            );
          })}

          {/* Nodes */}
          {visibleNodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;
            const isSelected = selectedNode?.id === node.id;
            const isConfirmed = node.status === "confirmed";
            return (
              <g
                key={node.id}
                transform={`translate(${pos.x - 78}, ${pos.y - 20})`}
                onClick={() => setSelectedNode(node)}
                className="cursor-pointer"
              >
                <rect
                  width="156"
                  height="40"
                  rx="10"
                  fill={isConfirmed ? "#ecfdf5" : "#fffbeb"}
                  stroke={
                    isSelected
                      ? "#2563eb"
                      : isConfirmed
                      ? "#10b981"
                      : "#f59e0b"
                  }
                  strokeWidth={isSelected ? "2.5" : "1.5"}
                  strokeDasharray={isConfirmed ? undefined : "5 3"}
                />
                <text
                  x="78"
                  y="24"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={isConfirmed ? "#065f46" : "#92400e"}
                >
                  {node.label.length > 22
                    ? `${node.label.slice(0, 20)}…`
                    : node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedNode && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs dark:border-blue-900 dark:bg-blue-950/40">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-900 dark:text-white">
              {selectedNode.label}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                selectedNode.status === "confirmed"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {selectedNode.status === "confirmed" ? "Confirmed" : "To Be Confirmed"}
            </span>
          </div>
          {selectedNode.citation ? (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
              <Quote className="h-3.5 w-3.5 text-blue-600" />
              Source quote: &ldquo;{selectedNode.citation}&rdquo;
            </p>
          ) : (
            <p className="mt-1.5 text-slate-600 dark:text-slate-400">
              No verbatim confirmation in the pasted request yet—confirm this
              with the client before quoting.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
