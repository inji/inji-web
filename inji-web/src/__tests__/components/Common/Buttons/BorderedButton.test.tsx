import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import "@testing-library/jest-dom";
import {BorderedButton} from "../../../../components/Common/Buttons/BorderedButton";

const DummyIcon = ({gradient, testId, ...props}: {
    gradient?: boolean;
    testId?: string;
} & React.SVGProps<SVGSVGElement>) => (
    <svg data-testid={testId} data-gradient={gradient ? "true" : "false"} {...props}/>
);

describe("BorderedButton", () => {
    const onClick = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders gradient variant with gradient icon and label", () => {
        render(
            <BorderedButton
                testId="btn-action"
                title="Download"
                onClick={onClick}
                icon={<DummyIcon/>}
                iconTestId="icon-action"
            />
        );

        expect(screen.getByTestId("btn-action")).toHaveTextContent("Download");
        expect(screen.getByTestId("icon-action")).toHaveAttribute("data-gradient", "true");
        expect(screen.getByTestId("icon-action-hover")).toHaveAttribute("data-gradient", "false");
    });

    it("renders without an icon when icon is not provided", () => {
        render(
            <BorderedButton
                testId="btn-go-home"
                title="Go to Home"
                onClick={onClick}
                fullWidth
            />
        );

        const button = screen.getByTestId("btn-go-home");
        expect(button).toHaveTextContent("Go to Home");
        expect(button.className).toContain("w-full");
    });

    it("calls onClick when pressed", () => {
        render(
            <BorderedButton
                testId="btn-action"
                title="Download"
                onClick={onClick}
                icon={<DummyIcon/>}
            />
        );

        fireEvent.click(screen.getByTestId("btn-action"));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("disables the button and uses gray styles when disabled", () => {
        render(
            <BorderedButton
                testId="btn-action"
                title="Check Status"
                onClick={onClick}
                icon={<DummyIcon/>}
                disabled
            />
        );

        const button = screen.getByTestId("btn-action");
        expect(button).toBeDisabled();
        expect(button.className).toContain("bg-[#F3F4F6]");
        expect(button.className).toContain("text-[#9CA3AF]");
        fireEvent.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it("shows a loader when loading", () => {
        render(
            <BorderedButton
                testId="btn-action"
                title="Download"
                onClick={onClick}
                icon={<DummyIcon/>}
                loading
            />
        );

        const button = screen.getByTestId("btn-action");
        expect(button).toBeDisabled();
        expect(button).toHaveAttribute("aria-busy", "true");
        expect(screen.getByTestId("btn-action-loader")).toBeInTheDocument();
    });
});
