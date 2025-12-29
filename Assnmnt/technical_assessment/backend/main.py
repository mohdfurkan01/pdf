from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional

app = FastAPI()

# Enable CORS for frontend-backend communication
app.add_middleware(
    CORSMiddleware, 
    allow_origins=["http://localhost:3000"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define data models
class NodeData(BaseModel):
    id: str
    type: str
    position: Dict[str, float]
    data: Dict

class EdgeData(BaseModel):
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None

class PipelineRequest(BaseModel):
    nodes: List[NodeData]
    edges: List[EdgeData]

def is_dag(nodes: List[NodeData], edges: List[EdgeData]) -> bool:
    """
    Check if the graph is a Directed Acyclic Graph (DAG)
    using topological sorting (Kahn's algorithm)
    """
    if not edges:
        return True  # Empty graph or single node is DAG
    
    # Build adjacency list and indegree map
    adjacency = {node.id: [] for node in nodes}
    indegree = {node.id: 0 for node in nodes}
    
    for edge in edges:
        if edge.source in adjacency:
            adjacency[edge.source].append(edge.target)
            indegree[edge.target] = indegree.get(edge.target, 0) + 1
    
    # Find nodes with zero indegree
    zero_indegree = [node_id for node_id, degree in indegree.items() if degree == 0]
    
    # Kahn's algorithm for topological sorting
    visited_count = 0
    while zero_indegree:
        current = zero_indegree.pop()
        visited_count += 1
        
        for neighbor in adjacency.get(current, []):
            indegree[neighbor] -= 1
            if indegree[neighbor] == 0:
                zero_indegree.append(neighbor)
    
    # If we visited all nodes, it's a DAG (no cycles)
    return visited_count == len(nodes)

@app.get('/')
def read_root():
    return {'Ping': 'Pong'}

@app.post('/pipelines/parse')
def parse_pipeline(pipeline: PipelineRequest):
    try:
        # Calculate counts
        num_nodes = len(pipeline.nodes)
        num_edges = len(pipeline.edges)
        
        # Check if it's a DAG
        is_valid_dag = is_dag(pipeline.nodes, pipeline.edges)
        
        # Calculate some additional stats
        node_types = {}
        for node in pipeline.nodes:
            node_type = node.type
            node_types[node_type] = node_types.get(node_type, 0) + 1
        
        return {
            'num_nodes': num_nodes,
            'num_edges': num_edges,
            'is_dag': is_valid_dag,
            'node_types': node_types,
            'message': get_dag_message(is_valid_dag)
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing pipeline: {str(e)}")

def get_dag_message(is_dag: bool) -> str:
    """Generate user-friendly message about DAG status"""
    if is_dag:
        return "✅ Your pipeline is a valid DAG (no cycles). This means it can be executed sequentially without infinite loops."
    else:
        return "⚠️ Your pipeline has cycles (not a DAG). This might cause infinite loops in execution."