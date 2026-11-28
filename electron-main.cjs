const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Set permanent userData path in Windows %APPDATA%\PaimonsLedger
try {
  const appData = process.env.APPDATA || (app.getPath ? app.getPath('appData') : null);
  if (appData) {
    const appDataDir = path.join(appData, 'PaimonsLedger');
    if (!fs.existsSync(appDataDir)) {
      fs.mkdirSync(appDataDir, { recursive: true });
    }
    app.setPath('userData', appDataDir);
  }
} catch (err) {
  console.error('Failed to set persistent userData path:', err);
}

// Single instance lock to prevent corrupt state from multiple simultaneous processes
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  let mainWindow = null;

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  // IPC Handler: Auto-Detect Wish History URL from local Genshin Impact cache files (Windows)
  ipcMain.handle('auto-detect-wish-url', async () => {
    try {
      const userProfile = process.env.USERPROFILE || process.env.HOME || '';
      const candidates = [
        path.join(userProfile, 'AppData', 'LocalLow', 'miHoYo', 'Genshin Impact', 'output_log.txt'),
        path.join(userProfile, 'AppData', 'LocalLow', 'miHoYo', '原神', 'output_log.txt'),
      ];

      let logContent = null;
      for (const cand of candidates) {
        if (fs.existsSync(cand)) {
          logContent = fs.readFileSync(cand, 'utf8');
          break;
        }
      }

      if (!logContent) {
        return {
          success: false,
          error: 'Could not find Genshin Impact log file. Please open Genshin Impact, go to the Wish screen, and click History first!',
        };
      }

      const match = logContent.match(/([A-Za-z]:\/[^/]+\/.*?\/(?:GenshinImpact_Data|YuanShen_Data))/);
      if (!match) {
        return {
          success: false,
          error: 'Could not detect game data folder in log. Please open your in-game Wish History again to regenerate cache.',
        };
      }

      const gameDataDir = match[1].replace(/\//g, path.sep);
      const webCachesDir = path.join(gameDataDir, 'webCaches');
      if (!fs.existsSync(webCachesDir)) {
        return {
          success: false,
          error: 'webCaches directory not found at ' + webCachesDir,
        };
      }

      function findData2Files(dir, fileList = []) {
        try {
          const files = fs.readdirSync(dir, { withFileTypes: true });
          for (const file of files) {
            const fullPath = path.join(dir, file.name);
            if (file.isDirectory()) {
              findData2Files(fullPath, fileList);
            } else if (file.name === 'data_2') {
              fileList.push(fullPath);
            }
          }
        } catch (e) {}
        return fileList;
      }

      const data2Files = findData2Files(webCachesDir);
      if (data2Files.length === 0) {
        return {
          success: false,
          error: 'Could not find cache file data_2. Please open your in-game Wish History and wait for it to load completely.',
        };
      }

      data2Files.sort((a, b) => {
        try {
          return fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs;
        } catch (e) {
          return 0;
        }
      });

      const latestData2 = data2Files[0];
      const buffer = fs.readFileSync(latestData2);
      const str = buffer.toString('binary');
      const matches = str.match(/https:\/\/[^\s\0"'>]+/g);
      const gachaMatches = (matches || []).filter((u) => u.includes('/gacha_info/api/getGachaLog?'));

      if (gachaMatches.length === 0) {
        return {
          success: false,
          error: 'No active wish URL found in cache. Wish URLs expire after 24 hours. Open Wish History in-game to refresh it!',
        };
      }

      const latestUrl = gachaMatches[gachaMatches.length - 1];
      return {
        success: true,
        url: latestUrl,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Failed to auto-detect Genshin wish history URL',
      };
    }
  });

  // IPC Handler: Native Hoyoverse Wish Importer (Bypasses all CORS in Electron)
  ipcMain.handle('import-gacha-url', async (event, url) => {
    try {
      if (!url || typeof url !== 'string') {
        return { success: false, error: 'Valid Wish URL is required' };
      }

      const parsedUrl = new URL(url);
      const authkey = parsedUrl.searchParams.get('authkey');
      const authkeyVer = parsedUrl.searchParams.get('authkey_ver') || '1';
      const signType = parsedUrl.searchParams.get('sign_type') || '2';
      const lang = parsedUrl.searchParams.get('lang') || 'en';

      if (!authkey) {
        return {
          success: false,
          error: 'Could not find authkey parameter in the link. Please copy the full URL from PowerShell.',
        };
      }

      let apiHost = 'public-operation-hk4e.hoyoverse.com';
      if (parsedUrl.host.includes('mihoyo.com')) {
        apiHost = parsedUrl.host;
      } else if (parsedUrl.host.includes('hoyoverse.com')) {
        apiHost = parsedUrl.host;
      }

      const gachaTypes = [
        { id: '301', name: 'character' },
        { id: '302', name: 'weapon' },
        { id: '200', name: 'standard' },
        { id: '500', name: 'chronicled' },
      ];

      const allWishes = [];

      for (const banner of gachaTypes) {
        let page = 1;
        let lastId = '0';
        let hasMore = true;
        let safetyCounter = 0;

        while (hasMore && safetyCounter < 60) {
          safetyCounter++;
          const targetUrl = new URL(`https://${apiHost}/gacha_info/api/getGachaLog`);
          targetUrl.searchParams.set('authkey_ver', authkeyVer);
          targetUrl.searchParams.set('sign_type', signType);
          targetUrl.searchParams.set('authkey', authkey);
          targetUrl.searchParams.set('lang', lang);
          targetUrl.searchParams.set('gacha_type', banner.id);
          targetUrl.searchParams.set('page', String(page));
          targetUrl.searchParams.set('size', '20');
          targetUrl.searchParams.set('end_id', lastId);

          try {
            const fetchRes = await fetch(targetUrl.toString());
            if (!fetchRes.ok) break;

            const data = await fetchRes.json();
            if (data.retcode !== 0) {
              if (safetyCounter === 1 && banner.id === '301') {
                return {
                  success: false,
                  error: data.message || 'Authkey expired or invalid. Please open Wish History in Genshin Impact to refresh it!',
                };
              }
              break;
            }

            const list = data.data?.list || [];
            if (list.length === 0) {
              hasMore = false;
              break;
            }

            for (const item of list) {
              allWishes.push({
                id: item.id || `wish-${item.time}-${Math.random().toString(36).substring(2, 8)}`,
                bannerType: banner.name,
                name: item.name,
                itemType:
                  item.item_type === 'Character' || item.item_type === '角色' ? 'character' : 'weapon',
                rarity: parseInt(item.rank_type, 10),
                pity: 1,
                time: item.time,
              });
            }

            lastId = list[list.length - 1].id;
            page++;
            await new Promise((resolve) => setTimeout(resolve, 200));
          } catch (err) {
            console.error(`Error querying banner ${banner.id} page ${page}:`, err);
            break;
          }
        }
      }

      return {
        success: true,
        totalWishes: allWishes.length,
        wishes: allWishes,
      };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Failed to communicate with Hoyoverse',
      };
    }
  });

  function createWindow() {
    let iconPath;
    const icoCandidate = path.join(__dirname, 'build', 'icon.ico');
    const pngCandidate = path.join(__dirname, 'public', 'icon.png');
    if (process.platform === 'win32' && fs.existsSync(icoCandidate)) {
      iconPath = icoCandidate;
    } else if (fs.existsSync(pngCandidate)) {
      iconPath = pngCandidate;
    }

    const preloadPath = path.join(__dirname, 'preload.cjs');

    mainWindow = new BrowserWindow({
      width: 1280,
      height: 820,
      minWidth: 900,
      minHeight: 650,
      title: "Paimon's Wish & Pity Ledger",
      backgroundColor: '#080b13',
      ...(iconPath ? { icon: iconPath } : {}),
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: false,
        preload: fs.existsSync(preloadPath) ? preloadPath : undefined,
        partition: 'persist:paimonsledger',
      },
    });

    mainWindow.once('ready-to-show', () => {
      mainWindow.show();
    });

    mainWindow.webContents.on('did-finish-load', () => {
      mainWindow.webContents.setVisualZoomLevelLimits(1, 1);
    });

    const indexPath = path.join(__dirname, 'dist', 'index.html');
    mainWindow.loadFile(indexPath).catch((err) => {
      console.error('Failed to load application index.html:', err);
    });
  }

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
}
