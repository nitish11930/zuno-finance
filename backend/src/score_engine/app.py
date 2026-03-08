import json
import boto3
import os
import decimal
from datetime import datetime, timedelta
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('MAIN_TABLE', 'ZunoMainTable')
table = dynamodb.Table(table_name)

def lambda_handler(event, context):
    print(f"Received event: {json.dumps(event)}")
    
    # Track users whose scores need updating
    users_to_update = set()
    
    for record in event['Records']:
        if record['eventName'] in ['INSERT', 'MODIFY']:
            new_image = record['dynamodb']['NewImage']
            pk = new_image.get('PK', {}).get('S', '')
            
            if pk.startswith('USER#'):
                user_id = pk.split('#')[1]
                users_to_update.add(user_id)
            elif pk.startswith('SUMMARY#'):
                # Ignore summary updates to avoid loops if needed
                pass

    for user_id in users_to_update:
        update_user_score(user_id)
        
    return {
        'statusCode': 200,
        'body': json.dumps({'message': 'Scores processed successfully'})
    }

def update_user_score(user_id):
    # 1. Fetch recent transactions (last 30 days)
    now = datetime.utcnow()
    thirty_days_ago = (now - timedelta(days=30)).isoformat()
    
    response = table.query(
        KeyConditionExpression=Key('PK').eq(f'USER#{user_id}') & Key('SK').gt(f'TX#{thirty_days_ago}')
    )
    transactions = response.get('Items', [])
    
    # 2. Calculate score metrics
    total_tx = len(transactions)
    total_volume = sum([decimal.Decimal(str(tx.get('Amount', 0))) for tx in transactions])
    
    # Consistency: Number of unique days with transactions
    unique_days = {tx.get('SK', '')[3:13] for tx in transactions} # Extract YYYY-MM-DD from TX#...
    consistency_score = (len(unique_days) / 30) * 100
    
    # 3. Zuno Score Formula (0-900)
    # Base Score: 300
    # + Volume factor (up to 200)
    # + Consistency factor (up to 400)
    
    base_score = 300
    volume_bonus = min(200, int(total_volume / 100)) # 1 point per 100 currency units
    consistency_bonus = min(400, int(consistency_score * 4))
    
    final_score = base_score + volume_bonus + consistency_bonus
    
    # 4. Update Profile Record
    table.update_item(
        Key={'PK': f'USER#{user_id}', 'SK': 'PROFILE'},
        UpdateExpression="SET ZunoScore = :s, LastScoreUpdate = :u, Metrics = :m",
        ExpressionAttributeValues={
            ':s': final_score,
            ':u': now.isoformat(),
            ':m': {
                'TxCount': total_tx,
                'Volume': total_volume,
                'Consistency': decimal.Decimal(str(round(consistency_score, 2)))
            }
        }
    )
    
    print(f"Updated score for USER#{user_id}: {final_score}")
