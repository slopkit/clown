Feature: Confirmation and form dialogs
  The confirmation dialog closes through its own buttons with its confirm or
  cancel event, and the form dialog keeps its first-field focus, scroll lock,
  cancel then close events, and non-dismissible Escape.

  Scenario: The confirmation dialog confirms with its confirm button
    Given I open the overlays demo
    When I open the confirmation dialog
    And I click the confirmation dialog Delete button
    Then the confirmation dialog is closed
    And page scrolling is unlocked
    And the confirmation dialog emitted "vk-confirm"

  Scenario: The confirmation dialog cancels with its cancel button
    Given I open the overlays demo
    When I open the confirmation dialog
    And I click the confirmation dialog Keep button
    Then the confirmation dialog is closed
    And page scrolling is unlocked
    And the confirmation dialog emitted "vk-cancel"

  Scenario: A form dialog focuses its first field and closes on Escape
    Given I open the form dialog demo
    When I open the form dialog
    Then focus is on the form dialog Name field
    And page scrolling is locked
    When I press the "Escape" key
    Then the form dialog is closed
    And page scrolling is unlocked
    And the form dialog emitted "vk-open, vk-cancel, vk-close"

  Scenario: A form dialog that is not dismissible stays open on Escape
    Given I open the form dialog demo
    When I open the non-dismissible form dialog
    Then focus is on the non-dismissible form dialog Title field
    When I press the "Escape" key
    Then the Escape key reached the page
    And the non-dismissible form dialog is still open

  Scenario: A form dialog shows its required-field summary and submits once the field is filled
    Given I open the form dialog demo
    When I open the form dialog
    And I click the form dialog Save button
    Then the dialog error summary reads "1 error(s): input is required"
    And the dialog error summary has focus
    And the form dialog emitted "vk-open, vk-error"
    When I fill the form dialog Name field with "Ada"
    And I click the form dialog Save button
    Then the dialog has no error summary
    And the form dialog emitted "vk-open, vk-error, vk-submit"
