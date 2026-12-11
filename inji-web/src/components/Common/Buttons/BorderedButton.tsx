import React from "react";
import {IoReloadOutline} from "react-icons/io5";
import {BorderedButtonStyles} from "./BorderedButtonStyles";

export type BorderedButtonProps = {
    fullWidth?: boolean;
    testId: string;
    title: string;
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
    icon?: React.ReactElement;
    className?: string;
    iconTestId?: string;
    disabled?: boolean;
    loading?: boolean;
};

/**
 * Outline action button that fills on hover with the brand gradient.
 * - default: gradient border/label/icon → gradient fill with white content
 * - disabled: gray border/fill/text, not clickable
 * - loading: shows a spinner in place of the icon
 */
export const BorderedButton: React.FC<BorderedButtonProps> = ({
    fullWidth = false,
    testId,
    title,
    onClick,
    icon,
    className = "",
    iconTestId,
    disabled = false,
    loading = false,
}) => {
    const isDisabled = disabled || loading;
    const resolvedIconTestId = iconTestId ?? `icon-${testId}`;

    const defaultIcon = icon
        ? (!isDisabled
            ? React.cloneElement(icon, {gradient: true, testId: resolvedIconTestId})
            : React.cloneElement(icon, {
                gradient: false,
                testId: resolvedIconTestId,
                width: 18,
                height: 18,
                style: {color: "#9CA3AF"},
            }))
        : null;

    const hoverIcon = icon && !isDisabled
        ? React.cloneElement(icon, {
            gradient: false,
            testId: `${resolvedIconTestId}-hover`,
            width: 18,
            height: 18,
        })
        : null;

    const variantClass = isDisabled
        ? BorderedButtonStyles.disabled
        : BorderedButtonStyles.gradient;

    const labelClass = isDisabled
        ? BorderedButtonStyles.disabledLabel
        : BorderedButtonStyles.gradientLabel;

    const renderIcon = () => {
        if (loading) {
            return (
                <span className={BorderedButtonStyles.loader} aria-hidden="true">
                    <IoReloadOutline
                        size={16}
                        className="animate-spin"
                        data-testid={`${testId}-loader`}
                    />
                </span>
            );
        }

        if (!icon) {
            return null;
        }

        if (isDisabled) {
            return (
                <span className={BorderedButtonStyles.iconDisabled} aria-hidden="true">
                    {defaultIcon}
                </span>
            );
        }

        return (
            <>
                <span className={BorderedButtonStyles.iconDefault} aria-hidden="true">
                    {defaultIcon}
                </span>
                <span className={BorderedButtonStyles.iconHover} aria-hidden="true">
                    {hoverIcon}
                </span>
            </>
        );
    };

    return (
        <button
            type="button"
            id={testId}
            data-testid={testId}
            disabled={isDisabled}
            aria-disabled={isDisabled || undefined}
            aria-busy={loading || undefined}
            className={[
                BorderedButtonStyles.base,
                fullWidth ? BorderedButtonStyles.fullWidth : "",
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
