import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import {
  WishItem,
  PrimogemEntry,
  generateDemoWishes,
  generateDemoPrimogemLogs,
} from '../data/genshinData.ts';

const LOCAL_STORAGE_WISHES_KEY = 'genshin_wishes_v1';
const LOCAL_STORAGE_PRIMOS_KEY = 'genshin_primos_v1';
const LOCAL_STORAGE_WALLET_KEY = 'genshin_wallet_v1';
const LOCAL_STORAGE_INITIALIZED_KEY = 'genshin_initialized_v2';
const LOCAL_STORAGE_CLEARED_KEY = 'genshin_cleared_to_zero_v1';

export interface UserWallet {
  primogems: number;
  intertwinedFates: number;
  acquaintFates: number;
  targetCharacter: string;
  hasWelkin: boolean;
}

export const ZERO_WALLET: UserWallet = {
  primogems: 0,
  intertwinedFates: 0,
  acquaintFates: 0,
  targetCharacter: 'Mavuika',
  hasWelkin: false,
};

const DEFAULT_WALLET: UserWallet = {
  primogems: 8420,
  intertwinedFates: 14,
  acquaintFates: 6,
  targetCharacter: 'Mavuika',
  hasWelkin: true,
};

interface MigratedLocalData {
  wishes: WishItem[];
  primogemLogs: PrimogemEntry[];
  wallet: UserWallet;
  hasExistingData: boolean;
}

/**
 * Universal Data Migration & Retention
 * Ensures 100% of user data (wishes, pity, primogems, wallet) from ANY previous version
 * is preserved, migrated to canonical keys, and NEVER overwritten by demo data.
 */
export function getMigratedLocalUserData(): MigratedLocalData {
  const wishKeys = ['genshin_wishes_v1', 'genshin_wishes', 'paimons_ledger_wishes', 'wishes'];
  const primoKeys = ['genshin_primos_v1', 'genshin_primos', 'primogem_logs', 'paimon_primos'];
  const walletKeys = ['genshin_wallet_v1', 'genshin_wallet', 'wallet', 'paimon_wallet'];

  let foundWishes: WishItem[] | null = null;
  for (const k of wishKeys) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          foundWishes = parsed;
          break;
        }
      }
    } catch (e) {}
  }

  let foundPrimos: PrimogemEntry[] | null = null;
  for (const k of primoKeys) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          foundPrimos = parsed;
          break;
        }
      }
    } catch (e) {}
  }

  let foundWallet: UserWallet | null = null;
  for (const k of walletKeys) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.primogems === 'number') {
          foundWallet = parsed;
          break;
        }
      }
    } catch (e) {}
  }

  const isExplicitlyCleared =
    localStorage.getItem(LOCAL_STORAGE_CLEARED_KEY) === 'true' ||
    localStorage.getItem('genshin_cleared_to_zero') === 'true';

  const isInitializedFlag =
    localStorage.getItem(LOCAL_STORAGE_INITIALIZED_KEY) === 'true' ||
    localStorage.getItem('genshin_initialized') === 'true';

  const hasExistingData =
    foundWishes !== null ||
    foundPrimos !== null ||
    foundWallet !== null ||
    isExplicitlyCleared ||
    isInitializedFlag;

  const finalWishes = foundWishes || [];
  const finalPrimos = foundPrimos || [];
  const finalWallet = foundWallet || (isExplicitlyCleared ? { ...ZERO_WALLET } : { ...DEFAULT_WALLET });

  // If existing user data was detected, immediately ensure standard storage keys are populated
  // so future app updates seamlessly retain it without loss
  if (hasExistingData) {
    try {
      localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
      localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(finalWishes));
      localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(finalPrimos));
      localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(finalWallet));
    } catch (e) {}
  }

  return {
    wishes: finalWishes,
    primogemLogs: finalPrimos,
    wallet: finalWallet,
    hasExistingData,
  };
}

