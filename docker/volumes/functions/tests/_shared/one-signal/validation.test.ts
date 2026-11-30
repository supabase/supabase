import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'

import { validatePushNotificationRequest } from '../../../_shared/push/validation.ts'
import { PushNotificationRequest } from "../../../_shared/push/models.ts";

describe('validateNotificationRequest', () => {
    it('valid', () => {
        const body : PushNotificationRequest = {
            "name": "name",
            "idempotency_key": "11474517-b56f-43bc-8d31-f370925c9028",
            "unique_identifier": [
                "cjL95CIVK9Y9pxzt5Mr7xJ",
                "cjL95CIVK9Y9pxzt5Mr7xK",
                "231b2d7a-a4be-4f42-8df3-c6a7ee42fd4a"
            ],
            "contents": {
                "en": "50% off for the next 2 hours!"
            },
            "headings": {
                "en": "Flash Sale"
            },
            "data": {
                "promoCode": "FLASH50"
            }
        };
        const response = validatePushNotificationRequest(body)
        assertEquals(true, response.valid)
    })

    it('missing unique_identifier', () => {
        //arrange
        const body : PushNotificationRequest = {
            "name": "name",
            "idempotency_key": "11474517-b56f-43bc-8d31-f370925c9028",
            "contents": {
                "en": "50% off for the next 2 hours!"
            },
            "headings": {
                "en": "Flash Sale"
            },
            "data": {
                "promoCode": "FLASH50"
            }
        };

        //act
        const response = validatePushNotificationRequest(body)

        //assert
        assertEquals(false, response.valid)
        assertEquals("is required", response.props.unique_identifier)
    })
})