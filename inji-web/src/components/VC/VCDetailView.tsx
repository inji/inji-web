import {WalletCredential} from "../../types/data";
import {Modal} from "../../modals/Modal";
import {PDFViewer} from "../Preview/PDFViewer";
import React from "react";
import {
    CredentialPreviewStatusBar,
    PreviewPendingAction,
} from "../CredentialStatus/CredentialPreviewStatusBar";
import {SpinningLoader} from "../Common/SpinningLoader";
import {VCStyles} from "./VCStyles";

export function VCDetailView(props: Readonly<{
    isOpen: boolean,
    isLoading?: boolean,
    previewContent?: Blob,
    onClose: () => void,
    onDownload: () => Promise<void>,
    onCheckStatus?: () => void,
    onDelete?: () => void,
    pendingAction?: PreviewPendingAction,
    credential: WalletCredential
}>) {
    const showPreview = !!props.previewContent && !props.isLoading;

    return <Modal isOpen={props.isOpen}
                  onClose={props.onClose}
                  closeOnBackdropClick={false}
                  showBackButton={false}
                  title={props.credential.credentialTypeDisplayName}
                  testId={"vc-card-detail-view"}
                  titleTestId={"credential-type-display-name"}
    >
        <CredentialPreviewStatusBar
            statusChecks={props.credential.statusChecks}
            lastCheckedAt={props.credential.lastCheckedAt}
            isExpired={props.credential.isExpired}
            onDownload={() => {
                void props.onDownload();
            }}
            onCheckStatus={props.onCheckStatus}
            onDelete={props.onDelete}
            pendingAction={props.pendingAction}
        >
            {showPreview ? (
                <PDFViewer previewContent={props.previewContent!}/>
            ) : (
                <div
                    className={VCStyles.cardView.previewLoading}
                    data-testid="vc-preview-loading"
                >
                    <SpinningLoader/>
                </div>
            )}
        </CredentialPreviewStatusBar>
    </Modal>;
}
