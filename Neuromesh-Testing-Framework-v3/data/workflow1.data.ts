/**
 * Workflow 1 Test Data
 * Sign In and Get Customer validation
 */

import { config } from '../config/env';

export const workflow1Data = {
  // Test info
  workflowName: 'Workflow 1 - Sign In and Get Customer',
  
  // Sign In API
  signIn: {
    url: `${config.identityBaseUrl}/identity/auth/signin`,
    headers: {
      'Content-Type': 'application/json',
      'Organization-Token': config.organizationToken
    },
    body: {
      username: 'cypressAutomation@nzsafety.testinator.com',
      password: 'Gal@19961115',
      isRememberMe: true,
      isCaptchaVerified: true,
      RequiredApiKeyVerification: 'I3Kq26tqgdjqi9WSstcjxHXGviAgZ2NP6lz8zMydC05eInSjnI5zTo8mMJA0gYtet11n7ENNJzHI3mGx1qkiiCd5Qunprv0HAqvSFozFTXE7P7aIlCb9mz4Ildma74nA',
      captchaToken: null
    },
    expectedResponse: {
      messageType: 'success',
      messageCode: 'SIGN_IN_SUCCESS'
    }
  },
  
  // Get Customer API
  getCustomer: {
    url: `${config.shopBaseUrl}/api/account/GetCustomer`,
    headers: {
      'Content-Type': 'application/json',
      'Organization-Token': config.organizationToken
    },
    expectedResponse: {
      messageType: 'success',
      messageCode: 'ACCOUNT_DETAILS_SUCCESS',
      data: {
        emailAddress: 'cypressautomation@nzsafety.testinator.com',
        accountCode: 'WEBCARD 001',
        isNonTradeAccount: true
      }
    }
  }
};
