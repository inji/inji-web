import React from "react";
import {createPortal} from "react-dom";
import {useTranslation} from "react-i18next";
import {CredentialCardStatus} from "../../utils/credentialStatus";
import {PopupPlacement} from "../../hooks/useAnchoredPopup";
import {getDirCurrentLanguage} from "../../utils/i18n";
import {VCStyles} from "../VC/VCStyles";
import {CredentialStatusIcon} from "./CredentialStatusIcon";

const STATUS_INFORMATION_ENTRIES: CredentialCardStatus[] = ["valid", "pending", "expired", "suspended", "revoked"];

export function StatusInformationDropdown(props: Readonly<{
    id: string;
    popupRef: React.Ref<HTMLDivElement>;
    onActivate: (event: React.SyntheticEvent) => void;
    popupStyle?: React.CSSProperties;
    caretStyle?: React.CSSProperties;
    caretInnerStyle?: React.CSSProperties;
    placement?: PopupPlacement;
}>) {
    const {t, i18n} = useTranslation("StoredCards", {keyPrefix: "cardView"});
    const isAbove = props.placement === "above";
    const dir = getDirCurrentLanguage(i18n.language);

    return createPortal(
        <div
            ref={props.popupRef}
            id={props.id}
            role="tooltip"
            dir={dir}
            className={VCStyles.cardView.statusInfoPopup}
            style={props.popupStyle}
            data-testid="credential-status-information"
            onClick={props.onActivate}
            onMouseDown={props.onActivate}
        >
            <div
                className={isAbove ? VCStyles.cardView.statusInfoCaretOuterAbove : VCStyles.cardView.statusInfoCaretOuter}
                style={props.caretStyle}
                data-testid="credential-status-information-arrow"
            />
            <div
                className={isAbove ? VCStyles.cardView.statusInfoCaretInnerAbove : VCStyles.cardView.statusInfoCaretInner}
                style={props.caretInnerStyle}
            />
            <div className={VCStyles.cardView.statusInfoPopupBody}>
                <p className={VCStyles.cardView.statusInfoTitle}>{t("status.informationTitle")}</p>
                <div>
                    {STATUS_INFORMATION_ENTRIES.map((status) => (
                        <div key={status} className={VCStyles.cardView.statusInfoItem}>
                            <div className="flex items-center gap-1.5">
                                <CredentialStatusIcon status={status} testId={`credential-status-popup-icon-${status}`}/>
                                <span className={VCStyles.cardView.statusInfoItemTitle}>
                                    {t(`status.${status}`)}
                                </span>
                            </div>
                            <p className={VCStyles.cardView.statusInfoItemBody}>
                                {t(`status.info.${status}`)}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>,
        document.body
    );
}
