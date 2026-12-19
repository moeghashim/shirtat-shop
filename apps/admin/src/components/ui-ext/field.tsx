import { useMemo } from "react";

import { cn } from "cn";
import { CircleAlert } from "lucide-react";

import { FieldError as BaseFieldError } from "@/components/ui/field";

type FieldErrorProps = React.ComponentProps<typeof BaseFieldError>;

function FieldError({ className, children, errors, ...props }: FieldErrorProps) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];

    if (uniqueErrors.length === 1) {
      return uniqueErrors[0]?.message ?? null;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map((error) => (error?.message ? <li key={error.message}>{error.message}</li> : null))}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <BaseFieldError className={cn("flex items-start gap-1", className)} {...props}>
      <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
      <div>{content}</div>
    </BaseFieldError>
  );
}

export { FieldError };
