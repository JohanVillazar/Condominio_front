import * as React from "react";

export function Card({ className = "", ...props }) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-1713F5/5 shadow-md p-4 ${className}`}
      {...props}
    />
  );
}

export function CardHeader({ className = "", ...props }) {
  return (
    <div className={`mb-3 ${className}`} {...props} />
  );
}

export function CardTitle({ className = "", ...props }) {
  return (
    <h3 className={`text-lg font-semibold text-white ${className}`} {...props} />
  );
}

export function CardContent({ className = "", ...props }) {
  return (
    <div className={`space-y-4 ${className}`} {...props} />
  );
}
