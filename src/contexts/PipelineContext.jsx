import React, { createContext, useContext, useReducer } from 'react';

// ✅ Export the actual context so others can import it
export const PipelineContext = createContext();

const initialState = {
  nodes: [],
  edges: [],
  selectedNode: null,
};

const pipelineReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_NODE':
      return {
        ...state,
        nodes: [...state.nodes, action.payload],
      };

    case 'UPDATE_NODES':
      return {
        ...state,
        nodes: action.payload,
      };

    case 'ADD_EDGE':
      return {
        ...state,
        edges: [...state.edges, action.payload],
      };

    case 'UPDATE_EDGES':
      return {
        ...state,
        edges: action.payload,
      };

    case 'SET_SELECTED_NODE':
      return {
        ...state,
        selectedNode: action.payload,
      };

    case 'DELETE_NODE':
      return {
        ...state,
        nodes: state.nodes.filter((node) => node.id !== action.payload),
        edges: state.edges.filter(
          (edge) =>
            edge.source !== action.payload && edge.target !== action.payload
        ),
        selectedNode:
          state.selectedNode?.id === action.payload
            ? null
            : state.selectedNode,
      };

    // ✅ Added clear-all logic for full reset
    case 'CLEAR_ALL':
      return {
        ...state,
        nodes: [],
        edges: [],
        selectedNode: null,
      };

    default:
      return state;
  }
};

export const PipelineProvider = ({ children }) => {
  const [state, dispatch] = useReducer(pipelineReducer, initialState);

  return (
    <PipelineContext.Provider value={{ state, dispatch }}>
      {children}
    </PipelineContext.Provider>
  );
};

// ✅ Custom hook for using pipeline context easily
export const usePipeline = () => {
  const context = useContext(PipelineContext);
  if (!context) {
    throw new Error('usePipeline must be used within a PipelineProvider');
  }
  return context;
};
