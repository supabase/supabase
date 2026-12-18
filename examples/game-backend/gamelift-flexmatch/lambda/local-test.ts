import type { SQSEvent } from 'aws-lambda'

import { handler } from './handler.js'

const mockSqsEvent: SQSEvent = {
  Records: [
    {
      messageId: 'msg-123',
      receiptHandle: 'mock-receipt-handle',
      body: JSON.stringify({
        version: '0',
        id: '2b90240a-8653-a65a-677b-202dde20c9fb',
        'detail-type': 'GameLift Matchmaking Event',
        source: 'aws.gamelift',
        account: '123456789012',
        time: '2026-12-03T12:22:14Z',
        region: 'eu-west-1',
        resources: ['arn:aws:gamelift:eu-west-1:123456789012:matchmakingconfiguration/fakegame'],
        detail: {
          tickets: [
            {
              ticketId: '73e2ef81-529d-4db0-aa2c-6d49bda9db99',
              players: [
                {
                  playerId: '55d221ed-693e-4426-926d-93750d4fda9f',
                  playerSessionId: 'psess-437194f7-4a65-78ba-c007-52bc29762443',
                  team: 'red',
                },
              ],
              startTime: '2026-12-03T12:20:59.687Z',
            },
            {
              ticketId: '282ddbb2-27c7-487b-97e3-594e9fccf44d',
              players: [
                {
                  playerId: '55d221ed-693e-4426-926d-93750d4fda9e',
                  playerSessionId: 'psess-437194f7-4a65-78ba-c007-52bc29762083',
                  team: 'blue',
                },
              ],
              startTime: '2026-12-03T12:21:04.268Z',
            },
          ],
          type: 'MatchmakingSucceeded',
          gameSessionInfo: {
            gameSessionArn:
              'arn:aws:gamelift:eu-west-1::gamesession/fleet-4e7efa89-7770-489f-b99c-d32180a2df86/ee5f8429-1bd2-4de2-9c7e-9489630ce175',
            ipAddress: '203.0.113.10',
            dnsName: 'ec2-203-0-113-10.eu-west-1.compute.amazonaws.com',
            port: 37016.0,
            players: [
              {
                playerId: '55d221ed-693e-4426-926d-93750d4fda9f',
                playerSessionId: 'psess-437194f7-4a65-78ba-c007-52bc29762443',
                team: 'red',
              },
              {
                playerId: '55d221ed-693e-4426-926d-93750d4fda9e',
                playerSessionId: 'psess-437194f7-4a65-78ba-c007-52bc29762083',
                team: 'blue',
              },
            ],
            computeName: 'i-084a904f4383c98db',
            gameSessionLocation: 'eu-west-1',
            playerGatewayStatus: 'DISABLED',
          },
          matchId: 'ee5f8429-1bd2-4de2-9c7e-9489630ce175',
        },
      }),
      attributes: {
        ApproximateReceiveCount: '1',
        SentTimestamp: '1700000000000',
        SenderId: '123456789012',
        ApproximateFirstReceiveTimestamp: '1700000000000',
      },
      messageAttributes: {},
      md5OfBody: 'mock-md5',
      eventSource: 'aws:sqs',
      eventSourceARN: 'arn:aws:sqs:eu-west-2:123456789012:my-queue',
      awsRegion: 'eu-west-2',
    },
    {
      messageId: 'msg-124',
      receiptHandle: 'mock-receipt-handle',
      body: JSON.stringify({
        version: '0',
        id: '0515851c-ff15-7719-91d6-d7fc091afa4f',
        'detail-type': 'GameLift Matchmaking Event',
        source: 'aws.gamelift',
        account: '123456789012',
        time: '2026-12-01T12:20:02Z',
        region: 'eu-west-1',
        resources: ['arn:aws:gamelift:eu-west-1:123456789012:matchmakingconfiguration/fakegame'],
        detail: {
          tickets: [
            {
              ticketId: 'a5eac293-bacf-4517-8001-12f57554a213',
              players: [{ playerId: '55d221ed-693e-4426-926d-93750d4fda9f', team: 'red' }],
              startTime: '2026-12-01T12:19:57.946Z',
            },
            {
              ticketId: '08297eac-6276-4b9f-90e3-64620762ac65',
              players: [{ playerId: '55d221ed-693e-4426-926d-93750d4fda9e', team: 'blue' }],
              startTime: '2026-12-01T12:20:02.062Z',
            },
          ],
          ruleEvaluationMetrics: [],
          acceptanceRequired: false,
          type: 'PotentialMatchCreated',
          gameSessionInfo: {
            players: [
              { playerId: '55d221ed-693e-4426-926d-93750d4fda9f', team: 'red' },
              { playerId: '55d221ed-693e-4426-926d-93750d4fda9e', team: 'blue' },
            ],
          },
          matchId: 'affc0d87-e1d4-4e03-ad6f-164dafaf7c3c',
        },
      }),
      attributes: {
        ApproximateReceiveCount: '1',
        SentTimestamp: '1700000000000',
        SenderId: '123456789012',
        ApproximateFirstReceiveTimestamp: '1700000000000',
      },
      messageAttributes: {},
      md5OfBody: 'mock-md5',
      eventSource: 'aws:sqs',
      eventSourceARN: 'arn:aws:sqs:eu-west-2:123456789012:my-queue',
      awsRegion: 'eu-west-2',
    },
    {
      messageId: 'msg-125',
      receiptHandle: 'mock-receipt-handle',
      body: JSON.stringify({
        version: '0',
        id: '4327dd66-49e7-bcd0-de2a-617fbd07df60',
        'detail-type': 'GameLift Matchmaking Event',
        source: 'aws.gamelift',
        account: '123456789012',
        time: '2026-12-01T12:20:06Z',
        region: 'eu-west-1',
        resources: ['arn:aws:gamelift:eu-west-1:123456789012:matchmakingconfiguration/fakegame'],
        detail: {
          tickets: [
            {
              ticketId: 'a5eac293-bacf-4517-8001-12f57554a213',
              players: [
                {
                  playerId: '55d221ed-693e-4426-926d-93750d4fda9f',
                  playerSessionId: 'psess-6e29d80f-1df8-8d30-c007-52bc29762443',
                  team: 'red',
                },
              ],
              startTime: '2026-12-01T12:19:57.946Z',
            },
            {
              ticketId: '08297eac-6276-4b9f-90e3-64620762ac65',
              players: [
                {
                  playerId: '55d221ed-693e-4426-926d-93750d4fda9e',
                  playerSessionId: 'psess-6e29d80f-1df8-8d30-c007-52bc29762083',
                  team: 'blue',
                },
              ],
              startTime: '2026-12-01T12:20:02.062Z',
            },
          ],
          type: 'MatchmakingSucceeded',
          gameSessionInfo: {
            gameSessionArn:
              'arn:aws:gamelift:eu-west-1::gamesession/fleet-9028961a-99b1-4eb1-b109-e31826d1bc5c/affc0d87-e1d4-4e03-ad6f-164dafaf7c3c',
            ipAddress: '203.0.113.10',
            dnsName: 'ec2-203-0-113-10.eu-west-1.compute.amazonaws.com',
            port: 37016.0,
            players: [
              {
                playerId: '55d221ed-693e-4426-926d-93750d4fda9f',
                playerSessionId: 'psess-6e29d80f-1df8-8d30-c007-52bc29762443',
                team: 'red',
              },
              {
                playerId: '55d221ed-693e-4426-926d-93750d4fda9e',
                playerSessionId: 'psess-6e29d80f-1df8-8d30-c007-52bc29762083',
                team: 'blue',
              },
            ],
            computeName: 'i-0a0b29c6a7ff274c1',
            gameSessionLocation: 'eu-west-1',
            playerGatewayStatus: 'DISABLED',
          },
          matchId: 'affc0d87-e1d4-4e03-ad6f-164dafaf7c3c',
        },
      }),
      attributes: {
        ApproximateReceiveCount: '1',
        SentTimestamp: '1700000000000',
        SenderId: '123456789012',
        ApproximateFirstReceiveTimestamp: '1700000000000',
      },
      messageAttributes: {},
      md5OfBody: 'mock-md5',
      eventSource: 'aws:sqs',
      eventSourceARN: 'arn:aws:sqs:eu-west-2:123456789012:my-queue',
      awsRegion: 'eu-west-2',
    },
  ],
}

async function run() {
  // Load .env variables (Node 20.6+ supports --env-file natively)
  const response = await handler(mockSqsEvent)
  console.log('Lambda response:', response)
}

run()
