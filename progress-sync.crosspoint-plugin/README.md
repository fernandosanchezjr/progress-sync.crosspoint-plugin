# Progress Sync

After you read, the reader joins Wi-Fi as it goes to sleep and uploads your place to your sync server (CrossPoint Sync or another KOReader sync server). "Progress synced" appears when it worked. With no Wi-Fi, the upload waits for the next time.

## Set up, once

1. Turn on Settings > Connectivity > Plugins.
2. Open File Transfer and join your Wi-Fi.
3. In a browser, open the address the reader shows, then Plugins.
4. On the Progress Sync card, check the server and username, enter the password and press Save.
5. If the card says so, press Use Binary matching. Then open each book you are in the middle of and run Sync Progress once, so its old and new records are joined (CrossPoint Sync only).

## Good to know

- It only uploads. To move to a place from another device, use Sync Progress in the reader menu.
- It sends a percentage, so another device opens at about the same page, not the exact line. KOReader itself can't open a percentage. Sync Progress still sends the exact place.
- It needs 10 seconds of reading that turns pages forward, 20% battery, and the last Wi-Fi network the reader joined.
- The login is stored on the SD card, the password as an MD5 hash that works like the password on sync servers.
