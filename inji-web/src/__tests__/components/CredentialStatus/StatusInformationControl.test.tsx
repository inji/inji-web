import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {StatusInformationControl} from "../../../components/CredentialStatus/StatusInformationControl";

let mockLanguage = "en";

jest.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key,
        i18n: {
            get language() {
                return mockLanguage;
            },
        },
    }),
    initReactI18next: {
        type: "3rdParty",
        init: jest.fn(),
    },
}));

const originalRect = HTMLElement.prototype.getBoundingClientRect;
const originalInnerWidth = window.innerWidth;
const originalInnerHeight = window.innerHeight;

const mockRect = (left: number, top: number, width: number, height: number): DOMRect => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
} as DOMRect);

describe("StatusInformationControl viewport positioning", () => {
    let anchorLeft = 200;
    let anchorTop = 80;

    beforeEach(() => {
        mockLanguage = "en";
        anchorLeft = 200;
        anchorTop = 80;
        Object.defineProperty(window, "innerWidth", {configurable: true, writable: true, value: 320});
        Object.defineProperty(window, "innerHeight", {configurable: true, writable: true, value: 768});
        HTMLElement.prototype.getBoundingClientRect = function () {
            const testId = this.getAttribute?.("data-testid");
            if (testId === "credential-status-info") {
                return mockRect(anchorLeft, anchorTop, 16, 16);
            }
            if (testId === "credential-status-information") {
                return mockRect(0, 0, 288, 240);
            }
            return originalRect.call(this);
        };
    });

    afterEach(() => {
        HTMLElement.prototype.getBoundingClientRect = originalRect;
        Object.defineProperty(window, "innerWidth", {configurable: true, writable: true, value: originalInnerWidth});
        Object.defineProperty(window, "innerHeight", {configurable: true, writable: true, value: originalInnerHeight});
    });

    it("clamps the popup inside a narrow viewport", () => {
        render(<StatusInformationControl testId="credential-status-info"/>);

        fireEvent.click(screen.getByTestId("credential-status-info"));

        const popup = screen.getByTestId("credential-status-information");
        expect(popup).toHaveStyle({left: "16px", top: "104px", visibility: "visible"});
        expect(screen.getByTestId("credential-status-information-arrow")).toHaveStyle({left: "184px"});
    });

    it("keeps the default offset when the popup already fits", () => {
        Object.defineProperty(window, "innerWidth", {configurable: true, writable: true, value: 1024});
        render(<StatusInformationControl testId="credential-status-info"/>);

        fireEvent.click(screen.getByTestId("credential-status-info"));

        expect(screen.getByTestId("credential-status-information")).toHaveStyle({left: "184px", top: "104px"});
        expect(screen.getByTestId("credential-status-information-arrow")).toHaveStyle({left: "16px"});
    });

    it("recalculates the popup position when the anchor moves", () => {
        Object.defineProperty(window, "innerWidth", {configurable: true, writable: true, value: 1024});
        render(<StatusInformationControl testId="credential-status-info"/>);

        fireEvent.click(screen.getByTestId("credential-status-info"));
        expect(screen.getByTestId("credential-status-information")).toHaveStyle({left: "184px"});

        anchorLeft = 240;
        fireEvent.scroll(window);

        expect(screen.getByTestId("credential-status-information")).toHaveStyle({left: "224px"});
        expect(screen.getByTestId("credential-status-information-arrow")).toHaveStyle({left: "16px"});
    });

    it("opens the popup above the icon when the last card is near the bottom", () => {
        Object.defineProperty(window, "innerWidth", {configurable: true, writable: true, value: 1024});
        Object.defineProperty(window, "innerHeight", {configurable: true, writable: true, value: 400});
        anchorLeft = 200;
        anchorTop = 300;
        render(<StatusInformationControl testId="credential-status-info"/>);

        fireEvent.click(screen.getByTestId("credential-status-info"));

        expect(screen.getByTestId("credential-status-information")).toHaveStyle({
            top: "52px",
            visibility: "visible",
        });
        expect(screen.getByTestId("credential-status-information-arrow")).toHaveClass("-bottom-[10px]");
    });

    it("closes the popup when keyboard focus leaves the info button", async () => {
        render(
            <>
                <button type="button" data-testid="focus-before">Before</button>
                <StatusInformationControl testId="credential-status-info"/>
            </>
        );

        fireEvent.click(screen.getByTestId("credential-status-info"));
        expect(screen.getByTestId("credential-status-information")).toBeInTheDocument();

        screen.getByTestId("credential-status-info").focus();
        await userEvent.tab({shift: true});

        expect(screen.getByTestId("focus-before")).toHaveFocus();
        expect(screen.queryByTestId("credential-status-information")).not.toBeInTheDocument();
    });

    it("keeps the popup open when the popup itself is clicked", () => {
        render(<StatusInformationControl testId="credential-status-info"/>);

        fireEvent.click(screen.getByTestId("credential-status-info"));
        fireEvent.mouseDown(screen.getByTestId("credential-status-information"));
        fireEvent.click(screen.getByTestId("credential-status-information"));

        expect(screen.getByTestId("credential-status-information")).toBeInTheDocument();
    });

    it("sets rtl direction on the body-portaled popup for Arabic", () => {
        mockLanguage = "ar";
        render(
            <div dir="rtl">
                <StatusInformationControl testId="credential-status-info"/>
            </div>
        );

        fireEvent.click(screen.getByTestId("credential-status-info"));

        const popup = screen.getByTestId("credential-status-information");
        expect(popup.parentElement).toBe(document.body);
        expect(popup).toHaveAttribute("dir", "rtl");
    });
});
