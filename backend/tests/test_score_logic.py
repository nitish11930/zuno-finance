import json

# Local mock of the Zuno Score Engine Logic
def calculate_score(user_id, current_score, transactions):
    for tx in transactions:
        if tx['type'] == 'cash':
            current_score = min(900, current_score + 5)
        elif tx['type'] == 'credit':
            current_score = min(900, current_score + 2)
    return current_score

if __name__ == "__main__":
    initial_score = 300
    mock_transactions = [
        {'type': 'cash'},
        {'type': 'cash'},
        {'type': 'credit'},
        {'type': 'cash'},
    ]
    
    final_score = calculate_score("user123", initial_score, mock_transactions)
    print(f"Initial Score: {initial_score}")
    print(f"Transactions Processed: {len(mock_transactions)}")
    print(f"Final Score: {final_score}")
    assert final_score == 317, f"Expected 317, got {final_score}"
    print("Zuno Score Logic Verified successfully!")
