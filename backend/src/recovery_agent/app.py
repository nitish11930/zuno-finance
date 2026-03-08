import os
import json
import boto3
from datetime import datetime, timedelta

dynamodb = boto3.resource('dynamodb')
sns = boto3.client('sns')

LEDGER_TABLE_NAME = os.environ.get('LEDGER_TABLE')
table = dynamodb.Table(LEDGER_TABLE_NAME) if LEDGER_TABLE_NAME else None

def lambda_handler(event, context):
    try:
        print("Starting Recovery Agent daily scan...")
        if not table:
            return {'statusCode': 500, 'body': 'Table not defined'}
            
        # Scan for all 'credit' transactions that are still 'pending'
        # In production use a GSI (e.g., StatusIndex) to avoid full table scans.
        response = table.scan(
            FilterExpression="#txType = :txType AND #st = :st",
            ExpressionAttributeNames={
                "#txType": "transaction_type",
                "#st": "status"
            },
            ExpressionAttributeValues={
                ":txType": "credit",
                ":st": "pending"
            }
        )
        
        pending_debts = response.get('Items', [])
        print(f"Found {len(pending_debts)} pending udhaar transactions.")
        
        # Group debts by customer (assuming simplistic matching for prototype)
        customer_debts = {}
        for debt in pending_debts:
            customer = debt.get('customer', 'Unknown')
            amount = int(debt.get('price', 0))
            if customer not in customer_debts:
                customer_debts[customer] = 0
            customer_debts[customer] += amount
        
        results = []
        # Simulate sending a WhatsApp/SMS alert for each customer
        for customer, total_amount in customer_debts.items():
            if total_amount > 0 and customer != 'null' and customer != 'Unknown':
                message = f"{customer} ji, aapka ₹{total_amount} udhaar baki hai. Zuno app ke jariye payment karein."
                print(f"Preparing to send SNS for {customer}: {message}")
                
                # In production, look up customer phone number and use Pinpoint/SNS SMS
                # Here we just log it as a simulation for the prototype
                results.append({
                    "customer": customer,
                    "amount": total_amount,
                    "message": message,
                    "status": "simulated_sms_sent"
                })

        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'Recovery Agent finished execution',
                'reminders_sent': len(results),
                'details': results
            })
        }

    except Exception as e:
        print(f"Error in Recovery Agent: {str(e)}")
        return {'statusCode': 500, 'body': json.dumps({'error': str(e)})}
