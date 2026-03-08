import json
import boto3
import os
import decimal
from datetime import datetime

dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('MAIN_TABLE', 'ZunoMainTable')
table = dynamodb.Table(table_name)

def lambda_handler(event, context):
    print(f"Received event: {json.dumps(event)}")
    
    for record in event['Records']:
        if record['eventName'] == 'INSERT':
            new_image = record['dynamodb']['NewImage']
            pk = new_image.get('PK', {}).get('S', '')
            
            if pk.startswith('USER#'):
                user_id = pk.split('#')[1]
                process_transaction_for_summary(user_id, new_image)
                
    return {
        'statusCode': 200,
        'body': json.dumps({'message': 'Aggregation complete'})
    }

def process_transaction_for_summary(user_id, tx_image):
    # Extract metadata
    amount = decimal.Decimal(tx_image.get('Amount', {}).get('N', '0'))
    tx_type = tx_image.get('Type', {}).get('S', 'SALE')
    timestamp = tx_image.get('SK', {}).get('S', '').split('#')[1]
    
    # Month Key: YYYY-MM
    month_key = timestamp[:7] 
    
    summary_pk = f'SUMMARY#{user_id}#{month_key}'
    summary_sk = 'TOTALS'
    
    # Atomic Increment in DynamoDB
    if tx_type == 'SALE':
        update_expr = "ADD TotalSales :a, TxCount :c"
    elif tx_type == 'PURCHASE':
        update_expr = "ADD TotalPurchases :a, TxCount :c"
    else:
        update_expr = "ADD TotalOther :a, TxCount :c"
        
    table.update_item(
        Key={'PK': summary_pk, 'SK': summary_sk},
        UpdateExpression=update_expr,
        ExpressionAttributeValues={
            ':a': amount,
            ':c': 1
        }
    )
    
    print(f"Aggregated {tx_type} for USER#{user_id} in {month_key}")
