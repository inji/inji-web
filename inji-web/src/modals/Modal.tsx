import React, {Fragment} from 'react';
import ReactDOM from 'react-dom';
import BackArrowIcon from "../assets/BackArrowIcon.svg";
import CloseIcon from "../assets/CloseIcon.svg";
import {IconActionButton} from "../components/Common/Buttons/IconActionButton";
import {PageTitle} from "../components/Common/PageTitle/PageTitle";
import {Clickable} from "../components/Common/Clickable";
import {Separator} from "../components/Common/Separator";
import {ModalStyles} from "./ModalStyles";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    titleTestId?: string;
    children: React.ReactNode;
    action?: React.ReactNode;
    size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
    testId: string;
    closeOnBackdropClick?: boolean;
    showBackButton?: boolean;
}

/**
 * Modal component that renders a dialog box with a backdrop.
 * Features:
 * 1. Renders provided title with back arrow and on close as header
 *    Renders the provided children
 *    If action is provided
 *      - action is sticky floatable for large screens
 *      - container block for smaller screens
 * 2. Serves a responsive modal which can be used to wrap any content as per need
 */
export const Modal: React.FC<ModalProps> = ({isOpen, onClose, children, action, title, size, testId, titleTestId, closeOnBackdropClick = true, showBackButton = true}) => {
    if (!isOpen) return null;

    const modalSize = size ? `min-h-${size}` : "h-[83vh] w-[calc(100vw-1rem)] sm:w-[70vw] sm:h-[80vh]"
    const handleBackdropClick = () => {
        if (closeOnBackdropClick) {
            onClose();
        }
    };
    const keepDialogOpen = (event: React.SyntheticEvent) => {
        event.stopPropagation();
    };

    return ReactDOM.createPortal(
        <Clickable
            className={ModalStyles.modal.overlay}
            onClick={handleBackdropClick}
            testId={testId}
        >
            <dialog
                className={`${ModalStyles.modal.container} ${modalSize}`}
                aria-modal="true"
                open
                onClick={closeOnBackdropClick ? undefined : keepDialogOpen}
                onKeyDown={closeOnBackdropClick ? undefined : keepDialogOpen}
                onClose={onClose}
                onCancel={onClose}
            >
                {
                    title && (
                        <Fragment>
                            <div className={ModalStyles.modal.header.wrapper}>
                                {showBackButton ? (
                                    <IconActionButton
                                        onClick={onClose}
                                        testId={"btn-back"}
                                        icon={<img data-testid="icon-back-arrow" src={BackArrowIcon} alt="Back Arrow"/>}
                                    />
                                ) : (
                                    <span className="h-9 w-9 shrink-0" aria-hidden="true"/>
                                )}
                                <PageTitle value={title} testId={titleTestId ?? `title-${testId}`}/>
                                <IconActionButton
                                    testId={"btn-close"}
                                    stopPropagation
                                    onClick={onClose}
                                    className={ModalStyles.modal.header.closeButton}
                                    icon={<img data-testid="icon-close" src={CloseIcon} alt="Close"/>}
                                />
                            </div>
                            <Separator className={ModalStyles.modal.separator}/>
                        </Fragment>
                    )
                }

                <div className={ModalStyles.modal.content.wrapper}>
                    <div className={ModalStyles.modal.content.container} data-testid={`${testId}-content`}>
                        {children}
                    </div>

                    {action && (
                        <div className={ModalStyles.modal.action}>
                            {action}
                        </div>
                    )}
                </div>
            </dialog>
        </Clickable>,
        document.body
    );
};