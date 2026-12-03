import React from "react";
import {IoReloadOutline} from "react-icons/io5";
import {GradientOutlineButtonStyles} from "./GradientOutlineButtonStyles";

/** Visual style of the outline button. */
export type GradientOutlineButtonVariant = "gradient" | "danger";

export type GradientOutlineButtonProps = {
    testId: string;
    title: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
    icon: React.ReactElement;
    /** `gradient` = orange→purple (default). `danger` = red. */
    variant?: GradientOutlineButtonVariant;
    className?: string;
    iconTestId?: string;
    disabled?: boolean;
    loading?: boolean;
};

/**
 * Outline action button that fills on hover.
 * - gradient: gradient border/label/icon → gradient fill with white content
 * - danger: red border/text → solid red fill with white content
 * - disabled: gray border/fill/text, not clickable
 * - loading: shows a spinner in place of the icon
 */
export const GradientOutlineButton: React.FC<GradientOutlineButtonProps> = ({
    testId,
    title,
    onClick,
    icon,
    variant = "gradient",
    className = "",
    iconTestId,
    disabled = false,
    loading = false,
}) => {
    const usesGradientStyle = variant === "gradient";
    const isDisabled = disabled || loading;
    const resolvedIconTestId = iconTestId ?? `icon-${testId}`;

    const defaultIcon = !isDisabled && usesGradientStyle
        ? React.cloneElement(icon, {gradient: true, testId: resolvedIconTestId})
        : React.cloneElement(icon, {
            gradient: false,
            testId: resolvedIconTestId,
            width: 18,
            height: 18,
            style: isDisabled ? {color: "#9CA3AF"} : undefined,
        });

    const hoverIcon = !isDisabled && usesGradientStyle
        ? React.cloneElement(icon, {
            gradient: false,
            testId: `${resolvedIconTestId}-hover`,
            width: 18,
            height: 18,
        })
        : null;

    const variantClass = isDisabled
        ? GradientOutlineButtonStyles.disabled
        : (usesGradientStyle ? GradientOutlineButtonStyles.gradient : GradientOutlineButtonStyles.danger);

    const labelClass = isDisabled
        ? GradientOutlineButtonStyles.disabledLabel
        : (usesGradientStyle ? GradientOutlineButtonStyles.gradientLabel : GradientOutlineButtonStyles.dangerLabel);

    const renderIcon = () => {
        if (loading) {
            return (
                <span className={GradientOutlineButtonStyles.loader} aria-hidden="true">
                    <IoReloadOutline
                        size={16}
                        className="animate-spin"
                        data-testid={`${testId}-loader`}
                    />
                </span>
            );
        }

        if (isDisabled || !usesGradientStyle) {
            return (
                <span className={isDisabled ? GradientOutlineButtonStyles.iconDisabled : "inline-flex"} aria-hidden="true">
                    {defaultIcon}
                </span>
            );
        }

        return (
            <>
                <span className={GradientOutlineButtonStyles.iconDefault} aria-hidden="true">
                    {defaultIcon}
                </span>
                <span className={GradientOutlineButtonStyles.iconHover} aria-hidden="true">
                    {hoverIcon}
                </span>
            </>
        );
    };

    return (
        <button
            type="button"
            data-testid={testId}
            disabled={isDisabled}
            aria-disabled={isDisabled || undefined}
            aria-busy={loading || undefined}
            className={[
                GradientOutlineButtonStyles.base,
                variantClass,
                className,
            ]
                .filter(Boolean)
                .join(" ")}
            onClick={isDisabled ? undefined : onClick}
        >
            {renderIcon()}
            <span className={labelClass}>
                {title}
            </span>
        </button>
    );
};
