package utils;

import java.awt.image.BufferedImage;
import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.json.JSONArray;
import org.json.JSONObject;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.NotFoundException;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.MultiFormatReader;

/**
 * Helpers to read the credential status entry of a downloaded credential PDF and to change its status on Certify.
 * Flow: PDF -> QR text -> mimoto /authorize (datashare fetch) -> vp_token -> credentialStatus -> Certify status API.
 */
public class CredentialStatusUtil {
	private static final int HTTP_TIMEOUT_MS = 30_000;

	/** Holds the fields of the VC's credentialStatus entry that are needed to change its status. */
	public static class StatusEntry {
		public final String statusListId;
		public final long statusListIndex;
		public final String statusPurpose;
		public final String certifyBaseUrl;

		StatusEntry(String statusListId, long statusListIndex, String statusPurpose, String certifyBaseUrl) {
			this.statusListId = statusListId;
			this.statusListIndex = statusListIndex;
			this.statusPurpose = statusPurpose;
			this.certifyBaseUrl = certifyBaseUrl;
		}
	}

	private CredentialStatusUtil() {
	}

	/** Renders every page and returns the text of the first QR code found. */
	public static String decodeQrFromPdf(File pdf) throws IOException {
		Map<DecodeHintType, Object> hints = new HashMap<>();
		hints.put(DecodeHintType.TRY_HARDER, Boolean.TRUE);
		hints.put(DecodeHintType.POSSIBLE_FORMATS, List.of(BarcodeFormat.QR_CODE));

		try (PDDocument doc = PDDocument.load(pdf)) {
			PDFRenderer renderer = new PDFRenderer(doc);
			for (int page = 0; page < doc.getNumberOfPages(); page++) {
				BufferedImage img = renderer.renderImageWithDPI(page, 300);
				int[] pixels = img.getRGB(0, 0, img.getWidth(), img.getHeight(), null, 0, img.getWidth());
				BinaryBitmap bitmap = new BinaryBitmap(
						new HybridBinarizer(new RGBLuminanceSource(img.getWidth(), img.getHeight(), pixels)));
				try {
					return new MultiFormatReader().decode(bitmap, hints).getText();
				} catch (NotFoundException ignored) {
					// try the next page
				}
			}
		}
		throw new IllegalStateException("No QR code found in PDF " + pdf.getName()
				+ ". The QR is skipped when the issuer is not OnlineSharing or the payload is 4096+ characters");
	}

