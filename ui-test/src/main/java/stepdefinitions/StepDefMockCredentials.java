package stepdefinitions;

import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;

import org.openqa.selenium.WebDriver;

import java.io.File;
import java.nio.file.Files;

import base.BasePage;
import pages.HomePage;
import pages.Loginpage;
import pages.MockCredentials;
import pages.MosipCredentials;
import utils.BaseTest;
import utils.CredentialStatusUtil;
import utils.CredentialStatusUtil.StatusEntry;
import utils.DownloadedFileContext;
import utils.InjiWebConfigManager;
import utils.InjiWebConstants;
import utils.InjiWebUtil;

import static org.testng.Assert.assertEquals;
import static org.testng.Assert.assertNotNull;
import static org.testng.Assert.assertTrue;

public class StepDefMockCredentials {
	public WebDriver driver;
	BaseTest baseTest;
	private HomePage homePage;
	private MockCredentials mockCredentials;
	private MosipCredentials mosipCredentials;
	private Loginpage loginpage;
	private String qrText;
	private StatusEntry statusEntry;

	public StepDefMockCredentials() {
		this.baseTest = new BaseTest();
		this.driver = baseTest.getDriver();
		this.homePage = new HomePage(driver);
		this.mockCredentials = new MockCredentials(driver);
		this.mosipCredentials = new MosipCredentials(driver);
		this.loginpage = new Loginpage(driver);
	}

	@Then("User search the issuers mock")
	public void user_search_the_issuers_mock() throws Exception {
		String issuerText = InjiWebConfigManager.getproperty("issuerSearchTextforMock");
		homePage.clearIssuersSearchBox();
		homePage.isIssuersDisplayed();
		homePage.enterIssuersInSearchBox(issuerText);
	}

	@When("User click on download mock credentials button")
	public void user_click_on_download_mock_credentials_button() {
		homePage.scrollDownByPage(baseTest.getDriver());
		String issuerText = InjiWebConfigManager.getproperty("issuerSearchTextforMock");
		homePage.clickOnIssuerCardByName(issuerText);
	}

	@Then("User verify list of credential types displayed for mock")
	public void user_verify_list_of_credential_types_displayed_for_mock() {
		assertTrue(homePage.isListOfCredentialsTypeDisplayed());
	}

	@Then("User verify mock verifiable credential SD-JWT displayed")
	public void user_verify_mock_verifiable_credential_sd_jwt_displayed() {
		String credentialTypeText = InjiWebConfigManager.getproperty("credentialTypeTextforMock");
		assertTrue(mockCredentials.isCredentialTypeDisplayed(credentialTypeText),
				credentialTypeText + " is not displayed");
	}

	@When("User click on mock verifiable credential SD-JWT button")
	public void user_click_on_mock_verifiable_credential_sd_jwt_button() {
		mockCredentials.clickOnCredentialType(InjiWebConfigManager.getproperty("credentialTypeTextforMock"));
	}

	@When("User enter the sd-jwt uin")
	public void user_enter_the_sd_jwt_uin() {
		mosipCredentials.enterVid(InjiWebConfigManager.getproperty("sd-jwt-uin"));
	}

	@Then("User search the issuers mdl")
	public void user_search_the_issuers_mdl() throws Exception {
		String issuerText = InjiWebConfigManager.getproperty("issuerSearchTextforMdl");
		homePage.clearIssuersSearchBox();
		homePage.isIssuersDisplayed();
		homePage.enterIssuersInSearchBox(issuerText);
	}

	@When("User click on download mdl credentials button")
	public void user_click_on_download_mdl_credentials_button() {
		homePage.scrollDownByPage(baseTest.getDriver());
		String issuerText = InjiWebConfigManager.getproperty("issuerSearchTextforMdl");
		homePage.clickOnIssuerCardByName(issuerText);
	}

	@Then("User verify list of credential types displayed for mdl")
	public void user_verify_list_of_credential_types_displayed_for_mdl() {
		assertTrue(homePage.isListOfCredentialsTypeDisplayed());
	}

	@Then("User verify mock verifiable credential MDL displayed")
	public void user_verify_mock_verifiable_credential_mdl_displayed() {
		String credentialTypeText = InjiWebConfigManager.getproperty("credentialTypeTextforMdl");
		assertTrue(mockCredentials.isCredentialTypeDisplayed(credentialTypeText),
				credentialTypeText + " is not displayed");
	}

