"use client";

import { useState, useCallback } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ConfirmDialogProps } from "@/components/ui/confirm-dialog";

interface UseConfirmDialogOptions {
    variant?: ConfirmDialogProps["variant"];
    confirmVariant?: ConfirmDialogProps["confirmVariant"];
    confirmText?: string;
    cancelText?: string;
    icon?: React.ReactNode;
}

interface ConfirmDialogState {
    open: boolean;
    title: string;
    description?: string;
    onConfirm: () => void | Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
}

export function useConfirmDialog(options: UseConfirmDialogOptions = {}) {
    const [state, setState] = useState<ConfirmDialogState | null>(null);

    const confirm = useCallback(
        (
            title: string,
            onConfirm: () => void | Promise<void>,
            description?: string,
            onCancel?: () => void
        ) => {
            setState({
                open: true,
                title,
                description,
                onConfirm: async () => {
                    await onConfirm();
                    setState(null);
                },
                onCancel: () => {
                    onCancel?.();
                    setState(null);
                },
            });
        },
        []
    );

    const close = useCallback(() => {
        setState(null);
    }, []);

    const ConfirmDialogComponent = state ? (
        <ConfirmDialog
            open={state.open}
            onOpenChange={(open) => {
                if (!open) {
                    close();
                }
            }}
            title={state.title}
            description={state.description}
            onConfirm={state.onConfirm}
            onCancel={state.onCancel}
            variant={options.variant}
            confirmVariant={options.confirmVariant}
            confirmText={options.confirmText}
            cancelText={options.cancelText}
            icon={options.icon}
        />
    ) : null;

    return {
        confirm,
        close,
        ConfirmDialogComponent,
    };
}

