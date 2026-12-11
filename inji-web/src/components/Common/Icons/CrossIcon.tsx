import React from "react";

export const CrossIcon: React.FC<{
    testId?: string;
    className?: string;
}> = ({testId = "icon-close", className = ""}) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        data-testid={testId}
    >
        <path
            fillRule="evenodd"
            d="M6.2 6.2a1 1 0 011.4 0L12 10.6l4.4-4.4a1 1 0 111.4 1.4L13.4 12l4.4 4.4a1 1 0 01-1.4 1.4L12 13.4l-4.4 4.4a1 1 0 11-1.4-1.4L10.6 12 6.2 7.6a1 1 0 010-1.4z"
            clipRule="evenodd"
        />
    </svg>
);
