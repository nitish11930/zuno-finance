import json
import boto3
import os
import logging

logger = logging.getLogger()
logger.setLevel(logging.INFO)

bedrock = boto3.client(service_name='bedrock-runtime')
comprehend = boto3.client(service_name='comprehend')
dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('MAIN_TABLE', 'ZunoMain')
table = dynamodb.Table(table_name)

SYSTEM_PROMPT = """
You are Zuno, a high-fidelity financial architect for Indian micro-entrepreneurs.
Your task is to extract structured financial transaction data from messy "Hinglish" shop audio transcripts.

RULES:
1. DISTINGUISH between casual "gossip" (e.g., "Mausam kaisa hai", "Aur batao") and "business transactions".
2. IGNORE casual talk. Return null if no transaction is found.
3. EXTRACT: {"Item": string, "Qty": number, "Price": number, "TransactionType": "Credit" | "Cash" | "Purchase", "Customer": string}
4. CODE-SWITCHING: Handle Hindi/English mix (e.g., "10 kilo chini udhaar pe diya" -> {"Item": "Chini", "Qty": 10, "Price": null, "TransactionType": "Credit", "Customer": null}).
5. OUTPUT: Return ONLY a valid JSON object or null. No conversational filler.
"""

def redact_pii(text):
    try:
        response = comprehend.detect_pii_entities(Text=text, LanguageCode='en')
        redacted_text = text
        # Redact in reverse order to keep offsets valid
        for entity in sorted(response['Entities'], key=lambda x: x['BeginOffset'], reverse=True):
            redacted_text = redacted_text[:entity['BeginOffset']] + "[REDACTED]" + redacted_text[entity['EndOffset']:]
        return redacted_text
    except Exception as e:
        logger.error(f"PII Redaction failed: {e}")
        return text

def lambda_handler(event, context):
    try:
        body = json.loads(event.get('body', '{}'))
        transcript = body.get('transcript', '')
        user_id = body.get('userId', 'DEFAULT_USER')

        if not transcript:
            return {"statusCode": 400, "body": json.dumps({"error": "No transcript provided"})}

        # 1. Redact PII
        safe_transcript = redact_pii(transcript)

        # 2. Invoke Bedrock
        prompt = f"{SYSTEM_PROMPT}\n\nTranscript: {safe_transcript}"
        
        response = bedrock.invoke_model(
            modelId='anthropic.claude-3-haiku-20240307-v1:0',
            body=json.dumps({
                "anthropic_version": "bedrock-2023-05-31",
                "max_tokens": 500,
                "messages": [{"role": "user", "content": prompt}]
            })
        )
        
        result_body = json.loads(response.get('body').read())
        ai_response = result_body['content'][0]['text'].strip()

        # 3. Parse JSON & Handle Errors
        transaction = None
        if ai_response.lower() != 'null':
            try:
                transaction = json.loads(ai_response)
            except json.JSONDecodeError:
                logger.error(f"Invalid JSON from AI: {ai_response}")
                return {"statusCode": 200, "body": json.dumps({"transaction": None, "error": "AI response was not valid JSON"})}

        if transaction:
            # Save to DynamoDB (Single-Table Design)
            timestamp = context.aws_request_id
            table.put_item(Item={
                'PK': f'USER#{user_id}',
                'SK': f'TX#{timestamp}',
                'Amount': transaction.get('Price'),
                'Type': transaction.get('TransactionType'),
                'Item': transaction.get('Item'),
                'Qty': transaction.get('Qty'),
                'Customer': transaction.get('Customer'),
                'RawTranscript': safe_transcript,
                'Status': 'Pending' if transaction.get('TransactionType') == 'Credit' else 'Paid'
            })

        return {
            "statusCode": 200,
            "body": json.dumps({"transaction": transaction})
        }

    except Exception as e:
        logger.error(f"Error: {e}")
        return {"statusCode": 500, "body": json.dumps({"error": str(e)})}
