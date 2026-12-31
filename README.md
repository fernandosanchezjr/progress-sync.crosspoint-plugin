# Progress Sync

A plugin for e-readers running [CrossPoint](https://github.com/crosspoint-reader/crosspoint-reader) or CrossPlay. The firmware syncs your reading progress only when you ask it to. With this plugin, your place is uploaded by itself when the reader goes to sleep after reading.

**On CrossPoint 2.1.0 or newer you probably don't need this:** it has its own Sync On Sleep setting, off by default, in the reader's sync settings. Use one or the other. This plugin is for firmware without that setting, such as CrossPlay 1.16.8.

It works with [CrossPoint Sync](https://github.com/crosspoint-reader/crosspoint-sync) and is written for the KOReader sync protocol, so other KOReader sync servers should work too.

## Install

**From Plugin Hub's web page**

1. On the reader, turn on Settings > Connectivity > Plugins, and install Plugin Hub from Home > Plugins.
2. Open File Transfer on the reader, then open the address it shows in a browser and go to Plugins.
3. On the Plugin Hub card, open **Custom catalogs** and add:

   ```
   https://raw.githubusercontent.com/fernandosanchezjr/progress-sync.crosspoint-plugin/main/catalog.json
   ```

4. Install Progress Sync from that catalog. Updates show up in the same place.

**By hand**

[Download this repository](https://github.com/fernandosanchezjr/progress-sync.crosspoint-plugin/archive/refs/heads/main.zip) and copy the *contents* of `progress-sync.crosspoint-plugin/` to `/plugins/progress-sync/` on the SD card. Then restart the reader.

## Set up

1. On the Progress Sync card, check the server and username, which are copied from the reader's CrossPoint Sync settings. Enter the password and press Save.
2. If the card offers it, press **Use Binary matching**. Plugins only get a book's binary ID, so with Filename matching each book would get two records.
3. In each book you are in the middle of, run Sync Progress once, so CrossPoint Sync joins its old and new records.

## Good to know

- It only uploads. To jump to a place from another device, use Sync Progress in the reader menu.
- It sends a percentage, so another device opens at about the same page. KOReader itself can't open a percentage.
- It needs at least 10 seconds of reading. A page counts once you turn forward from it after 2 seconds or more, so the page you fall asleep on doesn't count. Shorter reading isn't uploaded.
- It also needs 20% battery and the last Wi-Fi network the reader joined. Otherwise the upload waits for a later sleep.
- It sends the file's path as the book's name, such as `/Books/Dune.epub`, because plugins don't get the title. CrossPoint Sync hides books that have no name. Running Sync Progress once in a book adds its title.
- Uploads carry CrossPlay's device name. On plain CrossPoint, change `device` to `CrossPoint` and `device_id` to `crosspoint-reader` in `device.json`, or the server sees two devices. An update puts the CrossPlay names back.
- Tested on a Seeed reTerminal Sticky with CrossPlay and CrossPoint Sync. Not tested on plain CrossPoint.
- Use a sync password you don't use anywhere else. An MD5 hash of it is stored on the SD card, and that hash can open your sync account. Anyone with the card can read it, and so can anyone on the same Wi-Fi while File Transfer is open.
- Use HTTPS outside your home network.

## Releasing a new version

Change the version in `manifest.json`, `device.json` and `catalog.json` (also in its `base` address), commit, and push a matching tag such as `v1.2.3`. The catalog installs from the tag, so it must exist.

## Support

If this is useful to you, you can [buy me a coffee](https://buymeacoffee.com/fernandosanchezjr).

## License

[MIT](LICENSE)
