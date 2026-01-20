import { createGlobalStyle } from 'styled-components';
import { lightTheme } from './theme';

const GlobalStyles = createGlobalStyle`
  :root {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    
    /* Colors */
    ${Object.entries(lightTheme.colors).map(([key, value]) => `--color-${key}: ${value};`).join('\n')}
    
    /* Typography */
    ${Object.entries(lightTheme.fontSize).map(([key, value]) => `--text-${key}: ${value};`).join('\n')}
    ${Object.entries(lightTheme.fontWeight).map(([key, value]) => `--font-${key}: ${value};`).join('\n')}
    
    /* Spacing */
    ${Object.entries(lightTheme.spacing).map(([key, value]) => `--space-${key}: ${value};`).join('\n')}
    
    /* Border Radius */
    ${Object.entries(lightTheme.borderRadius).map(([key, value]) => `--radius-${key}: ${value};`).join('\n')}
    
    /* Shadows */
    ${Object.entries(lightTheme.shadows).map(([key, value]) => `--shadow-${key}: ${value};`).join('\n')}
    
    /* Transitions */
    ${Object.entries(lightTheme.transition).map(([key, value]) => `--transition-${key}: ${value};`).join('\n')}
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html {
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  body {
    font-family: var(--font-sans);
    line-height: 1.5;
    color: var(--color-text-primary);
    background-color: var(--color-bgPrimary);
    transition: var(--transition-normal);
  }

  a {
    color: var(--color-primary);
    text-decoration: none;
    transition: var(--transition-normal);
    
    &:hover {
      color: var(--color-primaryDark);
      text-decoration: underline;
    }
  }

  h1, h2, h3, h4, h5, h6 {
    color: var(--color-textPrimary);
    line-height: 1.2;
    font-weight: var(--font-semibold);
    margin-bottom: var(--space-4);
  }

  h1 { font-size: var(--text-4xl); }
  h2 { font-size: var(--text-3xl); }
  h3 { font-size: var(--text-2xl); }
  h4 { font-size: var(--text-xl); }
  h5 { font-size: var(--text-lg); }
  h6 { font-size: var(--text-base); }

  p {
    margin-bottom: var(--space-4);
    color: var(--color-textSecondary);
  }

  button, .btn {
    cursor: pointer;
    font-family: inherit;
    font-size: var(--text-sm);
    font-weight: var(--font-medium);
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-md);
    border: 1px solid transparent;
    transition: var(--transition-normal);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    
    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    &.btn-primary {
      background-color: var(--color-primary);
      color: white;
      
      &:hover:not(:disabled) {
        background-color: var(--color-primaryDark);
      }
    }
    
    &.btn-outline {
      background-color: transparent;
      border-color: var(--color-borderLight);
      color: var(--color-textPrimary);
      
      &:hover:not(:disabled) {
        background-color: var(--color-bgTertiary);
      }
    }
  }

  .container {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 var(--space-6);
  }
  
  .card {
    background-color: var(--color-bgSecondary);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
    padding: var(--space-6);
    margin-bottom: var(--space-6);
    border: 1px solid var(--color-borderLight);
    transition: var(--transition-normal);
    
    &:hover {
      box-shadow: var(--shadow-lg);
    }
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
      
      h2, h3, h4 {
        margin-bottom: 0;
      }
    }
  }
`;

export default GlobalStyles;
