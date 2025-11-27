import * as React from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

type ErrorAwareElementProps = {
  error?: boolean;
};

function shouldInjectErrorProp(element: React.ReactElement): element is React.ReactElement<ErrorAwareElementProps> {
  const componentType = element.type as { displayName?: string; name?: string };
  const name = componentType?.displayName ?? componentType?.name;
  return name === "Input" || name === "Textarea";
}

export function FormField({
  label,
  required,
  error,
  children,
  className,
}: FormFieldProps) {
  const childrenWithError = React.Children.map(children, (child) => {
    if (React.isValidElement(child) && shouldInjectErrorProp(child)) {
      return React.cloneElement(child, {
        error: !!error,
      });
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

