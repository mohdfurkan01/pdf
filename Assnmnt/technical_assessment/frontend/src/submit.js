// submit.js - Updated with backend integration
import { useStore } from "./store";
import { useState } from "react";

export const SubmitButton = () => {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const [isLoading, setIsLoading] = useState(false);

  const validatePipeline = () => {
    // Basic validation checks
    if (nodes.length === 0) {
      alert("❌ Error: Please add at least one node to the pipeline!");
      return false;
    }

    // Check for disconnected nodes
    const connectedNodeIds = new Set();
    edges.forEach((edge) => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    const disconnectedNodes = nodes.filter(
      (node) => !connectedNodeIds.has(node.id)
    );

    if (
      disconnectedNodes.length > 0 &&
      disconnectedNodes.length === nodes.length
    ) {
      const shouldProceed = window.confirm(
        `⚠️ Warning: ${disconnectedNodes.length} node(s) are not connected.\n` +
          "Do you want to submit anyway?\n" +
          "Click OK to submit, Cancel to fix connections."
      );

      if (!shouldProceed) {
        return false;
      }
    }

    return true;
  };

  const sendToBackend = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/pipelines/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nodes: nodes.map((node) => ({
            id: node.id,
            type: node.type,
            position: node.position,
            data: node.data,
          })),
          edges: edges.map((edge) => ({
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const result = await response.json();

      // Display backend analysis results
      showBackendResults(result);

      // Log for debugging
      console.log("Backend response:", result);
    } catch (error) {
      console.error("Error submitting to backend:", error);
      alert(
        `❌ Error connecting to backend: ${error.message}\n\nMake sure the backend server is running:\n1. cd backend\n2. pip install -r requirements.txt\n3. uvicorn main:app --reload`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const showBackendResults = (result) => {
    // Format node types for display
    const nodeTypesText = Object.entries(result.node_types || {})
      .map(([type, count]) => `• ${type}: ${count}`)
      .join("\n");

    // Create detailed alert
    const alertMessage = `
🎯 **Pipeline Analysis Results**

📊 **Basic Stats:**
• Total Nodes: ${result.num_nodes}
• Total Connections: ${result.num_edges}
• Valid DAG: ${result.is_dag ? "✅ Yes" : "❌ No"}

📋 **Node Breakdown:**
${nodeTypesText}

💡 **Status:**
${result.message || ""}

${
  result.is_dag
    ? "✅ Your pipeline is ready for execution!"
    : "⚠️ Please fix cycles before executing."
}
    `.trim();

    alert(alertMessage);

    // Also show a simpler notification
    const notification = document.createElement("div");
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${result.is_dag ? "#10b981" : "#f59e0b"};
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      z-index: 9999;
      max-width: 300px;
      animation: slideIn 0.3s ease;
    `;

    notification.innerHTML = `
      <strong>${
        result.is_dag ? "✅ Valid Pipeline!" : "⚠️ Check Pipeline"
      }</strong><br>
      <small>${result.num_nodes} nodes, ${result.num_edges} edges</small><br>
      <small>${result.is_dag ? "DAG ✓" : "Has cycles ✗"}</small>
    `;

    document.body.appendChild(notification);

    // Remove notification after 5 seconds
    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease";
      setTimeout(() => notification.remove(), 300);
    }, 5000);
  };

  const handleSubmit = async () => {
    // Run validation
    if (!validatePipeline()) {
      return;
    }

    // Send to backend
    await sendToBackend();
  };

  return (
    <div className="submit-container">
      <button
        className="submit-button"
        onClick={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <span style={{ marginRight: "8px" }}>⏳</span>
            Analyzing Pipeline...
          </>
        ) : (
          `Submit Pipeline (${nodes.length} nodes, ${edges.length} connections)`
        )}
      </button>

      {/* Show validation status */}
      <div
        style={{
          marginTop: "12px",
          fontSize: "12px",
          color: "#6b7280",
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <span>✅ {nodes.length} nodes</span>
        <span>🔗 {edges.length} connections</span>
        <span>
          🎯 {nodes.filter((n) => n.type === "customInput").length} inputs
        </span>
        <span>
          📤 {nodes.filter((n) => n.type === "customOutput").length} outputs
        </span>
        <span>🤖 {nodes.filter((n) => n.type === "llm").length} LLMs</span>
      </div>

      {/* Add CSS for animations */}
      <style>
        {`
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
          }
        `}
      </style>
    </div>
  );
};
