import React from "react";
import { FixedSizeList } from "react-window/dist/index.esm";
const List = FixedSizeList;
import "./Viewport.css";
import AutoSizer from "react-virtualized-auto-sizer";


const Viewport = ({ data, itemHeight = 35, height = 400, width = "100%" }) => {
  if (!data || data.length === 0) {
    return <div>No data available</div>;
  }

  // Get all column keys from the first row
  const columns = Object.keys(data[0]);

  // Estimate width for each column based on max content length
  const computeColumnWidths = () => {
    return columns.map(col => {
      const maxLen = Math.max(
        col.length,
        ...data.map(row => (row[col]?.toString().length || 0))
      );
      return maxLen * 8 + 32; // base 8px/char + padding
    });
  };

  const colWidths = computeColumnWidths();

  const getColumnStyle = (index) => ({
    minWidth: `${colWidths[index]}px`,
    maxWidth: `${colWidths[index]}px`,
    flex: `0 0 ${colWidths[index]}px`,
  });

  return (
    <div className="table-scroll-container">
      <div className="table-wrapper">
        {/* Header */}
        <div className="table-header">
          {columns.map((col, idx) => (
            <div key={col} className="table-cell header-cell" style={getColumnStyle(idx)}>
              {col}
            </div>
          ))}
        </div>

        {/* Body (Virtualized) */}
        <List
          height={height}
          itemCount={data.length}
          itemSize={itemHeight}
          width={ colWidths.reduce((acc, w) => acc + w, 0)}
        >
          {({ index, style }) => (
            <div style={style} className="table-row">
              {columns.map((col, idx) => (
                <div key={idx} className="table-cell" style={getColumnStyle(idx)}>
                  {data[index][col]}
                </div>
              ))}
            </div>
          )}
        </List>
      </div>
    </div>
  );
};

export default Viewport;


