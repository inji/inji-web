import React from "react";
import {IconProps} from "../../../types/components";

const DELETE_PATH =
    "M17 6H22V8H20V21C20 21.5523 19.5523 22 19 22H5C4.44772 22 4 21.5523 4 21V8H2V6H7V3C7 2.44772 7.44772 2 8 2H16C16.5523 2 17 2.44772 17 3V6ZM18 8H6V20H18V8ZM9 11H11V17H9V11ZM13 11H15V17H13V11ZM9 4V6H15V4H9Z";

export function DeleteIcon({gradient = false, style, testId, width = 16, height = 16, ...props}: IconProps) {
    const gradientId = React.useId().replace(/:/g, "");

    if (gradient) {
        return (
            <svg
                width={width}
                height={height}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                aria-label="icon-delete"
                data-testid={testId}
            >
                <path d={DELETE_PATH} fill={`url(#${gradientId})`}/>
                <defs>
                    <linearGradient id={gradientId} x1="2" y1="12" x2="22" y2="12" gradientUnits="userSpaceOnUse">
                        <stop stopColor="var(--iw-color-primary)"/>
                        <stop offset="1" stopColor="var(--iw-color-secondary)"/>
                    </linearGradient>
                </defs>
            </svg>
        );
    }

    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            style={style}
            aria-hidden="true"
            aria-label="icon-delete"
            data-testid={testId}
            {...props}
        >
            <path d={DELETE_PATH}/>
        </svg>
    );
}
