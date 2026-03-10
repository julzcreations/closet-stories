import os
import requests
import sys

TRELLO_KEY = os.environ["TRELLO_KEY"]
TRELLO_TOKEN = os.environ["TRELLO_TOKEN"]

card_id = sys.argv[1]
target_list_id = sys.argv[2]

url = f"https://api.trello.com/1/cards/{card_id}"
params = {
    "key": TRELLO_KEY,
    "token": TRELLO_TOKEN,
    "idList": target_list_id
}

resp = requests.put(url, params=params, timeout=30)
resp.raise_for_status()
print("OK")