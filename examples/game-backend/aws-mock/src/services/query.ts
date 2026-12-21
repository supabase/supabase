// AWS Query services (form-encoded in, XML out): SNS Publish/ListTopics and STS GetCallerIdentity.

import type { MessageAttributeValue } from '../messaging/queue.ts';
import { AwsError, queryResponse, xmlEscape, xmlFields } from '../protocol.ts';
import type { MockState } from '../state.ts';

export const SNS_XMLNS = 'http://sns.amazonaws.com/doc/2010-03-31/'
export const STS_XMLNS = 'https://sts.amazonaws.com/doc/2011-06-15/'

export function handleSns(state: MockState, action: string, form: URLSearchParams): Response {
  switch (action) {
    case 'Publish': {
      const arn = form.get('TopicArn') ?? form.get('TargetArn')
      const message = form.get('Message')
      if (!arn) throw new AwsError('InvalidParameter', 'Invalid parameter: TopicArn or TargetArn is required')
      if (message === null) throw new AwsError('InvalidParameter', 'Invalid parameter: Message is required')
      const topic = [...state.topics.values()].find((t) => t.arn === arn)
      if (!topic) throw new AwsError('NotFound', 'Topic does not exist', 404)
      const messageId = topic.publish(message, parseSnsMessageAttributes(form), form.get('Subject') ?? undefined)
      return queryResponse('Publish', SNS_XMLNS, xmlFields({ MessageId: messageId }))
    }
    case 'ListTopics': {
      const members = [...state.topics.values()].map((t) => `<member>${xmlFields({ TopicArn: t.arn })}</member>`).join('')
      return queryResponse('ListTopics', SNS_XMLNS, `<Topics>${members}</Topics>`)
    }
    default:
      throw new AwsError('InvalidAction', `SNS action ${xmlEscape(action)} isn't mocked`)
  }
}

export function handleSts(state: MockState, action: string): Response {
  if (action !== 'GetCallerIdentity') throw new AwsError('InvalidAction', `STS action ${xmlEscape(action)} isn't mocked`)
  const account = state.config.account
  return queryResponse('GetCallerIdentity', STS_XMLNS, xmlFields({
    Arn: `arn:aws:iam::${account}:root`,
    UserId: account,
    Account: account,
  }))
}

/** MessageAttributes.entry.N.Name / .Value.DataType / .Value.StringValue / .Value.BinaryValue */
function parseSnsMessageAttributes(form: URLSearchParams): Record<string, MessageAttributeValue> {
  // Null prototype, so an attribute named "__proto__" is kept as an own key.
  const attributes: Record<string, MessageAttributeValue> = Object.create(null)
  for (let n = 1; form.has(`MessageAttributes.entry.${n}.Name`); n++) {
    const prefix = `MessageAttributes.entry.${n}`
    const name = form.get(`${prefix}.Name`)!
    const dataType = form.get(`${prefix}.Value.DataType`)
    if (!dataType) throw new AwsError('InvalidParameterValue', `The message attribute '${name}' must contain a DataType`)
    const value: MessageAttributeValue = { DataType: dataType }
    const stringValue = form.get(`${prefix}.Value.StringValue`)
    const binaryValue = form.get(`${prefix}.Value.BinaryValue`)
    if (stringValue !== null) value.StringValue = stringValue
    if (binaryValue !== null) value.BinaryValue = binaryValue
    attributes[name] = value
  }
  return attributes
}
