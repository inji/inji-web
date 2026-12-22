import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import "@testing-library/jest-dom";
import {IconActionButton} from "../../../../components/Common/Buttons/IconActionButton";

describe("IconActionButton", () => {
    it("renders the provided icon and calls onClick", () => {
        const onClick = jest.fn();
        render(
            <IconActionButton
                testId="btn-icon"
                ariaLabel="Close"
                className="p-2"
                onClick={onClick}
                icon={<span data-testid="inner-icon">X</span>}
            />
        );

        const button = screen.getByTestId("btn-icon");
        expect(button).toHaveAttribute("aria-label", "Close");
        expect(button).toHaveClass("p-2");
        expect(screen.getByTestId("inner-icon")).toBeInTheDocument();

        fireEvent.click(button);
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("stops click propagation when stopPropagation is true", () => {
        const parentClick = jest.fn();
        const buttonClick = jest.fn();

        render(
            <div onClick={parentClick}>
                <IconActionButton
                    testId="btn-stop"
                    stopPropagation
                    onClick={buttonClick}
                    icon={<span>X</span>}
                />
            </div>
        );

        fireEvent.click(screen.getByTestId("btn-stop"));
        expect(buttonClick).toHaveBeenCalledTimes(1);
        expect(parentClick).not.toHaveBeenCalled();
    });

    it("forwards ref to the underlying button element", () => {
        const ref = React.createRef<HTMLButtonElement>();
        render(<IconActionButton ref={ref} testId="btn-ref" icon={<span>i</span>}/>);
        expect(ref.current).toBe(screen.getByTestId("btn-ref"));
    });
});
