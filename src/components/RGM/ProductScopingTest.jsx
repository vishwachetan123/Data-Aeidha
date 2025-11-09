import React from 'react';

const ProductScopingTest = () => {
  console.log('ProductScopingTest component is rendering');
  
  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#f0f0f0',
      border: '2px solid #6a3093',
      borderRadius: '8px',
      margin: '20px',
      color: '#333',
      fontSize: '24px',
      fontWeight: 'bold',
      textAlign: 'center'
    }}>
      <h1>Product Scoping Test Component</h1>
      <p>If you can see this, the routing is working!</p>
    </div>
  );
};

export default ProductScopingTest;
