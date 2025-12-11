import React from 'react';
import PropTypes from 'prop-types';
import './Icon.css';

// Material Icons mapping
const iconMap = {
  // Feature Icons
  'profiling': 'analytics',
  'cleaning': 'cleaning_services',
  'dqpipe': 'settings_ethernet',
  'matching': 'link',
  'refdata': 'list_alt',
  'drift': 'trending_up',
  'metadata': 'schema',
  'observability': 'monitoring',
  
  // KPI Icons
  'relationship': 'link',
  'integrity': 'check_circle',
  'reliability': 'flash_on',
  'foreign-key': 'vpn_key',
  'quality': 'star',
  'completeness': 'done_all',
  'uniqueness': 'search',
  'pattern': 'autorenew',
  
  // Status Icons
  'warning': 'warning',
  'recommendation': 'lightbulb',
  'trend': 'show_chart',
  'coverage': 'track_changes',
  'critical': 'error',
  'success': 'check_circle',
  'info': 'info',
  
  // Common Actions
  'close': 'close',
  'menu': 'menu',
  'settings': 'settings',
  'download': 'download',
  'upload': 'upload',
  'edit': 'edit',
  'delete': 'delete',
  'add': 'add',
  'remove': 'remove',
  'refresh': 'refresh',
  'search': 'search',
  'filter': 'filter_list',
  'sort': 'sort',
  'more': 'more_vert',
  'back': 'arrow_back',
  'next': 'arrow_forward',
  'expand': 'expand_more',
  'collapse': 'expand_less',
};

const Icon = ({ name, className = '', size = 'medium', color = 'inherit', ...props }) => {
  const iconName = iconMap[name] || name;
  const iconClass = `material-icons-round ${className}`.trim();
  
  return (
    <span 
      className={iconClass}
      style={{
        fontSize: getSize(size),
        color: color,
        ...props.style
      }}
      aria-hidden="true"
      {...props}
    >
      {iconName}
    </span>
  );
};

const getSize = (size) => {
  const sizes = {
    'small': '1.25rem',
    'medium': '1.5rem',
    'large': '2rem',
    'xlarge': '2.5rem'
  };
  return sizes[size] || size;
};

Icon.propTypes = {
  name: PropTypes.string.isRequired,
  className: PropTypes.string,
  size: PropTypes.oneOf(['small', 'medium', 'large', 'xlarge']),
  color: PropTypes.string,
  style: PropTypes.object
};

export default Icon;
