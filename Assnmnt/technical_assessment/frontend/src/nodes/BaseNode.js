import React from "react";
import { Handle, Position } from "reactflow";

export const BaseNode = ({
  id,
  data,
  title,
  handles = [],
  children,
  className = "",
  style = {},
  warning = false,
  error = false,
}) => {
  const baseStyle = {
    minWidth: 200,
    minHeight: 100,
    border: `2px solid ${error ? "#ef4444" : warning ? "#f59e0b" : "#8b5cf6"}`,
    borderRadius: "8px",
    backgroundColor: "white",
    padding: "16px",
    boxShadow: error
      ? "0 0 0 3px rgba(239, 68, 68, 0.2)"
      : warning
      ? "0 0 0 3px rgba(245, 158, 11, 0.2)"
      : "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
    ...style,
  };

  return (
    <div className={`base-node ${className}`} style={baseStyle}>
      {/* Add warning/error indicator */}
      {(error || warning) && (
        <div
          style={{
            position: "absolute",
            top: "-10px",
            right: "-10px",
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            backgroundColor: error ? "#ef4444" : "#f59e0b",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "12px",
            fontWeight: "bold",
          }}
        >
          {error ? "!" : "⚠"}
        </div>
      )}
      {/* Left-side handles (targets) */}
      {handles
        .filter((handle) => handle.position === Position.Left)
        .map((handle, index) => (
          <Handle
            key={`left-${handle.id || index}`}
            type="target"
            position={Position.Left}
            id={handle.id || `${id}-${handle.label || "target"}-${index}`}
            style={handle.style || { top: `${(index + 1) * 25}%` }}
          />
        ))}

      {/* Node header */}
      <div
        style={{
          paddingBottom: "12px",
          marginBottom: "12px",
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: "14px",
            fontWeight: "600",
            color: "#374151",
          }}
        >
          {title}
        </h3>
        <span
          style={{
            fontSize: "10px",
            backgroundColor: "#f3f4f6",
            padding: "2px 8px",
            borderRadius: "12px",
            color: "#6b7280",
          }}
        >
          {data?.nodeType || "node"}
        </span>
      </div>

      {/* Node content */}
      <div style={{ padding: "8px 0" }}>{children}</div>

      {/* Right-side handles (sources) */}
      {handles
        .filter((handle) => handle.position === Position.Right)
        .map((handle, index) => (
          <Handle
            key={`right-${handle.id || index}`}
            type="source"
            position={Position.Right}
            id={handle.id || `${id}-${handle.label || "source"}-${index}`}
            style={handle.style || { top: `${(index + 1) * 25}%` }}
          />
        ))}
    </div>
  );
};

// Helper function to create node configurations
export const createNodeConfig = (type, config) => {
  const defaultConfig = {
    title: type.charAt(0).toUpperCase() + type.slice(1),
    handles: [],
    fields: [],
    ...config,
  };
  return defaultConfig;
};
