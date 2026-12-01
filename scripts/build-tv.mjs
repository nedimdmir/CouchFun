import { cp, mkdir, rm, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function syncTv() {
  const pub = path.join(root, 'public');

  // 1. Samsung Tizen TV output in dist/tizen/
  const tizenOut = path.join(root, 'dist', 'tizen');
  await rm(tizenOut, { recursive: true, force: true });
  await mkdir(tizenOut, { recursive: true });
  await cp(pub, tizenOut, { recursive: true });
  for (const meta of ['config.xml', '.project', '.tproject']) {
    await copyFile(path.join(root, 'tv', 'tizen', meta), path.join(tizenOut, meta));
  }
  await copyFile(path.join(pub, 'icon-512.png'), path.join(tizenOut, 'icon.png'));

  // 2. Android TV & Phone WebView assets & launcher icons
  const androidAssets = path.join(root, 'tv', 'android-tv', 'app', 'src', 'main', 'assets', 'public');
  await rm(androidAssets, { recursive: true, force: true });
  await mkdir(androidAssets, { recursive: true });
  await cp(pub, androidAssets, { recursive: true });

  const xxhdpi = path.join(root, 'tv', 'android-tv', 'app', 'src', 'main', 'res', 'mipmap-xxhdpi');
  const xxxhdpi = path.join(root, 'tv', 'android-tv', 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi');
  await mkdir(xxhdpi, { recursive: true });
  await mkdir(xxxhdpi, { recursive: true });
  await copyFile(path.join(pub, 'icon-192.png'), path.join(xxhdpi, 'ic_launcher.png'));
  await copyFile(path.join(pub, 'icon-512.png'), path.join(xxxhdpi, 'ic_launcher.png'));

  console.log('TV packages synced: dist/tizen/ and tv/android-tv/app/src/main/assets/public/');
}

syncTv();
