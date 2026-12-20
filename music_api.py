"""Optional backend for apna group Music (ytmusicapi).

The static app cannot hold oauth.json (secret + CORS), so playlist
search/create/add runs here, server-side only. Frontend falls back to
YouTube/Spotify embeds; demo data is labelled in-app.

Setup:
  pip install ytmusicapi
  ytmusicapi oauth   # creates oauth.json — NEVER commit it
  python music_api.py search "Talwinder"
  python music_api.py playlist "Galli XI" videoId1 videoId2
"""
import sys
from ytmusicapi import YTMusic

yt = YTMusic("oauth.json")

def search(query, limit=10):
    return yt.search(query, filter="songs", limit=limit)

def create_squad_playlist(title, video_ids):
    playlist_id = yt.create_playlist(title, "apna group squad playlist")
    if video_ids:
        yt.add_playlist_items(playlist_id, video_ids)
    return playlist_id

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "search"
    if cmd == "search":
        for r in search(" ".join(sys.argv[2:]) or "Talwinder"):
            print(r.get("videoId"), r.get("title"))
    elif cmd == "playlist":
        print(create_squad_playlist(sys.argv[2], sys.argv[3:]))
