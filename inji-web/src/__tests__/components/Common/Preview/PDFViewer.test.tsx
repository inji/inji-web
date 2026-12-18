import React from 'react';
import {render, screen, waitFor, within} from '@testing-library/react';
import {PDFViewer} from '../../../../components/Preview/PDFViewer';

const mockPdfEvents = {
    document: 'ok' as 'ok' | 'error',
    page: 'pending' as 'pending' | 'ready' | 'error',
};

jest.mock('react-pdf', () => {
    const React = require('react');

    return {
        pdfjs: {
            version: 'mock-version',
            GlobalWorkerOptions: {
                workerSrc: 'mock-worker.js',
            },
        },

        Document: ({
                       file,
                       onLoadSuccess,
                       onLoadError,
                       loading,
                       children,
                   }: {
            file: any;
            onLoadSuccess?: (arg: { numPages: number }) => void;
            onLoadError?: (error: Error) => void;
            loading?: React.ReactNode;
            children: React.ReactNode;
        }) => {
            const [failure, setFailure] = React.useState<string | null>(null);
            React.useEffect(() => {
                if (mockPdfEvents.document === 'error') {
                    onLoadError?.(new Error('Failed to load PDF file.'));
                    setFailure('Failed to load PDF file.');
                    return;
                }
                onLoadSuccess?.({numPages: 1});
            }, [file]);
            return (
                <div data-testid="pdf-viewer" data-file={JSON.stringify(file)}>
                    {failure ?? (loading || <div data-testid="spinning-loader">Loading PDF...</div>)}
                    {failure ? null : children}
                </div>
            );
        },

        Page: ({
                   pageNumber,
                   width,
                   height,
                   scale,
                   renderTextLayer,
                   renderAnnotationLayer,
                   onRenderError,
                   onRenderSuccess,
               }: {
            pageNumber: number;
            width?: number;
            height?: number;
            scale?: number;
            renderTextLayer?: boolean;
            renderAnnotationLayer?: boolean;
            onRenderError?: (error: Error) => void;
            onRenderSuccess?: () => void;
        }) => {
            const [failure, setFailure] = React.useState<string | null>(null);
            React.useEffect(() => {
                if (mockPdfEvents.page === 'error') {
                    onRenderError?.(new Error('Failed to render the page.'));
                    setFailure('Failed to render the page.');
                    return;
                }
                if (mockPdfEvents.page === 'ready') {
                    onRenderSuccess?.();
                }
            }, [pageNumber]);
            return (
                <div
                    data-testid="pdf-page"
                    data-page-number={pageNumber}
                    data-width={width}
                    data-height={height}
                    data-scale={scale}
                    data-render-text-layer={renderTextLayer ? 'true' : 'false'}
                    data-render-annotation-layer={renderAnnotationLayer ? 'true' : 'false'}
                >
                    {failure ?? `Page ${pageNumber}`}
                </div>
            );
        },
    };
});

jest.mock('../../../../components/Common/SpinningLoader', () => ({
    SpinningLoader: () => <div data-testid="spinning-loader">Loading PDF...</div>
}));

describe('PDFViewer Component', () => {
    const mockObjectUrl = "blob:http://localhost:3000/mock-pdf-url";

    // Save the original implementation
    const originalURL = URL;

    afterAll(() => {
        // Restore the original implementation
        URL.createObjectURL = originalURL.createObjectURL;
        URL.revokeObjectURL = originalURL.revokeObjectURL;
    });

    const originalResizeObserver = global.ResizeObserver;

    beforeEach(() => {
        jest.clearAllMocks();
        mockPdfEvents.document = 'ok';
        mockPdfEvents.page = 'pending';

        URL.createObjectURL = jest.fn(() => mockObjectUrl);
        URL.revokeObjectURL = jest.fn();
        global.ResizeObserver = originalResizeObserver;
    });

    const mockPdfBlob = new Blob(['PDF content'], {type: 'application/pdf'});

    it('renders correctly and matches snapshot', () => {
        const {container} = render(<PDFViewer previewContent={mockPdfBlob}/>);
        expect(container).toMatchSnapshot();
    });

    it('renders the PDF Viewer component with correct props', () => {
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        const viewer = screen.getByTestId('pdf-viewer');
        expect(viewer).toBeInTheDocument();
        expect(viewer).toHaveAttribute('data-file', "\"blob:http://localhost:3000/mock-pdf-url\"");
    });

    it('keeps the spinning loader centered until the PDF page is drawn', () => {
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        const loader = screen.getByTestId('pdf-viewer-loading');
        expect(loader).toHaveClass('items-center', 'justify-center', 'min-h-[360px]');
        expect(within(loader).getAllByTestId('spinning-loader')[0]).toBeInTheDocument();
        expect(within(loader).getAllByText('Loading PDF...')[0]).toBeInTheDocument();
    });

    it('passes the correct URL to the Viewer component', () => {
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        const viewer = screen.getByTestId('pdf-viewer');
        expect(viewer).toHaveAttribute('data-file', "\"blob:http://localhost:3000/mock-pdf-url\"");
    });

    function useWidePreview() {
        global.ResizeObserver = class {
            private callback: ResizeObserverCallback;

            constructor(callback: ResizeObserverCallback) {
                this.callback = callback;
            }

            observe() {
                this.callback([
                    {contentRect: {width: 400, height: 800}} as ResizeObserverEntry,
                ], this as unknown as ResizeObserver);
            }

            unobserve() {
            }

            disconnect() {
            }
        } as unknown as typeof ResizeObserver;
    }

    function expectFailureVisible(message: string) {
        expect(screen.queryByTestId('pdf-viewer-loading')).not.toBeInTheDocument();
        expect(screen.getByText(message)).toBeInTheDocument();
        expect(screen.getByTestId('pdf-viewer').parentElement).not.toHaveClass('overflow-hidden');
    }

    it('shows a PDF load failure instead of the spinner', async () => {
        mockPdfEvents.document = 'error';
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        await waitFor(() => {
            expectFailureVisible('Failed to load PDF file.');
        });
    });

    it('shows a page render failure instead of the spinner', async () => {
        mockPdfEvents.page = 'error';
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        await waitFor(() => {
            expectFailureVisible('Failed to render the page.');
        });
    });

    it('removes the spinner after the PDF page renders', async () => {
        useWidePreview();
        mockPdfEvents.page = 'ready';
        render(<PDFViewer previewContent={mockPdfBlob}/>);

        await waitFor(() => {
            expect(screen.queryByTestId('pdf-viewer-loading')).not.toBeInTheDocument();
        });
        expect(screen.getByTestId('pdf-page')).toHaveTextContent('Page 1');
    });
});