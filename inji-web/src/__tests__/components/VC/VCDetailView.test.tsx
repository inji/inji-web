import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {VCDetailView} from "../../../components/VC/VCDetailView";
import {mockUseTranslation} from "../../../test-utils/mockUtils";
import {mockVerifiableCredentials} from "../../../test-utils/mockObjects";
import {WalletCredential} from "../../../types/data";

mockUseTranslation()
jest.mock('../../../components/Preview/PDFViewer', () => ({
  PDFViewer: ({ previewContent } : {
      previewContent: Blob
  }) => (
    <div data-testid="pdf-viewer">{previewContent && previewContent instanceof Blob ? "Test PDF Content" : ""}</div>
  ),
}));

describe('VCDetailView', () => {
  const mockCredential : WalletCredential = mockVerifiableCredentials[0];

  const mockProps = {
    isOpen: true,
    previewContent: new Blob(['Test PDF Content'], { type: "application/pdf" }),
    onClose: jest.fn(),
    onDownload: jest.fn().mockResolvedValue(undefined),
    credential: mockCredential
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should render modal when previewContent is provided', () => {
    render(<VCDetailView {...mockProps} />);

    expect(screen.getByTestId('vc-card-detail-view')).toBeInTheDocument();
    expect(screen.getByTestId('title-credential-type-display-name')).toHaveTextContent('Drivers License');
    const detailViewContent = screen.getByTestId("vc-card-detail-view-content");
    expect(detailViewContent).toBeInTheDocument()
    expect(within(detailViewContent).getByTestId('pdf-viewer')).toHaveTextContent('Test PDF Content');
  });

  it('should not render modal when preview is closed', () => {
    render(<VCDetailView {...({
        isOpen: false,
        previewContent: undefined,
        onClose: jest.fn(),
        onDownload: jest.fn().mockResolvedValue(undefined),
        credential: mockCredential
    })} />);

    expect(screen.queryByTestId('vc-card-detail-view')).not.toBeInTheDocument();
  });

  it('should show the spinning loader while the preview is open and still loading', () => {
    render(<VCDetailView {...({
        ...mockProps,
        isLoading: true,
        previewContent: undefined,
        pendingAction: "view",
    })} />);

    expect(screen.getByTestId('vc-card-detail-view')).toBeInTheDocument();
    expect(screen.getByTestId('vc-preview-loading')).toBeInTheDocument();
    expect(screen.queryByTestId('pdf-viewer')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('btn-preview-download')[0]).toBeDisabled();
  });

  it('should call onClose when close button is clicked', () => {
    render(<VCDetailView {...mockProps} />);

    const closeButton = screen.getByTestId('icon-close');
    fireEvent.click(closeButton);

    expect(mockProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('should stay open when the preview or the area outside it is clicked', () => {
    render(<VCDetailView {...mockProps} />);

    fireEvent.click(screen.getByTestId('vc-card-detail-view'));
    fireEvent.click(screen.getByTestId('vc-card-detail-view-content'));
    fireEvent.click(screen.getByTestId('credential-preview-panel'));

    expect(screen.queryByTestId('btn-back')).not.toBeInTheDocument();
    expect(mockProps.onClose).not.toHaveBeenCalled();
  });

  it('should call onDownload when download button is clicked and hide status when unavailable', async () => {
    render(<VCDetailView {...mockProps} />);

    expect(screen.queryByTestId('credential-preview-status-label')).not.toBeInTheDocument();
    expect(screen.queryByTestId('btn-preview-check-status')).not.toBeInTheDocument();

    // 2 buttons with testId 'btn-preview-download' are rendered - 1 for mobile and 1 for desktop which are hidden based on screen size
    const downloadButton = screen.getAllByTestId('btn-preview-download')[0];
    fireEvent.click(downloadButton);

    expect(mockProps.onDownload).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      // Just ensuring the promise resolves
      expect(mockProps.onDownload).toHaveBeenCalled();
    });
  });

  it('should show status, last checked, and check status when the credential supports status', () => {
    const onCheckStatus = jest.fn();
    const onDelete = jest.fn();
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={onCheckStatus}
        onDelete={onDelete}
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    expect(screen.getByTestId("credential-preview-status-label")).toHaveTextContent("Revoked");
    expect(screen.getByTestId("credential-preview-status-icon")).toHaveStyle({backgroundColor: "#DC2626"});
    expect(screen.getByTestId("credential-preview-status-icon").querySelector("img")).toHaveAttribute("src", "revoked.svg");
    expect(screen.getByTestId("credential-preview-status-info")).toBeInTheDocument();
    expect(screen.getByTestId("credential-preview-last-checked")).toHaveTextContent("Last Checked:");
    expect(screen.getByTestId("credential-preview-last-checked")).toHaveTextContent("20 October 2025, 06:30PM");
    expect(screen.getByTestId("credential-preview-panel")).toBeInTheDocument();
    expect(screen.queryByTestId("btn-download")).not.toBeInTheDocument();

    // Mobile + desktop action buttons share test ids; either triggers the same handlers.
    fireEvent.click(screen.getAllByTestId("btn-preview-download")[0]);
    expect(mockProps.onDownload).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByTestId("btn-preview-check-status")[0]);
    expect(onCheckStatus).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByTestId("btn-preview-delete")[0]);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('should keep the preview open and run actions when Enter or Space is pressed on preview buttons', () => {
    const onCheckStatus = jest.fn();
    const onDelete = jest.fn();
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={onCheckStatus}
        onDelete={onDelete}
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    const downloadButton = screen.getAllByTestId("btn-preview-download")[0];
    downloadButton.focus();
    userEvent.keyboard('{Enter}');
    expect(mockProps.onClose).not.toHaveBeenCalled();
    expect(mockProps.onDownload).toHaveBeenCalledTimes(1);

    const checkStatusButton = screen.getAllByTestId("btn-preview-check-status")[0];
    checkStatusButton.focus();
    userEvent.keyboard(' ');
    expect(mockProps.onClose).not.toHaveBeenCalled();
    expect(onCheckStatus).toHaveBeenCalledTimes(1);

    const deleteButton = screen.getAllByTestId("btn-preview-delete")[0];
    deleteButton.focus();
    userEvent.keyboard('{Enter}');
    expect(mockProps.onClose).not.toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('should hide delete in the preview when onDelete is not provided', () => {
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={jest.fn()}
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    expect(screen.queryByTestId("btn-preview-delete")).not.toBeInTheDocument();
  });

  it('should show the spinning loader in place of the preview status while checking', () => {
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={jest.fn()}
        pendingAction="checkStatus"
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    expect(screen.getByTestId("credential-preview-status-loader")).toHaveTextContent("Loading Status");
    expect(screen.queryByTestId("credential-preview-status-label")).not.toBeInTheDocument();
    expect(screen.getByTestId("credential-preview-last-checked")).toBeInTheDocument();
    expect(screen.getAllByTestId("btn-preview-check-status")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-download")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-check-status-loader")[0]).toBeInTheDocument();
  });

  it('should disable preview action buttons while deleting', () => {
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={jest.fn()}
        onDelete={jest.fn()}
        pendingAction="delete"
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    expect(screen.getAllByTestId("btn-preview-delete")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-check-status")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-download")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-delete-loader")[0]).toBeInTheDocument();
  });

  it('should disable preview action buttons while downloading', () => {
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={jest.fn()}
        onDelete={jest.fn()}
        pendingAction="download"
        credential={{
          ...mockCredential,
          statusChecks: [{purpose: "revocation", valid: false}],
          lastCheckedAt: new Date(2025, 9, 20, 18, 30, 0).toISOString(),
        }}
      />
    );

    expect(screen.getAllByTestId("btn-preview-delete")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-check-status")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-download")[0]).toBeDisabled();
    expect(screen.getAllByTestId("btn-preview-download-loader")[0]).toBeInTheDocument();
  });

  it('should show valid status in the preview when there is no status list', () => {
    render(
      <VCDetailView
        {...mockProps}
        onCheckStatus={jest.fn()}
        credential={{
          ...mockCredential,
          statusChecks: [],
          lastCheckedAt: "2026-11-25T05:09:11.190114Z",
          isExpired: false,
        }}
      />
    );

    expect(screen.getByTestId("credential-preview-status-label")).toHaveTextContent("Valid");
    expect(screen.queryByTestId("btn-download")).not.toBeInTheDocument();
  });

  it('should pass credential title to modal', () => {
    render(
      <VCDetailView
        {...mockProps}
      />
    );

    expect(screen.getByTestId('title-credential-type-display-name')).toHaveTextContent('Drivers License');
  });
});