import { Alert, Platform } from 'react-native';

export function confirmDelete(title: string, message: string, onConfirm: () => void, action = 'Delete') {
  // react-native-web's Alert.alert does nothing, so web needs the browser dialog
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notice(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
    return;
  }
  Alert.alert(title, message);
}
