import { SolidButton } from "../components/Common/Buttons/SolidButton";
import { BorderedButton } from "../components/Common/Buttons/BorderedButton";
import { ModalStyles } from "./ModalStyles";

export interface LeaveConfirmationModalContentProps {
    title: string;
    description: string;
    confirmBtnTitle: string;
    cancelBtnTitle: string;
    confirmLeave: () => void;
    cancelLeave: () => void;
}

export function LeaveConfirmationModalContent({
    title,
    description,
    confirmBtnTitle,
    cancelBtnTitle,
    confirmLeave,
    cancelLeave,
}: LeaveConfirmationModalContentProps) {
    return (
        <div className={ModalStyles.leaveConfirmationModal.container}>
            <h2 className={ModalStyles.leaveConfirmationModal.title}>{title}</h2>
            <p className={ModalStyles.leaveConfirmationModal.description}>
                {description}
            </p>
            <SolidButton
                testId="LeaveConfirmationModal-LeaveButton"
                onClick={() => confirmLeave()}
                title={confirmBtnTitle}
                className={ModalStyles.leaveConfirmationModal.leaveButton}
            />
            <BorderedButton
                testId="closeBackPopup"
                onClick={() => cancelLeave()}
                title={cancelBtnTitle}
                fullWidth
                className={ModalStyles.leaveConfirmationModal.goBackButton}
            />
        </div>
    );
}