export async function fetchUserData(userId?: string): Promise<{
  wishes: WishItem[];
  primogemLogs: PrimogemEntry[];
  wallet: UserWallet;
}> {
  const localData = getMigratedLocalUserData();

  if (userId) {
    try {
      let wallet: UserWallet = { ...ZERO_WALLET };
      let userDocExists = false;
      try {
        const userDocSnap = await getDoc(doc(db, 'users', userId));
        if (userDocSnap.exists()) {
          userDocExists = true;
          const uData = userDocSnap.data();
          wallet = {
            primogems: typeof uData.currentPrimogems === 'number' ? uData.currentPrimogems : 0,
            intertwinedFates:
              typeof uData.currentIntertwinedFates === 'number' ? uData.currentIntertwinedFates : 0,
            acquaintFates:
              typeof uData.currentAcquaintFates === 'number' ? uData.currentAcquaintFates : 0,
            targetCharacter: uData.targetCharacter || 'Mavuika',
            hasWelkin: !!uData.hasWelkin,
          };
        }
      } catch (err) {
        console.warn('Could not read user profile doc from Firestore:', err);
      }

      // 2. Fetch wishes from Firestore
      const wishesPath = `users/${userId}/wishes`;
      let wishesList: WishItem[] = [];
      try {
        const snap = await getDocs(collection(db, 'users', userId, 'wishes'));
        wishesList = snap.docs.map((d) => d.data() as WishItem);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, wishesPath);
      }

      // 3. Fetch primogem logs from Firestore
      const primosPath = `users/${userId}/primogemLogs`;
      let primosList: PrimogemEntry[] = [];
      try {
        const snap = await getDocs(collection(db, 'users', userId, 'primogemLogs'));
        primosList = snap.docs.map((d) => d.data() as PrimogemEntry);
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, primosPath);
      }

      // 4. If cloud user profile or data exists, sync to local cache
      if (userDocExists || wishesList.length > 0 || primosList.length > 0) {
        localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
        localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(wishesList));
        localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(primosList));
        localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(wallet));

        return {
          wishes: wishesList,
          primogemLogs: primosList,
          wallet,
        };
      }

      // 5. If new cloud account with existing local data, migrate local data to cloud
      if (localData.hasExistingData) {
        await saveWishesBatch(localData.wishes, userId);
        for (const p of localData.primogemLogs) {
          await savePrimogemLog(p, userId);
        }
        await saveWallet(localData.wallet, userId);

        return {
          wishes: localData.wishes,
          primogemLogs: localData.primogemLogs,
          wallet: localData.wallet,
        };
      }

      // 6. Absolute first time user ever with no local or cloud data -> seed demo data
      const demoWishes = generateDemoWishes();
      const demoPrimos = generateDemoPrimogemLogs();
      const demoWallet = { ...DEFAULT_WALLET };

      await saveWishesBatch(demoWishes, userId);
      for (const p of demoPrimos) {
        await savePrimogemLog(p, userId);
      }
      await saveWallet(demoWallet, userId);

      localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
      localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(demoWishes));
      localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(demoPrimos));
      localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(demoWallet));

      return {
        wishes: demoWishes,
        primogemLogs: demoPrimos,
        wallet: demoWallet,
      };
    } catch (err) {
      console.error('Failed to load user data from Firestore, using local fallback:', err);
    }
  }

  // Guest / Offline fallback using LocalStorage (100% retained across updates)
  if (localData.hasExistingData) {
    return {
      wishes: localData.wishes,
      primogemLogs: localData.primogemLogs,
      wallet: localData.wallet,
    };
  }

  // Absolute first time app is opened anywhere
  const localWishes = generateDemoWishes();
  const localPrimos = generateDemoPrimogemLogs();
  const wallet = { ...DEFAULT_WALLET };

  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(localWishes));
  localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(localPrimos));
  localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(wallet));

  return {
    wishes: localWishes,
    primogemLogs: localPrimos,
    wallet,
  };
}

