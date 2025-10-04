import * as React from "react";

export const Label = ({ className = "", ...props }) => {
  return (
    <label
      className={`block text-sm font-medium text-gray-200 mb-1 ${className}`}
      {...props}
    />
  );
};
