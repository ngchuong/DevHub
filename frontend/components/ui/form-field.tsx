import * as React from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  required,
  error,
  children,
  className,
}: FormFieldProps) {
  // Clone children and add error prop if it's an Input or Textarea
  const childrenWithError = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      // Check if child is Input or Textarea component
      const childType = (child.type as any)?.displayName || (child.type as any)?.name;
      if (childType === "Input" || childType === "Textarea") {
        return React.cloneElement(child as React.ReactElement<any>, {
          error: !!error,
        });
      }
    }
    return child;
  });

  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </label>
      {childrenWithError}
      {error && (
        <p className="text-sm text-destructive mt-1">{error}</p>
      )}
    </div>
  );
}

