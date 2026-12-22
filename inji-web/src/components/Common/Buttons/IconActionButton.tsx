import React from "react";

export type IconActionButtonProps = {
    icon: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    onMouseDown?: React.MouseEventHandler<HTMLButtonElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
    onBlur?: React.FocusEventHandler<HTMLButtonElement>;
    className?: string;
    testId?: string;
    ariaLabel?: string;
    ariaExpanded?: boolean;
    ariaDescribedBy?: string;
    stopPropagation?: boolean;
    disabled?: boolean;
};

export const IconActionButton = React.forwardRef<HTMLButtonElement, IconActionButtonProps>(
    (
        {
            icon,
            onClick,
            onMouseDown,
            onKeyDown,
            onBlur,
            className = "",
            testId,
            ariaLabel,
            ariaExpanded,
            ariaDescribedBy,
            stopPropagation = false,
            disabled = false,
        },
        ref
    ) => {
        const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
            if (stopPropagation) {
                event.stopPropagation();
            }
            onClick?.(event);
        };

        return (
            <button
                ref={ref}
                type="button"
                className={className}
                data-testid={testId}
                aria-label={ariaLabel}
                aria-expanded={ariaExpanded}
                aria-describedby={ariaDescribedBy}
                disabled={disabled}
                onClick={handleClick}
                onMouseDown={onMouseDown}
                onKeyDown={onKeyDown}
                onBlur={onBlur}
            >
                {icon}
            </button>
        );
    }
);

IconActionButton.displayName = "IconActionButton";
