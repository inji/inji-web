import {SpinningLoader} from "../Common/SpinningLoader";
import {useEffect, useMemo, useRef, useState} from "react";

import {Document, Page, pdfjs} from "react-pdf";
import {pdfWorkerSource} from "../../utils/constants";
import {PDFViewerStyles} from "./PDFViewerStyles";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerSource(pdfjs.version);

export function PDFViewer(props: Readonly<{ previewContent: Blob }>) {
    const blobUrl = useMemo(() => URL.createObjectURL(props.previewContent), [props.previewContent]);

    const containerRef = useRef<HTMLDivElement>(null);
    const containerWidthRef = useRef(0);
    const pageRenderedRef = useRef(false);
    const [containerWidth, setContainerWidth] = useState(0);
    const [numPages, setNumPages] = useState<number>(0);
    const [isReady, setIsReady] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [seenBlobUrl, setSeenBlobUrl] = useState(blobUrl);
    const showDocument = isReady || hasError;

    // Reset while rendering so a PDF error callback is not cleared afterward.
    if (blobUrl !== seenBlobUrl) {
        pageRenderedRef.current = false;
        setSeenBlobUrl(blobUrl);
        setNumPages(0);
        setIsReady(false);
        setHasError(false);
    }
    // Padding to account for any margins or borders in the container
    const containerPadding = 22;

    useEffect(() => {
        if (!containerRef.current) return;
        const observer = new ResizeObserver(entries => {
            for (let entry of entries) {
                const width = entry.contentRect.width - containerPadding;
                containerWidthRef.current = width;
                setContainerWidth(width);
            }
        });
        observer.observe(containerRef.current);
        return () => {
            // cleanup the observer
            observer.disconnect();
        }
    }, []);

    useEffect(() => {
        // release each object URL when it is replaced or the viewer unmounts
        return () => {
            URL.revokeObjectURL(blobUrl);
        };
    }, [blobUrl]);

    useEffect(() => {
        if (pageRenderedRef.current && containerWidth > 0) {
            setIsReady(true);
        }
    }, [containerWidth]);

    function onDocumentLoadSuccess({numPages}: { numPages: number }) {
        setNumPages(numPages);
    }

    function onPageRenderSuccess() {
        pageRenderedRef.current = true;
        if (containerWidthRef.current > 0) {
            setIsReady(true);
        }
    }

    function onPdfError() {
        setHasError(true);
    }

    return (
        <div
            ref={containerRef}
            className={showDocument ? PDFViewerStyles.container : PDFViewerStyles.loading}
            data-testid={showDocument ? undefined : "pdf-viewer-loading"}
        >
            {!showDocument && <SpinningLoader/>}
            <div className={showDocument ? undefined : PDFViewerStyles.documentPending}>
                <Document
                    file={blobUrl}
                    onLoadSuccess={onDocumentLoadSuccess}
                    onLoadError={onPdfError}
                    onSourceError={onPdfError}
                    renderMode="canvas"
                    loading={null}
                >
                    {Array.from({length: numPages}, (_, i) => (
                        <div
                            key={`page-${i + 1}`}
                            className={PDFViewerStyles.pageWrapper}
                        >
                            <Page
                                key={i + 1}
                                pageNumber={i + 1}
                                width={containerWidth}
                                renderTextLayer={false}
                                renderAnnotationLayer={false}
                                loading={null}
                                onLoadError={onPdfError}
                                onRenderError={onPdfError}
                                onRenderSuccess={onPageRenderSuccess}
                            />
                        </div>
                    ))}
                </Document>
            </div>
        </div>
    );
}