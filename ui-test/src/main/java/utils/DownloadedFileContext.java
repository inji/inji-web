package utils;

import java.io.File;

/**
 * Holds the most recently downloaded file for the current thread so that steps in
 * different step-definition classes can share it.
 */
public class DownloadedFileContext {

	private static final ThreadLocal<File> DOWNLOADED_FILE = new ThreadLocal<>();

	private DownloadedFileContext() {
	}

	public static void setDownloadedFile(File file) {
		DOWNLOADED_FILE.set(file);
	}

	public static File getDownloadedFile() {
		File file = DOWNLOADED_FILE.get();
		if (file == null || !file.isFile() || file.length() == 0) {
			throw new IllegalStateException("No downloaded file is available for the current scenario");
		}
		return file;
	}

	public static void clear() {
		DOWNLOADED_FILE.remove();
	}
}
