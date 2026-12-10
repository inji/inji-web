Feature: Inji web homepage testing

  @smoke @verifyingHomepage
  Scenario: Verify the Inji web homepage
    Given User gets the title of the page
    Then User validate the title of the page
    Then User verify that home banner heading
    Then User verify that home banner description
    Then User verify that home features heading
    Then User verify that home features description1
    Then User verify that home features desktop image
    Then User verify that home feature item image
    Then User verify that home feature Heading
    Then User verify that home feature item header for all
    Then User verify that home feature feature description
    Then User click on continue as guest
    Then User verify header displayed
    Then User verify that home page container displayed
    Then User verify the footer on home page
    And User verify that inji web logo is displayed
    And User verify that on home page searchbox is present
    And User verify that langauge button is displayed

  @smoke @verifyingHomepageInArabic
  Scenario: Verify the Inji web homepage in arabic
    Given User gets the title of the page
    Then User validate the title of the page
    Then User click on continue as guest
    And User click on arabic langauge
    And User verify home screens in arabic
    And User verify home page direction is rtl

  @smoke @oidcLogin @verifyingHomepageInMultipleTabs @preResetPasscode
  Scenario: Verify authentication state across multiple tabs
    When user performs token-based login using Gmail refresh token
    And user enters the passcode "123456"
    And user click on submit button
    Then user verify current url userhome
    And user verify profile details displayed
    And User open new tab
    Then user verify current url userhome
    And user verify profile details displayed
    When user click on dropdown box for profile
    And user click on logout button
    Then User verify logged-out landing page
    When User switch to first tab
    Then User verify logged-out landing page