export async function clearAllUserData(userId?: string): Promise<{
  wishes: WishItem[];
  primogemLogs: PrimogemEntry[];
  wallet: UserWallet;
}> {
  // Mark permanently initialized and cleared
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.setItem(LOCAL_STORAGE_CLEARED_KEY, 'true');
  localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify([]));
  localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify([]));
  localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(ZERO_WALLET));

  if (userId) {
    try {
      // 1. Delete all remote wishes
      const wishesSnap = await getDocs(collection(db, 'users', userId, 'wishes'));
      const batch1 = writeBatch(db);
      wishesSnap.docs.forEach((d) => batch1.delete(d.ref));
      await batch1.commit();

      // 2. Delete all remote primogem logs
      const primosSnap = await getDocs(collection(db, 'users', userId, 'primogemLogs'));
      const batch2 = writeBatch(db);
      primosSnap.docs.forEach((d) => batch2.delete(d.ref));
      await batch2.commit();

      // 3. Reset wallet in user doc with hasInitialized flag so remote never re-seeds demo
      await setDoc(
        doc(db, 'users', userId),
        {
          userId,
          hasInitialized: true,
          currentPrimogems: 0,
          currentIntertwinedFates: 0,
          currentAcquaintFates: 0,
          targetCharacter: 'Mavuika',
          hasWelkin: false,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Error clearing remote user data from Firestore:', err);
    }
  }

  return {
    wishes: [],
    primogemLogs: [],
    wallet: { ...ZERO_WALLET },
  };
}

export async function saveWish(wish: WishItem, userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.removeItem(LOCAL_STORAGE_CLEARED_KEY);
  try {
    const currentRaw = localStorage.getItem(LOCAL_STORAGE_WISHES_KEY);
    const list: WishItem[] = currentRaw ? JSON.parse(currentRaw) : [];
    list.push(wish);
    localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(list));
  } catch (e) {}

  if (userId) {
    const path = `users/${userId}/wishes/${wish.id}`;
    try {
      await setDoc(doc(db, 'users', userId, 'wishes', wish.id), {
        ...wish,
        userId,
      });
      await setDoc(
        doc(db, 'users', userId),
        { userId, hasInitialized: true, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }
}

export async function saveWishesBatch(wishes: WishItem[], userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  if (wishes.length > 0) {
    localStorage.removeItem(LOCAL_STORAGE_CLEARED_KEY);
  }
  localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(wishes));

  if (userId) {
    const chunkSize = 400;
    for (let i = 0; i < wishes.length; i += chunkSize) {
      const chunk = wishes.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const wish of chunk) {
        const ref = doc(db, 'users', userId, 'wishes', wish.id);
        batch.set(ref, {
          ...wish,
          userId,
        });
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${userId}/wishes`);
      }
    }
    await setDoc(
      doc(db, 'users', userId),
      { userId, hasInitialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  }
}

export async function deleteWish(wishId: string, userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  try {
    const currentRaw = localStorage.getItem(LOCAL_STORAGE_WISHES_KEY);
    if (currentRaw) {
      const list: WishItem[] = JSON.parse(currentRaw);
      const updated = list.filter((w) => w.id !== wishId);
      localStorage.setItem(LOCAL_STORAGE_WISHES_KEY, JSON.stringify(updated));
    }
  } catch (e) {}

  if (userId) {
    const path = `users/${userId}/wishes/${wishId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'wishes', wishId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
}

export async function savePrimogemLog(entry: PrimogemEntry, userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.removeItem(LOCAL_STORAGE_CLEARED_KEY);
  try {
    const currentRaw = localStorage.getItem(LOCAL_STORAGE_PRIMOS_KEY);
    const list: PrimogemEntry[] = currentRaw ? JSON.parse(currentRaw) : [];
    const existingIdx = list.findIndex((p) => p.id === entry.id);
    if (existingIdx >= 0) {
      list[existingIdx] = entry;
    } else {
      list.push(entry);
    }
    localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(list));
  } catch (e) {}

  if (userId) {
    const path = `users/${userId}/primogemLogs/${entry.id}`;
    try {
      await setDoc(doc(db, 'users', userId, 'primogemLogs', entry.id), {
        ...entry,
        userId,
      });
      await setDoc(
        doc(db, 'users', userId),
        { userId, hasInitialized: true, updatedAt: new Date().toISOString() },
        { merge: true }
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }
}

export async function savePrimogemLogsBatch(entries: PrimogemEntry[], userId?: string) {
  if (entries.length === 0) return;
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.removeItem(LOCAL_STORAGE_CLEARED_KEY);
  try {
    const currentRaw = localStorage.getItem(LOCAL_STORAGE_PRIMOS_KEY);
    const list: PrimogemEntry[] = currentRaw ? JSON.parse(currentRaw) : [];
    list.push(...entries);
    localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(list));
  } catch (e) {}

  if (userId) {
    const chunkSize = 400;
    for (let i = 0; i < entries.length; i += chunkSize) {
      const chunk = entries.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const entry of chunk) {
        const ref = doc(db, 'users', userId, 'primogemLogs', entry.id);
        batch.set(ref, {
          ...entry,
          userId,
        });
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${userId}/primogemLogs`);
      }
    }
    await setDoc(
      doc(db, 'users', userId),
      { userId, hasInitialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  }
}

export async function replacePrimogemLogs(entries: PrimogemEntry[], userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  if (entries.length > 0) {
    localStorage.removeItem(LOCAL_STORAGE_CLEARED_KEY);
  }
  localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(entries));

  if (userId) {
    try {
      // 1. Delete all existing primogem logs from Firestore
      const snap = await getDocs(collection(db, 'users', userId, 'primogemLogs'));
      const deleteChunkSize = 400;
      for (let i = 0; i < snap.docs.length; i += deleteChunkSize) {
        const chunk = snap.docs.slice(i, i + deleteChunkSize);
        const batch = writeBatch(db);
        for (const docSnap of chunk) {
          batch.delete(docSnap.ref);
        }
        await batch.commit();
      }
    } catch (err) {
      console.warn('Failed clearing old primogem logs during replace:', err);
    }

    // 2. Insert new records in chunks of 400
    if (entries.length > 0) {
      const chunkSize = 400;
      for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = entries.slice(i, i + chunkSize);
        const batch = writeBatch(db);
        for (const entry of chunk) {
          const ref = doc(db, 'users', userId, 'primogemLogs', entry.id);
          batch.set(ref, {
            ...entry,
            userId,
          });
        }
        try {
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${userId}/primogemLogs`);
        }
      }
    }

    await setDoc(
      doc(db, 'users', userId),
      { userId, hasInitialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
  }
}

export async function deletePrimogemLog(id: string, userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  try {
    const currentRaw = localStorage.getItem(LOCAL_STORAGE_PRIMOS_KEY);
    if (currentRaw) {
      const list: PrimogemEntry[] = JSON.parse(currentRaw);
      const updated = list.filter((p) => p.id !== id);
      localStorage.setItem(LOCAL_STORAGE_PRIMOS_KEY, JSON.stringify(updated));
    }
  } catch (e) {}

  if (userId) {
    const path = `users/${userId}/primogemLogs/${id}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'primogemLogs', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }
}

export function saveWallet(wallet: UserWallet, userId?: string) {
  localStorage.setItem(LOCAL_STORAGE_INITIALIZED_KEY, 'true');
  localStorage.setItem(LOCAL_STORAGE_WALLET_KEY, JSON.stringify(wallet));

  if (userId) {
    setDoc(
      doc(db, 'users', userId),
      {
        userId,
        hasInitialized: true,
        currentPrimogems: wallet.primogems,
        currentIntertwinedFates: wallet.intertwinedFates,
        currentAcquaintFates: wallet.acquaintFates,
        targetCharacter: wallet.targetCharacter,
        hasWelkin: wallet.hasWelkin,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    ).catch((err) => {
      console.warn('Failed to update wallet in Firestore:', err);
    });
  }
}
