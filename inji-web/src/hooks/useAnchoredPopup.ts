import {CSSProperties, FocusEvent, KeyboardEvent, SyntheticEvent, useEffect, useId, useLayoutEffect, useRef, useState} from "react";

const POPUP_OPEN_EVENT = "inji-anchored-popup-open";
const VIEWPORT_MARGIN = 16;
const ANCHOR_OFFSET = 16;
const POPUP_GAP = 8;
const CARET_OUTER_HALF_WIDTH = 8;
const CARET_INNER_OFFSET = 2;
const FALLBACK_POPUP_WIDTH = 288;
const FALLBACK_POPUP_HEIGHT = 240;

export type PopupPlacement = "above" | "below";

type PopupPosition = {
    top: number;
    left: number;
    caretLeft: number;
    placement: PopupPlacement;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const getPopupWidth = (popup: HTMLDivElement) => {
    const measuredWidth = popup.getBoundingClientRect().width || popup.offsetWidth;
    if (measuredWidth > 0) {
        return measuredWidth;
    }
    return Math.min(FALLBACK_POPUP_WIDTH, Math.max(0, window.innerWidth - VIEWPORT_MARGIN * 2));
};

const getPopupHeight = (popup: HTMLDivElement) => {
    const measuredHeight = popup.getBoundingClientRect().height || popup.offsetHeight;
    return measuredHeight > 0 ? measuredHeight : FALLBACK_POPUP_HEIGHT;
};

const getViewportBounds = () => {
    const header = document.querySelector("header");
    const footer = document.querySelector('[data-testid="Footer-Container"]');
    const top = Math.max(
        VIEWPORT_MARGIN,
        header ? header.getBoundingClientRect().bottom + POPUP_GAP : VIEWPORT_MARGIN
    );
    const bottom = Math.min(
        window.innerHeight - VIEWPORT_MARGIN,
        footer ? footer.getBoundingClientRect().top - POPUP_GAP : window.innerHeight - VIEWPORT_MARGIN
    );

    return {top, bottom: Math.max(top, bottom)};
};

const getPopupPosition = (anchor: HTMLButtonElement, popup: HTMLDivElement): PopupPosition => {
    const anchorRect = anchor.getBoundingClientRect();
    const popupWidth = getPopupWidth(popup);
    const popupHeight = getPopupHeight(popup);
    const {top: minTop, bottom: maxBottom} = getViewportBounds();
    const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - popupWidth - VIEWPORT_MARGIN);
    const left = clamp(anchorRect.left - ANCHOR_OFFSET, VIEWPORT_MARGIN, maxLeft);
    const caretLeft = clamp(
        anchorRect.left + anchorRect.width / 2 - left - CARET_OUTER_HALF_WIDTH,
        CARET_OUTER_HALF_WIDTH,
        Math.max(CARET_OUTER_HALF_WIDTH, popupWidth - VIEWPORT_MARGIN - CARET_OUTER_HALF_WIDTH)
    );
    const spaceBelow = maxBottom - (anchorRect.bottom + POPUP_GAP);
    const spaceAbove = (anchorRect.top - POPUP_GAP) - minTop;
    const placement: PopupPlacement =
        spaceBelow < popupHeight && spaceAbove > spaceBelow ? "above" : "below";
    const unclampedTop = placement === "above"
        ? anchorRect.top - POPUP_GAP - popupHeight
        : anchorRect.bottom + POPUP_GAP;
    const maxTop = Math.max(minTop, maxBottom - popupHeight);

    return {
        top: clamp(unclampedTop, minTop, maxTop),
        left,
        caretLeft,
        placement,
    };
};

export function useAnchoredPopup() {
    const popupId = useId();
    const popupRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [popupPosition, setPopupPosition] = useState<PopupPosition | null>(null);

    const stopActivation = (event: SyntheticEvent) => {
        event.stopPropagation();
    };

    const toggle = (event: SyntheticEvent) => {
        stopActivation(event);
        if (!open) {
            document.dispatchEvent(new CustomEvent(POPUP_OPEN_EVENT, {detail: popupId}));
        }
        setOpen((current) => !current);
    };

    const close = () => {
        setOpen(false);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        stopActivation(event);
        if (event.key === "Escape") {
            close();
        }
    };

    const onBlur = (event: FocusEvent<HTMLButtonElement>) => {
        const next = event.relatedTarget as Node | null;
        if (next &&
            !event.currentTarget.contains(next) &&
            !popupRef.current?.contains(next)) {
            close();
        }
    };

    useEffect(() => {
        const closeWhenAnotherOpens = (event: Event) => {
            if ((event as CustomEvent<string>).detail !== popupId) {
                close();
            }
        };
        document.addEventListener(POPUP_OPEN_EVENT, closeWhenAnotherOpens);
        return () => document.removeEventListener(POPUP_OPEN_EVENT, closeWhenAnotherOpens);
    }, [popupId]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const closeOnOutsideClick = (event: MouseEvent) => {
            const target = event.target as Node;
            if (popupRef.current?.contains(target) || buttonRef.current?.contains(target)) {
                return;
            }
            close();
        };

        document.addEventListener("mousedown", closeOnOutsideClick);
        return () => document.removeEventListener("mousedown", closeOnOutsideClick);
    }, [open]);

    useLayoutEffect(() => {
        if (!open) {
            setPopupPosition(null);
            return;
        }

        const updatePosition = () => {
            if (!buttonRef.current || !popupRef.current) {
                return;
            }
            setPopupPosition(getPopupPosition(buttonRef.current, popupRef.current));
        };

        updatePosition();
        window.addEventListener("resize", updatePosition);
        window.addEventListener("scroll", updatePosition, true);
        return () => {
            window.removeEventListener("resize", updatePosition);
            window.removeEventListener("scroll", updatePosition, true);
        };
    }, [open]);

    const popupStyle: CSSProperties = {
        top: popupPosition?.top ?? 0,
        left: popupPosition?.left ?? VIEWPORT_MARGIN,
        visibility: popupPosition ? "visible" : "hidden",
    };

    const caretStyle: CSSProperties = {
        left: popupPosition?.caretLeft ?? 15,
    };

    const caretInnerStyle: CSSProperties = {
        left: (popupPosition?.caretLeft ?? 15) + CARET_INNER_OFFSET,
    };

    return {
        open,
        close,
        popupId,
        popupRef,
        popupStyle,
        caretStyle,
        caretInnerStyle,
        placement: popupPosition?.placement ?? "below",
        stopActivation,
        buttonProps: {
            open,
            describedBy: open ? popupId : undefined,
            buttonRef,
            onClick: toggle,
            onMouseDown: stopActivation,
            onKeyDown,
            onBlur,
        },
    };
}
