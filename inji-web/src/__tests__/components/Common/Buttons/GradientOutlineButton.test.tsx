import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import "@testing-library/jest-dom";
import {GradientOutlineButton} from "../../../../components/Common/Buttons/GradientOutlineButton";

const DummyIcon = ({gradient, testId, ...props}: {
    gradient?: boolean;
    testId?: string;
} & React.SVGProps<SVGSVGElement>) => (
    <svg data-testid={testId} data-gradient={gradient ? "true" : "false"} {...props}/>
);

describe("GradientOutlineButton", () => {
    const onClick = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("renders gradient variant with gradient icon and label", () => {
        render(
            <GradientOutlineButton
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

    it("renders danger variant with a single icon", () => {
        render(
            <GradientOutlineButton
                testId="btn-delete"
                title="Delete"
                variant="danger"
                onClick={onClick}
                icon={<DummyIcon/>}
                iconTestId="icon-delete"
            />
        );

        expect(screen.getByTestId("btn-delete")).toHaveTextContent("Delete");
        expect(screen.getByTestId("icon-delete")).toBeInTheDocument();
        expect(screen.queryByTestId("icon-delete-hover")).not.toBeInTheDocument();
    });

    it("calls onClick when pressed", () => {
        render(
            <GradientOutlineButton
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
            <GradientOutlineButton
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
            <GradientOutlineButton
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
