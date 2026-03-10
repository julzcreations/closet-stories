import os
import requests
import sys

TRELLO_KEY = os.environ["TRELLO_KEY"]
TRELLO_TOKEN = os.environ["TRELLO_TOKEN"]
READY_LIST_ID = os.environ["TRELLO_READY_LIST_ID"]

url = f"https://api.trello.com/1/lists/{READY_LIST_ID}/cards"
params = {
    "key": TRELLO_KEY,
    "token": TRELLO_TOKEN,
    "fields": "name,desc,labels,url,id"
}

resp = requests.get(url, params=params, timeout=30)
resp.raise_for_status()
cards = resp.json()

safe_cards = []
for c in cards:
    labels = [label.get("name", "").lower() for label in c.get("labels", [])]
    if "ai-safe" in labels:
        safe_cards.append(c)

if not safe_cards:
    print("NO_CARD")
    sys.exit(0)

card = safe_cards[0]

print(f"CARD_ID={card['id']}")
print(f"CARD_NAME={card['name']}")
print("CARD_DESC<<EOF")
print(card.get("desc", ""))
print("EOF")
print(f"CARD_URL={card['url']}")