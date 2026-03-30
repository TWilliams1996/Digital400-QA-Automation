# Test Set: DIS-1448
**Summary:** Test cases for the happy path testing in the DRisk
**Internal ID:** 39017
**Total Tests:** 2

---

## 1. Login functionality

| Field | Value |
|-------|-------|
| **Issue ID** | 39018 |
| **Test Type** | Manual |
| **Steps Count** | 1 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Verify the login functionality |  | The user should be logged in with the correct credentials only if the user is active |

---

## 2. Risk Management Module

| Field | Value |
|-------|-------|
| **Issue ID** | 39038 |
| **Test Type** | Manual |
| **Steps Count** | 11 |

### Steps

| # | Action | Data | Expected Result |
|---|--------|------|-----------------|
| 1 | Check the allowed users can access risk management | The user has to click on the side menu & select the Risk management first & then the risk assessment & treatment | The user should be able to access the department listing screen |
| 2 | Check the user can access the department adding modal | Click on the "Add Department" button | The modal should be loaded |
| 3 | Check the users can add a department | Fill the   * Name * Select Location * Select Department head * Enable sub department check box | Department should be added when all the required fields are filled |
| 4 | Check the users can edit a department | Fill the  * Name * Select Location * Select Department head * Enable sub department check box | Department should be edited when all the required fields are filled |
| 5 | Check the users can add the sub departments | # Click on the department # Fill the  * Name * Select Location * Select Sub-Department head | Sub department should be added when all the required fields are filled |
| 6 | Check the users can edit the sub departments | # Click on the department # Fill the  * Name * Select Location * Select Sub-Department head | Sub department should be edited when all the required fields are filled |
| 7 | Check the users can add a core process affected area | # Click on a department # Click on a sub department # Click on "Add new core process" button # Fill #* Core Process Affected #* Note | Users should be able to add core process affected area |
| 8 | Check the users can add a risk | # Click on a department # Click on a sub department # Click on a core process affected area # Click on "Add Risk" button # Click on "New Risk" # Fill #* Risk Description #* Select CIA Impact #* Select risk owner #* Add impact description | Users should be able to add the risk when all the fields are filled |
| 9 | Check the users can add the data in the risk assessment phase | # Click on a department # Click on a sub department # Click on a core process affected area # Click on "Add Risk" button # Click on "New Risk" # Fill the required data # Click on "Next" # Click on the three dotted button of a risk # Select edit option # Fill #* Select Impact #* Select likelihood #* Add current control description #* Select effectiveness of current control #* Click on "Save & Treat" | Users should be successfully save the data if all the mandatory fields are filled |
| 10 | Check the users can navigate to the risk treatment screen | # Click on a department # Click on a sub department # Click on a core process affected area # Click on "Add Risk" button # Click on "New Risk" # Fill the required data # Click on "Next" # Click on the three dotted button of a risk # Select edit option # Fill the required data # Click on "Next" | User should be able to access the risk treatment screen |
| 11 | Check the users can add the data in the risk treatment phase | # Click on a department # Click on a sub department # Click on a core process affected area # Click on "Add Risk" button # Click on "New Risk" in risk  # Fill the required data # Click on "Next" risk identifications # Click on the three dotted button of a risk # Select edit option # Fill the required data # Click on "Next" risk assessment # Click on the three dotted button of a risk # Select edit option # Fill the data ## | Users should be successfully save the data if all the mandatory fields are filled |

---
