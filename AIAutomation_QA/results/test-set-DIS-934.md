# Test Set: DIS-934
**Summary:** Test cases for the authentication
**Internal ID:** 29604
**Total Tests:** 7

---

## 1. Verify UI & the functionality of onboarding to the application

| Field | Value |
|-------|-------|
| **Issue ID** | 29630 |
| **Test Type** | Manual |
| **Steps Count** | 4 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the user receives the invitation email |  | User should be received an invitation email once the admin sent an invitation |
| 2 | Check the screen where the user is navigating after clicking on the set password button |  | User should be navigated to the set password screen |
| 3 | Check the appearing screen after setting up the password |  | Success screen should be loaded |
| 4 | Check the user can login to the system after setting up |  | User should be able to login to the system with the set password & the invited email |

---

## 2. Verify the UI & the functionalities of the set password screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29642 |
| **Test Type** | Manual |
| **Steps Count** | 0 |

---

## 3. Verify UI & the functionalities of the success screen of the password set screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29643 |
| **Test Type** | Manual |
| **Steps Count** | 3 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the UI of the success screen |  | Screen should be as follows  !xray-attachment://d35da6ea-cf0d-40b9-bdcc-3d3ee3d146ca\|width=874,height=644! |
| 2 | Check the functionality of the "Go to login" button |  | * Button should be clickable * Once the button is clicked, login screen  should be loaded. |
| 3 | Check the availability of the screen |  | The screen should be shown only after successful password setting |

---

## 4. Verify UI & the functionality of the forgot password screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29631 |
| **Test Type** | Manual |
| **Steps Count** | 8 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the UI of the forget password screen |  | The forget password screen should be shown as follows  !xray-attachment://dcbf1526-a627-4b05-b561-e9e267b742ef\|width=100%! |
| 2 | Check the email adding area is typable or not |  | Email adding text area should be typable |
| 3 | Check the added email is shown or not |  | Added email should be shown in the email text area |
| 4 | Check the behavior when user has added an email that has not been registered |  | An error should be thrown conveying that the added email has not been registered |
| 5 | Check the behavior when an email has been added with invalid format |  | An error should be thrown conveying that the added is not in the correct email format |
| 6 | Check the "Send password reset link" button is clickable |  | Button should be clickable |
| 7 | Check the behavior of the button when a valid registered email is entered |  | Once the button is clicked password reset request email should be sent |
| 8 | Check the availability of the forget PW screen |  | User should be navigated to the forget PW screen after clicking on the "Forget password" link in login screen |

---

## 5. Verify UI & the functionality of the password resetting screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29632 |
| **Test Type** | Manual |
| **Steps Count** | 8 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the availability of the reset password screen |  | The screen should be loaded when the "Reset Password" button is clicked |
| 2 | Check the UI of the password resetting screen |  | The screen should be as follows  !xray-attachment://49aabd4f-9464-4ed2-a9ea-071601e41d9f\|width=913,height=678! |
| 3 | Check the password adding text areas are typable |  | The text area should be typable |
| 4 | Check the added text is shown |  | Added text as the email should be shown |
| 5 | Check the password strength indicator is shown |  | Password indicator should be shown |
| 6 | Check the behavior of the password indicator |  | Password indicator should be indicator accordingly |
| 7 | Check the behavior when passwords do not match |  | A warning should be shown |
| 8 | Check the behavior when the password match |  | A success message should be shown |

---

## 6. Verify UI & the functionalities of the success screen of the new password reset screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29646 |
| **Test Type** | Manual |
| **Steps Count** | 3 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the UI of the success screen |  | Screen should be as follows  !xray-attachment://d35da6ea-cf0d-40b9-bdcc-3d3ee3d146ca\|width=874,height=644! |
| 2 | Check the functionality of the "Go to login" button |  | * Button should be clickable * Once the button is clicked, login screen  should be loaded. |
| 3 | Check the availability of the screen |  | The screen should be shown only after successful password setting |

---

## 7. Verify UI & the functionality of the login screen

| Field | Value |
|-------|-------|
| **Issue ID** | 29633 |
| **Test Type** | Manual |
| **Steps Count** | 5 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the UI of the login screen |  | Login screen should be shown as follows  !xray-attachment://3c52b6ad-b60f-42ab-b75d-3bc4550e456f\|width=100%! |
| 2 | Check the behavior of the "forget password" link |  | User should be navigated to the forget PW screen after clicking on the "Forget password" link in login screen |
| 3 | Verify the behavior of the ""Remember Me" check box |  |  |
| 4 | Check the behavior when user is trying to login with unregistered email |  | An error should be thrown conveying that the added email has not been registered |
| 5 | Check the behavior when user trying to login with incorrect credentials |  | * An error should be shown * User shouldn’t be allowed to login |

---
