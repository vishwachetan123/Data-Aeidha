import React, { useCallback, useRef, useState, useEffect, useContext } from 'react';
import ReactFlow, {
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  StraightEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';

import HexNode from './HexNode';
import PentagonNode from '../../screens/Data_Cleaning/components/PentagonNode';
import './PipelineCanvas.css';

import { PipelineContext } from '../../contexts/PipelineContext';

const nodeTypes = {
  hexNode: HexNode,
  pentagonNode: PentagonNode,
};

// Edge types configuration
const edgeTypes = {
  straight: (props) => (
    <StraightEdge 
      {...props} 
      style={{ 
        stroke: '#000', 
        strokeWidth: 2,
        strokeOpacity: 1
      }} 
    />
  ),
};

const generateId = () => `node_${Math.random().toString(36).substr(2, 9)}`;

const PipelineCanvas = ({
  nodes: propNodes = [],
  edges: propEdges = [],
  onNodesChange: onNodesChangeProp,
  onEdgesChange: onEdgesChangeProp,
  onConnect: onConnectProp,
}) => {
  const reactFlowWrapper = useRef(null);
  const [nodes, setNodes, onNodesChange] = useNodesState(propNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(propEdges);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const { dispatch } = useContext(PipelineContext);

  useEffect(() => setNodes(propNodes), [propNodes]);
  useEffect(() => setEdges(propEdges), [propEdges]);

  // Connect nodes with straight edges
  const handleConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        id: `edge-${params.source}-${params.target}-${Date.now()}`,
        type: 'straight',
        animated: false,
        style: { 
          stroke: '#000', 
          strokeWidth: 2,
          strokeOpacity: 1
        },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      onConnectProp?.(newEdge);
    },
    [setEdges, onConnectProp]
  );

  // 🔹 Handle drop of new node
  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow');
      const label = e.dataTransfer.getData('label');
      const icon = e.dataTransfer.getData('icon');
      if (!type || !reactFlowInstance) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = reactFlowInstance.project({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });

      const newNode = {
        id: generateId(),
        type,
        position,
        data: {
          label: label || 'Node',
          icon: icon || '⚙️',
          opName: label || 'Operation', // Add operation name
        },
      };

      setNodes((nds) => [...nds, newNode]);
      dispatch({ type: 'ADD_NODE', payload: newNode });
    },
    [reactFlowInstance, setNodes, dispatch]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div ref={reactFlowWrapper} style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        connectionLineType="straight"
        connectionLineStyle={{ stroke: '#000', strokeWidth: 1 }}
        defaultEdgeOptions={{
          type: 'straight',
          animated: false,
          style: { 
            stroke: '#000', 
            strokeWidth: 2,
            strokeOpacity: 1
          },
        }}
        nodesDraggable
        nodesConnectable
        panOnScroll
        zoomOnScroll
        snapToGrid
        snapGrid={[20, 20]}
        proOptions={{ hideAttribution: true }}
      >
        <Controls 
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '10px',
            backgroundColor: 'white',
            borderRadius: '4px',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)'
          }}
          position="top-right"
        />
        <Background variant="dots" gap={24} color="#ddd" />
      </ReactFlow>
    </div>
  );
};

export default PipelineCanvas;
