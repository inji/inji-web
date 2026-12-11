import {WalletCredential} from "../../types/data";
import {Modal} from "../../modals/Modal";
import {PDFViewer} from "../Preview/PDFViewer";
import React from "react";
import {
    CredentialPreviewStatusBar,
    PreviewPendingAction,
} from "../CredentialStatus/CredentialPreviewStatusBar";

export function VCDetailView(props: Readonly<{
    previewContent: Blob,
    onClose: () => void,
    onDownload: () => Promise<void>,
    onCheckStatus?: () => void,
    onDelete?: () => void,
    pendingAction?: PreviewPendingAction,
    credential: WalletCredential
}>) {
    return <Modal isOpen={!!props.previewContent}
                  onClose={props.onClose}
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
            <PDFViewer
                previewContent={props.previewContent}
            />
        </CredentialPreviewStatusBar>
    </Modal>;
}
