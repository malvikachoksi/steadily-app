import { Alert } from 'react-native';

// Set by the sync service; kept here so stores can trigger a reload without importing it
let reload: () => Promise<void> = () => Promise.resolve();

export function setReload(fn: () => Promise<void>) {
  reload = fn;
}

export function resync() {
  reload().catch(() => {});
}

// Stores update instantly; the request runs behind. A failed write reloads server state so the UI never lies.
export function send<T>(request: Promise<T>, apply?: (res: T) => void) {
  request.then(apply).catch((err: Error) => {
    Alert.alert('Not saved', err.message);
    resync();
  });
}