	/** Returns the decoded query parameters of the QR text (INJI_OVP://https://host/authorize?a=b&...). */
	public static Map<String, String> parseQrParameters(String qrText) {
		String link = qrText.startsWith("INJI_OVP://") ? qrText.substring("INJI_OVP://".length()) : qrText;
		int queryStart = link.indexOf('?');
		if (queryStart < 0) {
			throw new IllegalStateException("QR text has no query string; it is not an online sharing link");
		}
		Map<String, String> params = new HashMap<>();
		for (String pair : link.substring(queryStart + 1).split("&")) {
			int eq = pair.indexOf('=');
			if (eq > 0) {
				params.put(URLDecoder.decode(pair.substring(0, eq), StandardCharsets.UTF_8),
						URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8));
			}
		}
		for (String required : List.of("resource", "dcql_query")) {
			if (!params.containsKey(required)) {
				throw new IllegalStateException("QR link is missing the '" + required + "' parameter");
			}
		}
		return params;
	}

	/** QR text -> VC via mimoto /authorize -> the credentialStatus entry. appBaseUrl is the inji-web URL. */
	public static StatusEntry fetchStatusEntry(String qrText, String appBaseUrl, String verifierUrl) throws IOException {
		String authorizeUrl = appBaseUrl.replaceAll("/+$", "") + InjiWebConfigManager.getproperty("mimotoAuthorizeEndpoint");
		return extractStatusEntry(fetchVcViaAuthorize(authorizeUrl, parseQrParameters(qrText), verifierUrl));
	}

	/**
	 * Calls /authorize without following the redirect and returns the VC found in the vp_token fragment.
	 *
	 * @param authorizeUrl e.g. https://injiweb.dev-int-inji.mosip.net/v1/mimoto/authorize
	 * @param verifierUrl  a verifier registered in mimoto, e.g. https://injiverify.dev-int-inji.mosip.net/.
	 *                     redirect_uri is this URL; client_id is the same without the scheme, as mimoto registers it
	 */
	public static JSONObject fetchVcViaAuthorize(String authorizeUrl, Map<String, String> qrParams, String verifierUrl)
			throws IOException {
		String query = "response_type=vp_token"
				+ "&resource=" + enc(qrParams.get("resource"))
				+ "&dcql_query=" + enc(qrParams.get("dcql_query"))
				+ "&client_id=" + enc(verifierUrl.replaceFirst("^https?://", ""))
				+ "&redirect_uri=" + enc(verifierUrl);

		HttpURLConnection conn = (HttpURLConnection) new URL(authorizeUrl + "?" + query).openConnection();
		conn.setConnectTimeout(HTTP_TIMEOUT_MS);
		conn.setReadTimeout(HTTP_TIMEOUT_MS);
		conn.setInstanceFollowRedirects(false);
		conn.setRequestMethod("GET");
		int code = conn.getResponseCode();
		String location = conn.getHeaderField("Location");
		if (code / 100 != 3 || location == null) {
			throw new IllegalStateException("mimoto /authorize did not redirect. HTTP " + code + ", body: " + readBody(conn));
		}

		int fragment = location.indexOf("#vp_token=");
		if (fragment < 0) {
			// errors come back in the redirect too; the Location holds no personal data in that case
			throw new IllegalStateException("mimoto /authorize redirect has no vp_token: " + location);
		}
		String token = URLDecoder.decode(location.substring(fragment + "#vp_token=".length()), StandardCharsets.UTF_8);

		JSONObject vpToken = new JSONObject(token);
		Iterator<String> keys = vpToken.keys();
		if (!keys.hasNext()) {
			throw new IllegalStateException("vp_token is empty");
		}
		JSONArray credentials = vpToken.getJSONArray(keys.next());
		if (credentials.isEmpty()) {
			throw new IllegalStateException("vp_token contains no credential");
		}
		return credentials.getJSONObject(0);
	}

	/** Reads credentialStatus from the VC. Fails if the credential was issued without a status entry. */
	public static StatusEntry extractStatusEntry(JSONObject vc) {
		JSONObject status = vc.optJSONObject("credentialStatus");
		if (status == null) {
			throw new IllegalStateException(
					"The credential has no credentialStatus. Use a credential configuration with a status purpose");
		}
		String listUrl = status.getString("statusListCredential");
		URI uri = URI.create(listUrl);
		String path = uri.getPath();
		String listId = path.substring(path.lastIndexOf('/') + 1);
		String base = uri.getScheme() + "://" + uri.getAuthority();
		return new StatusEntry(listId, Long.parseLong(status.get("statusListIndex").toString()),
				status.getString("statusPurpose"), base);
	}

	/** Sets the status bit on Certify. Certify reports failures with HTTP 200 and an errors array. */
	public static void changeStatus(StatusEntry entry, boolean status) throws IOException {
		JSONObject credentialStatus = new JSONObject()
				.put("statusListCredential", entry.statusListId)
				.put("statusListIndex", entry.statusListIndex)
				.put("statusPurpose", entry.statusPurpose);
		JSONObject body = new JSONObject().put("credentialStatus", credentialStatus).put("status", status);

		HttpURLConnection conn = (HttpURLConnection) new URL(entry.certifyBaseUrl + InjiWebConfigManager.getproperty("certifyCredentialStatusEndpoint"))
				.openConnection();
		conn.setConnectTimeout(HTTP_TIMEOUT_MS);
		conn.setReadTimeout(HTTP_TIMEOUT_MS);
		conn.setRequestMethod("POST");
		conn.setRequestProperty("Content-Type", "application/json");
		conn.setDoOutput(true);
		try (OutputStream os = conn.getOutputStream()) {
			os.write(body.toString().getBytes(StandardCharsets.UTF_8));
		}

		int code = conn.getResponseCode();
		String response = readBody(conn);
		if (code != 200) {
			throw new IllegalStateException("Status change failed. HTTP " + code + ", response: " + response);
		}
		JSONObject json = new JSONObject(response);
		if (json.optJSONArray("errors") != null && !json.getJSONArray("errors").isEmpty()) {
			throw new IllegalStateException("Status change rejected: " + json.getJSONArray("errors"));
		}
	}

	private static String enc(String value) {
		return URLEncoder.encode(value, StandardCharsets.UTF_8);
	}

	private static String readBody(HttpURLConnection conn) throws IOException {
		InputStream stream = conn.getResponseCode() >= 400 ? conn.getErrorStream() : conn.getInputStream();
		if (stream == null) {
			return "";
		}
		try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
			StringBuilder sb = new StringBuilder();
			String line;
			while ((line = reader.readLine()) != null) {
				sb.append(line);
			}
			return sb.toString();
		}
	}
}
