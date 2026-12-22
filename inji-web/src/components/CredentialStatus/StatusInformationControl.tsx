import {useTranslation} from "react-i18next";
import {IoInformationCircleOutline} from "react-icons/io5";
import {IconActionButton} from "../Common/Buttons/IconActionButton";
import {useAnchoredPopup} from "../../hooks/useAnchoredPopup";
import {VCStyles} from "../VC/VCStyles";
import {StatusInformationDropdown} from "./StatusInformationDropdown";

export function StatusInformationControl(props: Readonly<{testId: string}>) {
    const {t} = useTranslation("StoredCards", {keyPrefix: "cardView"});
    const statusInfo = useAnchoredPopup();
    const {buttonRef, open, describedBy, onClick, onMouseDown, onKeyDown, onBlur} = statusInfo.buttonProps;

    return (
        <div className={VCStyles.cardView.statusInfoWrap}>
            <IconActionButton
                ref={buttonRef}
                testId={props.testId}
                ariaLabel={t("status.informationTitle")}
                ariaExpanded={open}
                ariaDescribedBy={describedBy}
                className={VCStyles.cardView.statusInfoButton}
                onClick={onClick}
                onMouseDown={onMouseDown}
                onKeyDown={onKeyDown}
                onBlur={onBlur}
                icon={<IoInformationCircleOutline size={16} color="var(--iw-color-grayMedium)"/>}
            />
            {statusInfo.open && (
                <StatusInformationDropdown
                    id={statusInfo.popupId}
                    popupRef={statusInfo.popupRef}
                    onActivate={statusInfo.stopActivation}
                    popupStyle={statusInfo.popupStyle}
                    caretStyle={statusInfo.caretStyle}
                    caretInnerStyle={statusInfo.caretInnerStyle}
                    placement={statusInfo.placement}
                />
            )}
        </div>
    );
}
