package pages;

import base.BasePage;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.StaleElementReferenceException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.remote.LocalFileDetector;
import org.openqa.selenium.remote.RemoteWebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import utils.BaseTest;
import utils.ExtentReportManager;
import utils.InjiWebConfigManager;
import utils.InjiWebConstants;

import java.io.File;
import java.time.Duration;
import java.util.Set;

public class VpVerificationPage extends BasePage {
	private final WebDriver driver;
	private String lastUploadError;

	public VpVerificationPage(WebDriver driver) {
		this.driver = driver;
	}

	private static final By SHOW_CONSENT_MODAL_BUTTON = By
			.cssSelector("button[data-testid='show-consent-modal-button']");

	public void openInjiVerifyInNewTab() {
		String injiVerifyUrl = InjiWebConfigManager.getproperty("injiVerifyUi");
		Set<String> previousHandles = driver.getWindowHandles();
		((JavascriptExecutor) driver).executeScript("window.open(arguments[0]);", injiVerifyUrl);

		String newHandle = new WebDriverWait(driver, Duration.ofSeconds(getConfiguredWaitTimeInSeconds())).until(d -> {
			Set<String> handles = d.getWindowHandles();
			handles.removeAll(previousHandles);
			return handles.isEmpty() ? null : handles.iterator().next();
		});
		driver.switchTo().window(newHandle);
		logStep("Open inji verify in a new tab");
	}

	public void clickOnVpVerificationTab() {
		By vpVerificationTab = By.id("vp-verification-tab");
		clickOnElement(driver, vpVerificationTab,
				"Click on 'VP Verification' tab in inji verify");
	}

	public void clickOnRequestCredentialsButton() {
		By requestCredentialsButton = By.id("stepper-request-credentials-button");
		clickOnElement(driver, requestCredentialsButton, "Click on 'Request Verifiable Credentials' button");
	}

	public void uncheckMosipId() {
		By mosipIdCheckbox = By.xpath("//label[@for='MOSIP ID']");
		clickOnElement(driver, mosipIdCheckbox, "Uncheck 'MOSIP ID' credential type");
	}

	public void selectHealthInsurance() {
		By healthInsuranceCheckbox = By.xpath("//label[@for='Health Insurance']");
		clickOnElement(driver, healthInsuranceCheckbox, "Select 'Health Insurance' credential type");
	}

	public void clickOnOpenWalletButton() {
		By openWalletButton = By.id("verification-open-wallet-button");
		clickOnElement(driver, openWalletButton, "Click on 'Open Wallet' button");
	}

	public void selectInjiWebWallet() {
		String walletName = InjiWebConfigManager.getproperty("injiWebWalletName");
		By walletOption = By.xpath(String.format("//span[normalize-space(.)='%s']", walletName));
		clickOnElement(driver, walletOption, "Select '" + walletName + "' in the verifier wallet list");
	}

	public void clickOnWalletProceedButton() {
		By walletProceedButton = By.id("wallet-selector-proceed-button");
		clickOnElement(driver, walletProceedButton, "Click on 'Proceed' button in the wallet selector");
	}

	public void clickOnTrustVerifier() {
		By trustVerifierButton = By.xpath("//button[@data-testid='btn-trust-verifier']");
		clickOnElement(driver, trustVerifierButton, "Click on 'Yes, I trust this Verifier' button");
	}

	public void clickOnDeclineButton() {
		By declineButton = By.xpath("//button[@data-testid='verifier-decline-button']");
		clickOnElement(driver, declineButton, "Click on 'Decline' in the wallet verifier request");
	}

	public void selectCredentialForVerification(String credentialName) {
		By credentialSelectButton = By.xpath(String.format(
				"//p[normalize-space(text())='%s']/ancestor::button[contains(@data-testid,'-select')][1]",
				credentialName));
		By credentialSelectedIndicator = By.xpath(String.format(
				"//p[normalize-space(text())='%s']/ancestor::button[contains(@data-testid,'-select')][1]"
						+ "//img[contains(@src,'SelectedTickIcon')]",
				credentialName));

		waitForPresence(credentialSelectButton, "Wait for '" + credentialName + "' credential select button");

		if (probeElementVisible(driver, credentialSelectedIndicator, getConfiguredShortWaitTimeInSeconds())) {
			logStep("Credential '" + credentialName + "' is already selected — skipping selection");
			return;
		}

		clickOnElement(driver, credentialSelectButton,
				"Select credential '" + credentialName + "' for verification");
		waitUntilElementEnabled(driver, SHOW_CONSENT_MODAL_BUTTON, getConfiguredWaitTimeInSeconds());

		if (!probeElementVisible(driver, credentialSelectedIndicator, getConfiguredWaitTimeInSeconds())) {
			String diagnostics = describePageState();
			ExtentReportManager.logFailure(
					"Credential '" + credentialName + "' was not selected after clicking",
					credentialSelectButton.toString(), null);
			BaseTest.markScenarioFailed();
			throw new AssertionError(
					"Credential '" + credentialName + "' was not selected after clicking — " + diagnostics);
		}
		logStep("Verified credential '" + credentialName + "' is selected before sharing");
	}

