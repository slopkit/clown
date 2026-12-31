Feature: Required-field validation
  A form reports missing required fields in an accessible error summary at the
  top of the form, focuses it, and clears it when the form submits.

  Scenario: A form shows its required-field summary and submits once the field is filled
    Given I open the form demo
    When I click the form Submit button
    Then the form error summary reads "1 error(s): Name is required"
    And the form error summary has focus
    And the form emitted "vk-error"
    When I fill the form Name field with "Ada"
    And I click the form Submit button
    Then the form has no error summary
    And the form emitted "vk-error, vk-submit"
    And the form submitted the name "Ada"