	@When("User click on mock verifiable credential MDL button")
	public void user_click_on_mock_verifiable_credential_mdl_button() {
		mockCredentials.clickOnCredentialType(InjiWebConfigManager.getproperty("credentialTypeTextforMdl"));
	}

	@When("User enter the mdl uin")
	public void user_enter_the_mdl_uin() {
		mosipCredentials.enterVid(InjiWebConfigManager.getproperty("mdl-uin"));
	}

	@When("User enter the mock otp")
	public void user_enter_the_mock_otp() {
		mosipCredentials.enterOtp(baseTest.getDriver(), InjiWebConfigManager.getPreConfiguredOtp());
	}

	@Then("User verify mock verifiable credential REVOCATION displayed")
	public void user_verify_mock_verifiable_credential_revocation_displayed() {
		String credentialTypeText = InjiWebConfigManager.getproperty("credentialTypeTextforMockRevocation");
		assertTrue(mockCredentials.isCredentialTypeDisplayed(credentialTypeText),
				credentialTypeText + " is not displayed");
	}

	@When("User click on mock verifiable credential REVOCATION button")
	public void user_click_on_mock_verifiable_credential_revocation_button() {
		mockCredentials.clickOnCredentialType(InjiWebConfigManager.getproperty("credentialTypeTextforMockRevocation"));
	}

	@Then("user downloads the stored credential card as PDF")
	public void user_downloads_the_stored_credential_card_as_pdf() throws Exception {
		DownloadedFileContext.clear();
		String pdfName = InjiWebConfigManager.getproperty("mockRevocationPdfName");
		int timeoutSeconds = BasePage.getConfiguredWaitTimeInSeconds();
		File localPdf = new File(new File(System.getProperty("user.dir"), "downloads"), pdfName);
		if (!BaseTest.isBrowserStackRunEnabled()) {
			Files.deleteIfExists(localPdf.toPath());
		}
		loginpage.downloadLastStoredCredentialCard();
		File pdfFile;
		if (BaseTest.isBrowserStackRunEnabled()) {
			pdfFile = InjiWebUtil.waitAndDownloadFile(baseTest.getJse(), pdfName, timeoutSeconds, 2000);
		} else {
			pdfFile = waitForLocalDownload(localPdf, timeoutSeconds);
		}
		DownloadedFileContext.setDownloadedFile(pdfFile);
	}

	private File waitForLocalDownload(File targetFile, int timeoutSeconds) throws InterruptedException {
		long deadline = System.currentTimeMillis() + (timeoutSeconds * 1000L);
		while (System.currentTimeMillis() < deadline) {
			if (targetFile.exists() && targetFile.length() > 0) {
				return targetFile;
			}
			Thread.sleep(1000);
		}
		throw new IllegalStateException(
				"PDF file not found in local downloads directory: " + targetFile.getAbsolutePath());
	}

	@Then("user decodes the QR code from the downloaded PDF")
	public void user_decodes_the_qr_code_from_the_downloaded_pdf() throws Exception {
		qrText = CredentialStatusUtil.decodeQrFromPdf(DownloadedFileContext.getDownloadedFile());
		assertTrue(qrText != null && !qrText.isEmpty(), "QR code in the PDF is empty");
	}

	@Then("user fetches the credential status details through mimoto authorize")
	public void user_fetches_the_credential_status_details_through_mimoto_authorize() throws Exception {
		statusEntry = CredentialStatusUtil.fetchStatusEntry(qrText, BaseTest.url,
				InjiWebConfigManager.getproperty("injiVerifyUi"));
		assertNotNull(statusEntry, "Credential status details were not fetched");
	}

	@Then("user revokes the credential through the certify status API")
	public void user_revokes_the_credential_through_the_certify_status_api() throws Exception {
		CredentialStatusUtil.changeStatus(statusEntry, true);
	}

	@Then("user waits for the status list update")
	public void user_waits_for_the_status_list_update() throws InterruptedException {
		loginpage.waitKeepingSessionAlive(Integer.parseInt(InjiWebConfigManager.getproperty("statusListBatchWaitSeconds")));
	}

	@Then("user checks the status of the stored credential card")
	public void user_checks_the_status_of_the_stored_credential_card() {
		loginpage.checkStatusOfLastStoredCredentialCard();
	}

	@Then("user verifies the credential status is revoked")
	public void user_verifies_the_credential_status_is_revoked() {
		assertEquals(loginpage.getLastStoredCredentialCardStatusLabel(), InjiWebConstants.CredentialStatusRevoked,
				"Credential status label does not match");
	}
}
