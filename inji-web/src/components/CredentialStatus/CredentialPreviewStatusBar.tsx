import React from "react";
import {useTranslation} from "react-i18next";
import {CredentialStatusCheck} from "../../types/data";
import {formatPreviewLastChecked} from "../../utils/dateUtils";
import {resolveCredentialStatus} from "../../utils/credentialStatus";
import {BorderedButton} from "../Common/Buttons/BorderedButton";
import {DeleteIcon} from "../Common/Icons/DeleteIcon";
import {DownloadIcon} from "../Common/Icons/DownloadIcon";
import {ReloadIcon} from "../Common/Icons/ReloadIcon";
import {VCStyles} from "../VC/VCStyles";
import {CredentialStatusIcon} from "./CredentialStatusIcon";
import {CredentialStatusLoading} from "./CredentialStatusLoading";
import {StatusInformationControl} from "./StatusInformationControl";

export type PreviewPendingAction = "download" | "checkStatus" | "delete" | "view";

export function CredentialPreviewStatusBar(props: Readonly<{
    statusChecks?: CredentialStatusCheck[] | null;
    lastCheckedAt?: string | null;
    isExpired?: boolean | null;
    onDownload: () => void;
    onCheckStatus?: () => void;
    onDelete?: () => void;
    pendingAction?: PreviewPendingAction;
    children: React.ReactNode;
}>) {
    const {t, i18n} = useTranslation("StoredCards", {keyPrefix: "cardView"});
    const status = resolveCredentialStatus(props.statusChecks, props.isExpired, props.lastCheckedAt);
    const lastChecked = props.lastCheckedAt
        ? formatPreviewLastChecked(props.lastCheckedAt, i18n.language)
        : "";
    const pendingAction = props.pendingAction;
    const isCheckingStatus = pendingAction === "checkStatus";
    const isDeleting = pendingAction === "delete";
    const isDownloading = pendingAction === "download";
    const actionsDisabled = pendingAction != null;

    const keepPreviewOpen = (event: React.SyntheticEvent) => {
        event.stopPropagation();
    };

    const renderActionButtons = () => (
        <>
            <BorderedButton
                testId="btn-preview-download"
                title={t("download")}
                icon={<DownloadIcon testId="icon-preview-download"/>}
                iconTestId="icon-preview-download"
                className="flex-1 px-3 py-2.5 sm:w-auto sm:flex-initial sm:px-4 sm:py-2"
                disabled={actionsDisabled}
                loading={isDownloading}
                onClick={(event) => {
                    keepPreviewOpen(event);
                    props.onDownload();
                }}
            />
            {props.onCheckStatus && (
                <BorderedButton
                    testId="btn-preview-check-status"
                    title={t("status.check")}
                    icon={<ReloadIcon testId="icon-preview-check-status"/>}
                    iconTestId="icon-preview-check-status"
                    className="flex-1 px-3 py-2.5 sm:w-auto sm:flex-initial sm:px-4 sm:py-2"
                    disabled={actionsDisabled}
                    loading={isCheckingStatus}
                    onClick={(event) => {
                        keepPreviewOpen(event);
                        props.onCheckStatus?.();
                    }}
                />
            )}
        </>
    );

    const renderDeleteButton = () => {
        if (!props.onDelete) {
            return null;
        }
        return (
            <BorderedButton
                testId="btn-preview-delete"
                title={t("menu.delete")}
                icon={<DeleteIcon testId="icon-preview-delete"/>}
                iconTestId="icon-preview-delete"
                className="!w-[130px]"
                disabled={actionsDisabled}
                loading={isDeleting}
                onClick={(event) => {
                    keepPreviewOpen(event);
                    props.onDelete?.();
                }}
            />
        );
    };

    return (
        <div
            className={VCStyles.cardView.previewLayout}
            data-testid="credential-preview-status"
            aria-busy={actionsDisabled || undefined}
            onClick={keepPreviewOpen}
            onKeyDown={keepPreviewOpen}
        >
            <div className={VCStyles.cardView.previewStatusHeader}>
                <div className="min-w-0 flex-1">
                    <div className={VCStyles.cardView.previewStatusLine} role="status">
                        {isCheckingStatus ? (
                            <CredentialStatusLoading testId="credential-preview-status-loader"/>
                        ) : (
                            <div className="flex items-center gap-1.5">
                                {status && (
                                    <>
                                        <p className={VCStyles.cardView.previewStatusPrefix}>{t("status.label")}</p>
                                        <CredentialStatusIcon status={status} testId="credential-preview-status-icon"/>
                                        <p
                                            className={VCStyles.cardView.statusInfoTitle}
                                            data-testid="credential-preview-status-label"
                                        >
                                            {t(`status.${status}`)}
                                        </p>
                                        <StatusInformationControl testId="credential-preview-status-info"/>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                    {lastChecked && (
                        <p
                            className={VCStyles.cardView.previewLastChecked}
                            data-testid="credential-preview-last-checked"
                        >
                            <span className="block">{t("status.lastCheckedLabel")}</span>
                            <span>{lastChecked}</span>
                        </p>
                    )}
                </div>
                <div className={VCStyles.cardView.previewHeaderActions}>
                    {props.onDelete && (
                        <div className={VCStyles.cardView.previewDeleteMobile}>
                            {renderDeleteButton()}
                        </div>
                    )}
                    <div className={VCStyles.cardView.previewActionsDesktop}>
                        {renderActionButtons()}
                    </div>
                </div>
            </div>

            <section
                className={VCStyles.cardView.previewPanel}
                data-testid="credential-preview-panel"
            >
                <div className={VCStyles.cardView.previewScrollArea}>
                    {props.children}
                </div>
            </section>

            <div className={VCStyles.cardView.previewActionsMobile}>
                {renderActionButtons()}
            </div>
            {props.onDelete && (
                <div className={VCStyles.cardView.previewDeleteDesktop}>
                    {renderDeleteButton()}
                </div>
            )}
        </div>
    );
}
