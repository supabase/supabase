const config = {
  auth: {
    rate_limits: {
      email: {
        /**
         * The number of emails that can be sent per hour using the inbuilt email server.
         */
        inbuilt_smtp_per_hour: {
          value: 2,
        },
        /**
         * The number of emails per hour that the Dashboard sets when you enable custom SMTP.
         */
        custom_smtp_per_hour: {
          value: 30,
        },
      },
      magic_link: {
        /**
         * Wait time between requests.
         */
        period: {
          value: 60,
          unit: 'seconds',
        },
        /**
         * How long before a Magic Link expires.
         */
        validity: {
          value: 1,
          unit: 'hour',
        },
      },
      otp: {
        /**
         * Wait time between requests.
         */
        period: {
          value: 60,
          unit: 'seconds',
        },
        /**
         * How long before an OTP expires.
         */
        validity: {
          value: 1,
          unit: 'hour',
        },
      },
      sms: {
        /**
         * The number of SMS messages that can be sent per hour.
         */
        requests_per_hour: {
          value: 30,
        },
      },
      sign_in_sign_ups: {
        /**
         * The number of sign-up and sign-in requests allowed per IP address every five minutes.
         */
        requests_per_five_minutes: {
          value: 30,
        },
        requests_burst: {
          value: 30,
        },
      },
      signup_confirmation: {
        /**
         * Wait time between requests.
         */
        period: {
          value: 60,
          unit: 'seconds',
        },
      },
      sms_otp: {
        /**
         * Wait time between SMS OTP requests to the same user.
         */
        period: {
          value: 60,
          unit: 'seconds',
        },
      },
      password_reset: {
        /**
         * Wait time between requests.
         */
        period: {
          value: 60,
          unit: 'seconds',
        },
      },
      verification: {
        requests_per_five_minutes: {
          value: 30,
        },
        requests_burst: {
          value: 30,
        },
      },
      token_refresh: {
        requests_per_five_minutes: {
          value: 150,
        },
        requests_burst: {
          value: 30,
        },
      },
      mfa: {
        requests_per_minute: {
          value: 15,
        },
        requests_burst: {
          value: 30,
        },
      },
      web3: {
        /**
         * The number of Web3 sign-up and sign-in requests allowed per IP address every five minutes.
         */
        requests_per_five_minutes: {
          value: 30,
        },
        requests_burst: {
          value: 30,
        },
      },
      anonymous_signin: {
        requests_per_hour: {
          value: 30,
        },
        requests_burst: {
          value: 30,
        },
      },
    },
    hook_timeouts: {
      postgres_hooks: {
        value: 2,
      },
      http_hooks: {
        value: 5,
      },
    },
  },
  branching: {
    inactivity_period_in_minutes: {
      value: 5,
    },
  },
  pausing: {
    /**
     * Inactivity period after which projects may be paused.
     */
    free_tier: {
      value: '1',
      unit: 'week',
    },
  },
} as const

export default config
