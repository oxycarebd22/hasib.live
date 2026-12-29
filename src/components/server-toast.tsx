"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/toast";
import type { FormState } from "@/lib/form-state";

export function ServerToast({ state }: { state: FormState }) {
  const { addToast } = useToast();

  useEffect(() => {
    if (state.error) {
      addToast({
        title: "Error",
        description: state.error,
        variant: "destructive",
        duration: 5000,
      });
    }
    if (state.success) {
      addToast({
        title: "Success",
        description: state.success,
        duration: 5000,
      });
    }
  }, [state, addToast]);

  return null;
}