	private WebElement waitForPresence(By locator, String stepDesc) {
		try {
			return new WebDriverWait(driver, Duration.ofSeconds(getConfiguredWaitTimeInSeconds()))
					.until(ExpectedConditions.presenceOfElementLocated(locator));
		} catch (Exception e) {
			String diagnostics = describePageState();
			ExtentReportManager.logFailure(stepDesc + " — " + diagnostics, locator.toString(), e);
			BaseTest.markScenarioFailed();
			throw new AssertionError("Step failed: " + stepDesc + " — " + diagnostics, e);
		}
	}

	private String describePageState() {
		By noMatchingCredentials = By.id("title-no-matching-credentials");

		if (!isElementNotVisible(driver, noMatchingCredentials, getConfiguredShortWaitTimeInSeconds())) {
			return "wallet reported 'No matching credentials found'";
		}
		try {
			Object testIds = ((JavascriptExecutor) driver).executeScript(
					"return Array.from(document.querySelectorAll('[data-testid]'))"
							+ ".map(function(e){return e.getAttribute('data-testid');}).slice(0,60).join(', ');");
			return "url=" + driver.getCurrentUrl() + " | data-testids on page: " + testIds;
		} catch (Exception e) {
			return "url=" + driver.getCurrentUrl() + " | unable to collect data-testids";
		}
	}

	public void clickOnConsentAndShareButton() {
		By consentShareButton = By
				.cssSelector("button[data-testid='CredentialShareCard-ShareButton']");
		clickOnElement(driver, SHOW_CONSENT_MODAL_BUTTON, "Click on 'Share Credentials' button");
		clickOnElement(driver, consentShareButton, "Click on consent confirmation button in the consent modal");
	}

	public Boolean isVerificationSuccessIconDisplayed() {
		By verificationSuccessIcon = By.id("success_message_icon");
		return isElementIsVisible(driver, verificationSuccessIcon, getConfiguredWaitTimeInSeconds() * 2,
				"Verify VP verification success icon is displayed in inji verify");
	}

	public String getRequestFailureAlertMessage() {
		By requestFailureAlertMessage = By.id("alert-message");
		isElementIsVisible(driver, requestFailureAlertMessage, "Verify VP request failure alert is displayed");
		return getElementText(driver, requestFailureAlertMessage);
	}

	public String getVerificationResultMessage() {
		By verificationResultMessage = By.id("vc-result-display-message");
		return getElementText(driver, verificationResultMessage);
	}

	public void uploadCredentialPdf(File pdf) {
		By uploadTab = By.id("upload-qr-code-tab");
		By uploadInput = By.id("upload-qr");
		By verificationResultMessage = By.id("vc-result-display-message");
		By alertMessage = By.id("alert-message");

		lastUploadError = null;
		refreshForAnotherUpload();
		if (BaseTest.isBrowserStackRunEnabled() && driver instanceof RemoteWebDriver) {
			((RemoteWebDriver) driver).setFileDetector(new LocalFileDetector());
		}
		clickOnElement(driver, uploadTab, "Open credential upload tab");
		for (int attempt = 1; attempt <= 3; attempt++) {
			try {
				WebElement input = new WebDriverWait(driver, Duration.ofSeconds(getConfiguredWaitTimeInSeconds()))
						.until(ExpectedConditions.presenceOfElementLocated(uploadInput));
				input.sendKeys(pdf.getAbsolutePath());
				break;
			} catch (StaleElementReferenceException e) {
				if (attempt == 3) {
					throw e;
				}
			}
		}
		new WebDriverWait(driver, Duration.ofSeconds(getConfiguredWaitTimeInSeconds() * 2L))
				.ignoring(StaleElementReferenceException.class)
				.until(d -> {
					for (WebElement error : d.findElements(alertMessage)) {
						if (error.isDisplayed() && !error.getText().trim().isEmpty()) {
							lastUploadError = error.findElement(By.xpath("../..")).getText();
							return true;
						}
					}
					return d.findElements(verificationResultMessage).stream().anyMatch(WebElement::isDisplayed);
				});
	}

	public void refreshForAnotherUpload() {
		driver.navigate().refresh();
		By uploadTab = By.id("upload-qr-code-tab");
		waitUntilElementEnabled(driver, uploadTab, getConfiguredWaitTimeInSeconds());
		logStep("Refresh Inji Verify for another upload");
	}

	public String getUploadFailureDetails() {
		By verificationFailedHeading = By.xpath("//h3[normalize-space(.)='"
				+ InjiWebConstants.InjiVerifyVerificationFailedHeading + "']");
		By verificationFailureReason = By
				.xpath("//p[span[normalize-space(.)='" + InjiWebConstants.InjiVerifyFailureReasonLabel + "']]");

		if (lastUploadError != null) {
			return lastUploadError;
		}
		new WebDriverWait(driver, Duration.ofSeconds(getConfiguredWaitTimeInSeconds() * 2L))
				.until(ExpectedConditions.visibilityOfElementLocated(verificationFailedHeading));
		isElementIsVisible(driver, verificationFailureReason, "Verify upload failure reason is displayed");
		return getElementText(driver, verificationFailureReason);
	}
}
